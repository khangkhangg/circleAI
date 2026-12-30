# Voice recording mockups (31 Dec 2026)

Boards are in `design-debate/project/`, registered in `canvas.json` under the page "Voice recording" at y 117000. Screenshots are in `docs/build/shots-pi/2026-12-31-voice-boards/`. They were drawn from `VOICE-RESEARCH-31-Dec.md` and the 3 current screens' copy. The "Neo voice flow (31 Dec)" section is not in `GAPS.md` yet, so no live-flow findings are used. Sample data uses the names from the Ask boards.

## What each board shows

| Board | Shows |
| --- | --- |
| `voice-upload-1440` | Drag-drop zone with Record now, file row, language choice (Auto, English, Vietnamese), project pick with "Suggest a project", 3 visibility cards, a line saying where the audio goes, the required consent tick. Right side: uploading, transcribing with minutes left, done with 3 proposals (quote, speaker, timestamp), failed with Retry, long file split notice. |
| `voice-upload-390` | Same page for a phone. Opened from a project page, so visibility is pre-set to project members and says so. Every target is 44 px. Upload button is sticky at the bottom. |
| `voice-settings-1440` | One "Voice to text" page. 3 tier cards (this device, own cloud key, hosted later and disabled), provider, masked key with Test key and its result, model, language, keep audio with days, default visibility, auto-tag rule, Test with a sample with its result, cost line, and the plain "where does audio go" line. |
| `voice-ask-1440` | Mic button by the question box (hold or tap), live waveform and words, text box to fix the words before send, an answer citing your own recording with a lock and "Visible to: you only", and the answer that hides sources private to someone else ("2 sources hidden from you"). |
| `voice-permission-tag-1440` | The tag chip in 4 states (Only me, Project members, Workspace, Suggested), the "Share with 12 people?" dialog listing who, and 6 rules. |
| `voice-states-1440` | Nothing set up, key not accepted, provider down, file too big, wrong type, guest view, AI off for the project, microphone blocked. |

## Checks run

Each board was rendered in Playwright chromium and measured with `getBoundingClientRect`. No element goes past the board edge on any of the 6. At 390 every button, radio and input is at least 44 px tall. Text is sentence case and icons are inline stroke SVG, no emoji. Playwright script is not in the repo (it lived in the scratchpad).

## Screens that change in the build

1. `/settings/ai`: the speech part moves to a new "Voice to text" page. The summary model stays on AI models.
2. `/settings/privacy`: the speech line becomes read-only and links to Voice to text.
3. `/notes/upload`: drop zone, Record now, language, Suggest a project, visibility cards, consent line.
4. `/projects/<id>/ask`: mic button, waveform, preview, "Visible to" tags in Sources, hidden-sources line.
5. The tag chip is new and shared by upload, note, Ask sources and the notes list.
6. Back end: send `language` to the speech call, split long files, retry and fallback, a "suggest project" call, a source filter in Ask so private recordings never reach the model.

## Decisions for the owner

Default first in each.

1. Where does the visibility start? Only me on `/notes/upload`, and project members only when opened from a project page, always visible before upload. Other option: always Only me.
2. Does the AI ever set visibility? No, it only offers a Suggest button. Other option: auto-apply when sure.
3. Ask voice audio: delete it as soon as it is text. Other option: keep it as a recording.
4. Cloud tier and the Gemini free tier: warn, and block meetings until billing is confirmed. Other option: warn only.
5. Which cloud default? Gemini, with Groq as the cheap option, after the Vietnamese 10 clip test. Other option: Groq first.
6. Local model default: small, with PhoWhisper offered for Vietnamese. Other option: medium.
7. Auto-tag rule default: Suggest. Other option: Off.
8. Hosted by CircleAI: show the card disabled as "Coming later". Other option: hide it until it exists.
9. Telegram TinyASR: not offered until its language list and the GPL fit are checked. Other option: offer it as a separate local server now.
10. Costs and speeds on the boards are estimates from list prices in the research note, not measured.

## Round 2 (flexible choices)

