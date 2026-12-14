# CircleAI meeting AI service, core

This is the part of the service that does not depend on the base app. It needs Python 3 and nothing else, and was run on Python 3.15.2.

Run these from this folder:

1. `python -m unittest`
2. `python score_s2.py sample/meeting.json sample/labels.json sample/model_output.json`

## Files

| File | Content |
| --- | --- |
| `circleai/transcript.py` | Transcript segments, with `speaker`, `start`, `end` in seconds and `text` |
| `circleai/quotes.py` | Finds a quote in the transcript at its speaker and time |
| `circleai/dates.py` | Resolves English date words from the meeting date |
| `circleai/proposals.py` | Proposals, which are applied only after a person accepts them |
| `circleai/models.py` | Transcriber and language model interfaces, with fakes |
| `circleai/extract.py` | Turns a model reply into proposals and rejected items |
| `circleai/inbox.py` | Proposals after speaker names: who may decide, writing to Orbit, undo and restore |
| `circleai/objectives.py` | Objectives, key results, check-ins, and closing a period |
| `circleai/portfolio.py` | The Projects page rows and the 9 Insights rules |
| `score_s2.py` | Scorer for test S2 |
| `sample/` | An invented meeting, labels and model output |

## Rules in the code

- Quotes match whole words and ignore case, spacing and punctuation. They must sit inside one segment.
- Date words are used only if the quote contains them. Unclear words such as "next week" give no date.
- Plain "Friday" is the first Friday after the meeting day. "next Friday" is the Friday of the following week.
- Tasks with no usable date are kept without one. Date changes with no usable date are rejected.

## Model reply

```json
{"tasks": [{"title": "", "owner": null, "date_words": null, "quote": "", "speaker": "", "time": 0}],
 "date_changes": [{"target": "", "date_words": "", "quote": "", "speaker": "", "time": 0}]}
```

## Scoring S2

Label files are lists of `{"owner", "due", "quote", "speaker", "time"}`, where `due` is a date you checked, such as `2026-12-18`, or `null`. Pass the outputs with and without forced JSON as 2 files.

Tasks match when both quotes come from the same segment and share at least half of the shorter quote's words. Check the matches by hand before you choose a model. S2 has no pass mark yet.

## Not built

- Real speech and language models, speaker split and the prompt.
- Proof clips.
- Vietnamese date words.
