# Voice to text settings API (31 Dec 2026)

Service code is `service/circleai/voice.py`. Routes sit under `/ai/workspaces/<id>/settings/`. Guests get 403 on all of them.

| Route | Who | What |
| --- | --- | --- |
| `GET voice` | owner, admin, member | Effective values with their source, warnings, model lists |
| `PUT voice` | see scopes below | Change one or more keys |
| `POST voice/test` | owner, admin | Runs the bundled 3 second sample through the saved speech model |
| `POST voice/download` | owner, admin | Stub, always answers 501 "Download is not built yet: run a speech server and enter its address." |

## Keys and scopes

| Key | Values | Who writes |
| --- | --- | --- |
| `voice.tier` | `device`, `cloud`, `hosted` (`hosted` is refused with 400) | admin |
| `voice.provider` | `gemini`, `groq`, `openai`, `compatible` | admin |
| `voice.model` | model name, default `gemini-2.5-flash` | admin |
| `voice.api_key` | secret, write only, read back as `"set"` or `null` | admin |
| `voice.address` | OpenAI-compatible address for `compatible` and for the device tier | admin (server owner for a new address) |
| `voice.local_model` | `small`, `medium`, `phowhisper` | admin |
| `voice.default_visibility` | `me`, `project` | admin |
| `voice.language` | `auto`, `en`, `vi` | admin with `"scope": "workspace"`, anyone else as their own override |
| `voice.auto_tag` | `suggest`, `ask`, `off` | same as language |
| `voice.suggest_project` | `off`, `suggest` | each person |
| `voice.keep_ask_audio` | `delete`, `keep` | each person |
| `voice.notify_hosted` | `true`, `false`, stored only as a wish | each person |

A `null` value clears an override, or puts the workspace value back to its default. A person's override wins over the workspace value. Admin keys sent by a member give 403.

## Example

```json
GET voice ->
{"admin": true,
 "values": {"voice.tier": {"value": "cloud", "source": "workspace"},
            "voice.provider": {"value": "gemini", "source": "default"},
            "voice.api_key": {"value": "set", "source": "workspace"},
            "voice.auto_tag": {"value": "off", "source": "person"}},
 "warnings": ["Google may use free-tier content to improve its products. Turn billing on before you record meetings."],
 "locked": [],
 "local_models": [{"id": "small", "name": "Small", "mb": 460, "note": "Fast. The default."}],
 "models": {"gemini": ["gemini-2.5-flash"], "openai": ["gpt-transcribe", "..."]},
 "hosted": {"available": false, "label": "Coming later"}}

PUT voice {"voice.provider": "groq", "voice.api_key": "...", "voice.language": "vi", "scope": "workspace"}
POST voice/test -> {"ok": true, "seconds": 1.9, "sample_seconds": 4, "words": 13, "words_per_minute": 214, "where": "Groq"}
                or {"ok": false, "error": "Groq answered HTTP 401. Check the API key."}
```

## How it reaches the speech call

Saving a tier, provider, model, key, address or local model also writes the existing `speech` part (what `/settings/ai` shows), through `providers.configure`, so the notes pipeline needs no change. Changing the provider drops the stored key unless a new one comes in the same call. The workspace `voice` document lives in the existing `settings` JSON and is never returned except through `voice.view`. Person choices live in the new `voice_prefs` table (migration `20270127000000`).

The speech call now sends `language` (from the note creator's effective `voice.language`, nothing when `auto`). OpenAI diarize models get no `language` field. The OpenAI default speech model is `gpt-transcribe`, changeable with the env var `CIRCLEAI_OPENAI_SPEECH`. A saved old model name gives a warning in `warnings`.

`POST voice/test` sends only `service/circleai/voice_sample.wav` (a spoken sentence made with Windows speech, 3.7 s), never user data.
