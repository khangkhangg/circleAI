"""Voice to text settings: where speech becomes text and who may change what. Keys never leave the service."""
import json
import time
import uuid
import wave
from pathlib import Path

from . import notes, providers, settings
from .readers import STAFF

SAMPLE = Path(__file__).with_name("voice_sample.wav")
GEMINI_FREE = "Google may use free-tier content to improve its products. Turn billing on before you record meetings."
OLD_OPENAI = {"whisper-1", "gpt-4o-transcribe", "gpt-4o-mini-transcribe", "gpt-4o-transcribe-diarize"}
LOCAL_MODELS = [
    {"id": "small", "name": "Small", "mb": 460, "note": "Fast. The default."},
    {"id": "medium", "name": "Medium", "mb": 1500, "note": "More accurate, slower."},
    {"id": "phowhisper", "name": "PhoWhisper", "mb": 1100, "note": "Best for Vietnamese."},
]
MODELS = {
    "gemini": ["gemini-2.5-flash"],
    "groq": ["whisper-large-v3-turbo", "whisper-large-v3"],
    "openai": [providers.OPENAI_SPEECH, "gpt-4o-mini-transcribe", "gpt-4o-transcribe", "gpt-4o-transcribe-diarize"],
    "compatible": [],
}


def _in(*options):
    return lambda value: value in options


def _word(value):
    return isinstance(value, str) and 0 < len(value.strip()) <= 200


# who: admin writes the workspace value, both = admin default and each person may override, person = only the person
RULES = {
    "tier": ("admin", _in("none", "device", "cloud", "hosted"), "Choose Not set, this device or your own cloud account."),
    "provider": ("admin", _in("gemini", "groq", "openai", "compatible"), "Choose Gemini, Groq, OpenAI or an address."),
    "model": ("admin", _word, "Name the model."),
    "api_key": ("admin", lambda v: isinstance(v, str), "Type the API key."),
    "address": ("admin", lambda v: isinstance(v, str) and len(v) <= 200, "Type an address."),
    "local_model": ("admin", _in("small", "medium", "phowhisper"), "Choose small, medium or PhoWhisper."),
    "default_visibility": ("admin", _in("me", "project"), "Choose Only me or Project members."),
    "language": ("both", _in("auto", "en", "vi"), "Choose Auto, English or Vietnamese."),
    "auto_tag": ("both", _in("suggest", "ask", "off"), "Choose Suggest only, Ask each time or Off."),
    "suggest_project": ("person", _in("off", "suggest"), "Choose Off or Suggest only."),
    "keep_ask_audio": ("person", _in("delete", "keep"), "Choose Delete once text or Keep recording."),
    "notify_hosted": ("person", lambda v: isinstance(v, bool), "Say yes or no."),
}
DEFAULTS = {
    "tier": "none", "provider": "gemini", "model": MODELS["gemini"][0], "api_key": None, "address": "",
    "local_model": "small", "default_visibility": "me", "language": "auto",
    "auto_tag": "suggest", "suggest_project": "suggest", "keep_ask_audio": "delete", "notify_hosted": False,
}


def _person(db, reader):
    row = db.execute("SELECT data FROM voice_prefs WHERE workspace_id = ? AND user_id = ?",
                     (reader.workspace_id, reader.user_id)).fetchone()
    return json.loads(row[0]) if row else {}


def _values(db, reader):
    """Every key with its effective value and where it came from."""
    stored = settings.get(db, reader.workspace_id)
    workspace, person = stored.get("voice", {}), _person(db, reader)
    out = {}
    for key, (who, _, _) in RULES.items():
        if key in person and who != "admin":
            out[key] = {"value": person[key], "source": "person"}
        elif key in workspace:
            out[key] = {"value": workspace[key], "source": "workspace"}
        else:
            out[key] = {"value": DEFAULTS[key], "source": "default"}
    out["api_key"]["value"] = "set" if out["api_key"]["value"] else None
    return out, workspace, stored


