import json

from . import dates, quotes
from .proposals import Proposal

KINDS = {"tasks": ("task", "title"), "date_changes": ("date_change", "target")}


def propose(segments, meeting_date, reply):
    """Turn a model reply into (proposals, rejected), where rejected holds (item, reason)."""
    data = json.loads(reply)
    if not isinstance(data, dict) or not all(isinstance(data.get(key, []), list) for key in KINDS):
        raise ValueError("reply is not an object with task lists")
    proposals, rejected = [], []
    for key, (kind, name) in KINDS.items():
        for item in data.get(key, []):
            try:
                proposals.append(_one(kind, name, item, segments, meeting_date))
            except ValueError as error:
                rejected.append((item, str(error)))
    return proposals, rejected


def _one(kind, name, item, segments, meeting_date):
    if not (isinstance(item, dict)
            and all(isinstance(item.get(k), str) and item[k].strip() for k in (name, "quote", "speaker"))
            and isinstance(item.get("time"), (int, float))
            and all(isinstance(item.get(k), (str, type(None))) for k in ("owner", "date_words"))):
        raise ValueError("malformed item")
    if not quotes.find_segment(item["quote"], item["speaker"], item["time"], segments):
        raise ValueError("quote not in transcript")
    said = item.get("date_words")
    # date words outside the quote have no proof, so they are not used
    due = dates.resolve(said, meeting_date) if said and quotes.contains(item["quote"], said) else None
    if kind == "date_change" and not due:
        raise ValueError("no resolvable date in quote")
    return Proposal(kind=kind, quote=item["quote"], speaker=item["speaker"], time=item["time"],
                    owner=item.get("owner"), date_words=said, due=due, **{name: item[name]})


def sample_extractor(sample, reply):
    """Stand-in until a language model is chosen: fixed items for the sample transcript and nothing for any other."""
    def extractor(segments):
        if [(s.start, s.text) for s in segments] != [(s.start, s.text) for s in sample]:
            return "{}"
        # an older note holds labels such as "Speaker 1" in place of the sample's names
        names = {}
        for old, new in zip(sample, segments):
            names.setdefault(old.speaker, new.speaker)
        data = json.loads(reply)
        for found in data.get("tasks", []) + data.get("date_changes", []):
            for key in ("owner", "speaker"):
                if found.get(key):
                    found[key] = names.get(found[key], found[key])
        return json.dumps(data)

    extractor.sample = True
    return extractor


def process(audio, meeting_date, transcriber, model):
    segments = transcriber.transcribe(audio)
    return propose(segments, meeting_date, model.extract(segments))
