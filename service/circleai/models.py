from typing import Protocol

from .transcript import Segment


class Transcriber(Protocol):
    def transcribe(self, audio: str) -> list[Segment]: ...


class LanguageModel(Protocol):
    def extract(self, segments: list[Segment]) -> str:
        """Return the raw reply, which extract.propose treats as untrusted."""


class FakeTranscriber:
    def __init__(self, segments):
        self.segments = segments

    def transcribe(self, audio):
        return self.segments


class FakeLanguageModel:
    def __init__(self, reply):
        self.reply = reply

    def extract(self, segments):
        self.seen = segments
        return self.reply