def view(db, reader):
    if reader.role not in STAFF:
        raise notes.Refused(403, "Guests cannot see the voice settings.")
    values, workspace, _ = _values(db, reader)
    admin = reader.role in ("owner", "admin")
    shown = {f"voice.{key}": value for key, value in values.items()}
    warnings = []
    if values["tier"]["value"] == "cloud" and values["provider"]["value"] == "gemini":
        warnings.append(GEMINI_FREE)
    if values["model"]["value"] in OLD_OPENAI and values["provider"]["value"] == "openai":
        warnings.append(f"{values['model']['value']} stops working on 26 Feb 2027. Use {providers.OPENAI_SPEECH}.")
    return {"admin": admin, "values": shown, "warnings": warnings, "local_models": LOCAL_MODELS, "models": MODELS,
            "locked": [] if admin else [f"voice.{key}" for key, rule in RULES.items() if rule[0] == "admin"],
            "hosted": {"available": False, "label": "Coming later"}}


def _speech(values, key):
    """The speech part the notes pipeline reads, from the chosen tier."""
    if values["tier"] == "none":
        return {"provider": "none", "base_url": "", "model": "", "key": None}
    if values["tier"] == "device":
        address = values["address"].strip()
        return {"provider": "local" if address else "none", "base_url": address, "model": values["local_model"], "key": ""}
    provider = values["provider"]
    if provider == "compatible":
        return {"provider": "local", "base_url": values["address"].strip(), "model": values["model"], "key": key}
    return {"provider": provider, "base_url": "", "model": values["model"], "key": key}


def change(db, reader, body, server_owner=False):
    if reader.role not in STAFF:
        raise notes.Refused(403, "Guests cannot change the voice settings.")
    scope = body.get("scope", "person")
    wanted = {name.removeprefix("voice."): value for name, value in body.items() if name != "scope"}
    if not wanted:
        raise notes.Refused(400, "Nothing to change")
    workspace, person = {}, {}
    for key, value in wanted.items():
        if key not in RULES:
            raise notes.Refused(400, f"Unknown setting voice.{key}")
        who, fits, message = RULES[key]
        if value is not None and not fits(value):
            raise notes.Refused(400, message)
        if who == "admin" or (who == "both" and scope == "workspace"):
            settings.admin(reader)
            workspace[key] = value
        else:
            person[key] = value
    if "tier" in workspace and workspace["tier"] in (None, "none"):  # Not set: no provider, no key, person choices stay
        workspace["tier"], workspace["api_key"] = "none", None
    if workspace.get("tier") == "hosted":
        raise notes.Refused(400, "Hosted by CircleAI is not open yet.")
    if "api_key" in workspace:
        workspace["api_key"] = providers.secret(workspace["api_key"]) or None
    elif "provider" in workspace and workspace["provider"] != _values(db, reader)[0]["provider"]["value"]:
        workspace["api_key"] = None  # one provider's key is never sent to another
    if workspace and set(workspace) & {"tier", "provider", "model", "api_key", "address", "local_model"}:
        values, stored, _ = _values(db, reader)
        merged = {key: workspace.get(key, stored.get(key, DEFAULTS[key])) or DEFAULTS[key] for key in DEFAULTS}
        merged["address"] = workspace.get("address", stored.get("address", ""))
        speech = _speech(merged, workspace.get("api_key", stored.get("api_key")) or "")
        providers.configure(db, reader, {"part": "speech", **speech}, server_owner)
    if workspace:
        settings.put(db, reader, {"voice": workspace}, "settings.voice")
    if person:
        db.execute("INSERT INTO voice_prefs (workspace_id, user_id, data) VALUES (?, ?, json_patch('{}', ?)) "
                   "ON CONFLICT (workspace_id, user_id) DO UPDATE SET data = json_patch(data, ?)",
                   (reader.workspace_id, reader.user_id, json.dumps(person), json.dumps(person)))
    return view(db, reader)