The owner asked for flexible choices that stay simple. Each item below has a default. The workspace admin sets the workspace default, and each person can change it where it is about their own recording. New boards: `voice-settings-390`, `voice-settings-states-1440`. Changed boards: `voice-settings-1440`, `voice-upload-1440`, `voice-upload-390`, `voice-ask-1440`. Screenshots are in `docs/build/shots-pi/2026-12-31-voice-boards-v2/`.

| # | Choice | Options | Who sets it | Default | One line shown to the user |
| --- | --- | --- | --- | --- | --- |
| 1 | Starting visibility | Only me, Project members | Admin default, person can change per upload | Only me. Project members when the page was opened from a project | "Starts as Only me. Opened from a project page it starts as that project. Widening always asks first." |
| 2 | AI project suggestion | Off, Suggest only | Person | Suggest only | "The AI only offers a project. It never changes who can see the note." |
| 3 | Ask voice audio | Delete once text, Keep recording | Person (also a quiet toggle in the mic popover) | Delete once text | "Delete the audio once it is text, or keep it as a recording." |
| 4 | Cloud provider | Gemini, Groq, OpenAI, other OpenAI-compatible address, with one Test key button | Admin | Gemini, with the billing warning for the free tier | "Groq is the cheap option. Test it on 10 Vietnamese clips first." |
| 5 | Local model | Small, Medium, PhoWhisper for Vietnamese, with Download (size and progress) | Admin | Small | "Works offline once downloaded." |
| 6 | Auto-tag rule | Suggest only, Ask each time, Off | Person, admin default | Suggest only | "Tags are only suggested. Nothing is tagged on its own." |
| 7 | Hosted by CircleAI | Card disabled, "Coming later", optional "Tell me when it is ready" switch that stores nothing | None | Disabled | "We run it for you and bill per hour. Not open yet." |
| 8 | Telegram TinyASR | Not shown. Pending a check of its Vietnamese support and the GPL fit | None | Not offered | None |

The page also has "Keep uploaded audio" (30 days default, admin) and "Language spoken" (Auto, English, Vietnamese). The settings page asks one question first, "Where should voice be turned into text?", with three radio cards (On this device, Your own cloud account, Hosted by CircleAI). Only the picked card's fields show below it. "Recommended if offline" sits on the device card and "Recommended if no setup" on the cloud card. A sticky row holds Test with a sample (time taken, words a minute) and the Saved state. Rows are marked "Workspace default (admins)" or "Your choice".

Upload has one primary button, "Upload and transcribe", that works with no choices when the defaults are right. The visibility and project fields sit under "For this upload", already filled in.

Settings keys a builder needs

| Key | Scope | Values |
| --- | --- | --- |
| `voice.tier` | workspace | `device`, `cloud`, `hosted` (`hosted` is rejected for now) |
| `voice.provider` | workspace | `gemini`, `groq`, `openai`, `custom` |
| `voice.model` | workspace | provider model name, default `gemini-2.5-flash` |
| `voice.api_key` | workspace | secret, write only, shown as "set" |
| `voice.local_model` | workspace | `small`, `medium`, `phowhisper` |
| `voice.language` | workspace, person override | `auto`, `en`, `vi` |
| `voice.default_visibility` | workspace, person override | `me`, `project` |
| `voice.suggest_project` | person | `off`, `suggest` |
| `voice.ask_audio` | person | `delete`, `keep` |
| `voice.auto_tag` | workspace, person override | `suggest`, `ask`, `off` |
| `voice.audio_keep_days` | workspace | `0`, `7`, `30`, `90` (0 means never keep) |
| `voice.notify_hosted` | person | `true`, `false` (stored only as a wish) |

Checks run on the new boards (Playwright chromium, `getBoundingClientRect`): no element passes the board edge, every button, radio, switch and text box is at least 44 px tall at 390, text is sentence case, icons are inline stroke SVG, no emoji.

Not changed in round 2: `voice-permission-tag-1440` and `voice-states-1440`. The Round 1 "Decisions for the owner" list above stays as written.
