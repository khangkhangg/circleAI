from dataclasses import dataclass, field
from datetime import date


@dataclass(kw_only=True)
class Proposal:
    kind: str  # "task" or "date_change"
    quote: str
    speaker: str
    time: float
    title: str | None = None
    target: str | None = None  # what a date change moves
    owner: str | None = None
    date_words: str | None = None
    due: date | None = None
    state: str = field(default="proposed", init=False)
    decided_by: str | None = field(default=None, init=False)

    def accept(self, person):
        self._decide("accepted", person)

    def decline(self, person):
        self._decide("declined", person)

    def _decide(self, state, person):
        # Who may decide (SPEC.md section 3) is checked by the caller, which knows the roles
        if self.state != "proposed" or not person.strip():
            raise ValueError(f"cannot set {state!r} from {self.state!r} by {person!r}")
        self.state, self.decided_by = state, person

    def apply(self, write):
        if self.state != "accepted":
            raise PermissionError(f"a {self.state} proposal is not applied")
        write(self)
        self.state = "applied"