def _draft_speech(db, reader, body, server_owner):
    """The speech part the form shows but has not saved yet. Nothing is stored."""
    values, workspace, _ = _values(db, reader)
    draft = {name.removeprefix("voice."): value for name, value in body.items() if name.startswith("voice.")}
    merged = {key: draft.get(key, values[key]["value"]) for key in DEFAULTS}
    if merged["tier"] not in ("device", "cloud"):
        raise notes.Refused(400, "Choose where voice is turned into text first.")
    typed = providers.secret(draft.get("api_key"))
    key = typed or (workspace.get("api_key") if merged["provider"] == values["provider"]["value"] else None)
    if merged["tier"] == "cloud" and merged["provider"] != "compatible" and not key:
        raise notes.Refused(400, "Type the API key.")
    speech = _speech(merged, key)
    if speech["provider"] in providers.CLOUD:
        speech["base_url"] = providers.CLOUD[speech["provider"]][1]
    base = speech["base_url"]
    if speech["provider"] == "none" or (speech["provider"] not in providers.CLOUD and not base.startswith(("http://", "https://"))):
        raise notes.Refused(400, "Type an address such as http://127.0.0.1:11434/v1")
    saved = (settings.get(db, reader.workspace_id).get("speech") or {}).get("base_url")
    if speech["provider"] not in providers.CLOUD and base != saved and not server_owner and not providers.allowed_address(base):
        raise notes.Refused(403, "Only the server owner can try a new address.")
    return speech, None if merged["language"] == "auto" else merged["language"]


def test(db, reader, body=None, server_owner=False):
    """Runs the bundled sample through the draft values in the body, else the saved model. Saves nothing. No user data is sent."""
    settings.admin(reader)
    if body and any(name.startswith("voice.") for name in body):
        speech, language = _draft_speech(db, reader, body, server_owner)
    else:
        speech = settings.get(db, reader.workspace_id).get("speech")
        if not speech:
            raise notes.Refused(400, "Choose where voice is turned into text and save it first.")
        language = providers.spoken(db, reader.workspace_id, reader.user_id)
    with wave.open(str(SAMPLE)) as sound:
        length = sound.getnframes() / sound.getframerate()
    started = time.monotonic()
    try:
        found = providers.Speech(speech, language, timeout=15).transcribe(SAMPLE)
    except notes.Refused as error:
        return {"ok": False, "error": error.message}
    words = len(" ".join(part.text for part in found).split())
    return {"ok": True, "seconds": round(time.monotonic() - started, 1), "sample_seconds": round(length),
            "words": words, "words_per_minute": round(words / length * 60), "where": providers.name_of(speech)}


SUFFIX = {"audio/webm": ".webm", "audio/ogg": ".ogg", "audio/mp4": ".m4a", "audio/wav": ".wav"}


def hear(db, files, reader, data, kind, project=None):
    """A spoken question: the text comes back, and the audio is deleted unless this person keeps it."""
    if reader.role not in STAFF:
        raise notes.Refused(403, "Guests cannot ask by voice")
    speech = settings.get(db, reader.workspace_id).get("speech")
    if not speech:
        raise notes.Refused(409, notes.NO_SPEECH)
    off = db.execute("SELECT 1 FROM project_rules WHERE workspace_id = ? AND project_id = ? AND ai = 'off'", (reader.workspace_id, project)).fetchone()
    if off and providers.is_remote(speech["base_url"]):
        raise notes.Refused(409, "AI is off for this project and the speech model is outside this server, so type the question")
    folder = Path(files) / "ask-audio"
    folder.mkdir(parents=True, exist_ok=True)
    path = folder / (str(uuid.uuid4()) + SUFFIX.get(kind, ".webm"))
    path.write_bytes(data)
    try:
        found = providers.Speech(speech, providers.spoken(db, reader.workspace_id, reader.user_id), timeout=60).transcribe(str(path))
    finally:
        if _values(db, reader)[0]["keep_ask_audio"]["value"] != "keep":
            path.unlink(missing_ok=True)
    return {"text": " ".join(part.text for part in found).strip()}


def download(reader):
    settings.admin(reader)
    raise notes.Refused(501, "Download is not built yet: run a speech server and enter its address.")
