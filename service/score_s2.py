"""Test S2: count a model's task errors against tasks labelled by hand.

python score_s2.py meeting.json labels.json output.json [more outputs...]
"""
import json
import sys
from datetime import date
from pathlib import Path

from circleai import extract, quotes, transcript


def _overlap(label, task, segments):
    """Share of the shorter quote's words found in the other, for quotes from the same segment."""
    a = quotes.find_segment(label["quote"], label["speaker"], label["time"], segments)
    if task.speaker != label["speaker"] or not a.start <= task.time <= a.end:
        return 0
    x, y = set(quotes.words(label["quote"])), set(quotes.words(task.quote))
    return len(x & y) / min(len(x), len(y))


def score(segments, meeting_date, labels, reply):
    for label in labels:
        if not quotes.find_segment(label["quote"], label["speaker"], label["time"], segments):
            raise ValueError(f"label quote not in transcript: {label['quote']!r}")
    try:
        proposals, rejected = extract.propose(segments, meeting_date, reply)
    except ValueError:
        return {"missed": len(labels), "invented": 0, "wrong_owner": 0, "wrong_date": 0, "rejected": 0,
                "invalid_output": 1}
    tasks = [p for p in proposals if p.kind == "task"]
    pairs = sorted(((_overlap(label, task, segments), i, j)
                    for i, label in enumerate(labels) for j, task in enumerate(tasks)), reverse=True)
    matched, used = {}, set()
    for overlap, i, j in pairs:
        if overlap >= 0.5 and i not in matched and j not in used:
            matched[i] = tasks[j]
            used.add(j)
    return {
        "missed": len(labels) - len(matched),
        "invented": len(tasks) - len(matched),
        "wrong_owner": sum((labels[i]["owner"] or "").casefold() != (t.owner or "").casefold()
                           for i, t in matched.items()),
        "wrong_date": sum(labels[i]["due"] != (t.due and t.due.isoformat()) for i, t in matched.items()),
        "rejected": len(rejected),
    }


def main(argv):
    if len(argv) < 3:
        sys.exit(__doc__)
    meeting, labels, *outputs = (Path(p).read_text(encoding="utf-8") for p in argv)
    meeting = json.loads(meeting)
    segments = transcript.load(meeting["segments"])
    meeting_date = date.fromisoformat(meeting["meeting_date"])
    labels = json.loads(labels)
    for path, reply in zip(argv[2:], outputs):
        result = score(segments, meeting_date, labels, reply)
        print(path, f"labels={len(labels)}", *(f"{k}={v}" for k, v in result.items()))


if __name__ == "__main__":
    main(sys.argv[1:])
