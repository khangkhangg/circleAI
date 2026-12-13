import math
from dataclasses import dataclass


@dataclass(frozen=True)
class Segment:
    speaker: str
    start: float  # seconds from the start of the recording
    end: float
    text: str


def load(data):
    segments = []
    for item in data:
        try:
            seg = Segment(item["speaker"], item["start"], item["end"], item["text"])
            ok = seg.speaker.strip() and seg.text.strip() and 0 <= seg.start <= seg.end < math.inf
        except (KeyError, TypeError, AttributeError):
            ok = False
        if not ok:
            raise ValueError(f"bad segment: {item!r}")
        segments.append(seg)
    return segments
