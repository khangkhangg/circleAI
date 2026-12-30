# Voice to notes: research and plan (31 Dec 2026)

Scope: read-only audit of the repo plus web research. No code changed, no Pi, no browser. The full upload flow was NOT run live, so every app statement below comes from reading code. Web facts say "not verified" where I could not read the source page.

## 1. What the app does today

Pages: `/notes/upload` (UploadPage.tsx), `/projects/<id>/ask` (AskPage.tsx), `/settings/privacy` (PrivacyPage.tsx). Model setup is on a different page, `/settings/ai`.

How audio becomes a note:

1. `notes.create` (service/circleai/notes.py) makes a note and a recording. Types are meeting, note, one_to_one, voice_memo. Guests cannot upload.
2. The browser sends 1 MB chunks. The cap is `max_upload_mb` (default 1024).
3. `notes.process` joins the chunks. Video goes through ffmpeg to 16 kHz mono WAV. Audio files are sent as they are.
4. `providers.Speech.transcribe` sends the whole file in 1 request (timeout 1800 s) to `/audio/transcriptions`. Gemini is the exception: it gets the audio through chat completions as JSON.
5. Lines are saved as `transcript_lines` with start and end seconds. Then `inbox.ask` asks the language model for a summary, tasks, date changes, and a quote with speaker and time per task.

Providers (providers.py): openai, deepseek (no speech), gemini, groq, openrouter (no speech), plus any OpenAI-compatible address as "local". Default speech models: `gpt-4o-transcribe-diarize`, `gemini-2.5-flash`, `whisper-large-v3-turbo`. With no speech model set, a fake sample transcript is used.

Who can see a note:

- No project chosen: only the uploader (and the second person in a 1:1). The page says so.
- Project chosen: everyone who can open the project. Guests never see transcripts or audio.
- Voice memo: only the uploader.
- The uploader picks this. The AI never picks it.
- Project rule `ai = off` blocks any remote provider for that project.

Privacy page (privacy.py, PrivacyPage.tsx): shows the speech model, "Meetings leave this server" or "Local models, no data leave this server", audio kept 7, 30, 90 days or never, and audio not yet uploaded from a member's device.

## 2. Findings from the code audit

1. Default is private. A note without a project is visible to its uploader only. Good, keep it.
2. The speech call sends no language. `language` in settings belongs to the summary model, not to speech (providers.py, `_transcription` fields hold only model and format). Whisper-style models then guess the language, and short Vietnamese clips can be guessed wrong.
3. Speaker labels only work with a diarizing model. Without `diarize` in the model name, every line gets "Speaker 1". Groq and local Whisper give 1 speaker, so a 1:1 is never detected as 2 voices.
4. Provider limits clash with app limits. The app takes 1 GB. Groq documents 25 MB on the free tier and 100 MB on the dev tier. OpenAI also has a 25 MB file limit (from memory, not verified here). A 40 minute m4a is often under 25 MB, but a 1 hour video turned into WAV is about 115 MB (16 kHz, 16 bit, mono), so it fails. There is only a hint on HTTP 413.
5. No splitting. `transcribe` has a `shortcut` comment: the whole file goes in 1 request. Long meetings on a cloud provider fail and a local CPU model runs for hours inside one 1800 s timeout.
6. Failed jobs can be retried by hand (`notes.retry`) but there is no automatic retry and no fallback provider.
7. No local setup path. "local" needs the server owner to type an address, and the address must be on `CIRCLEAI_MODEL_URLS` or typed by the owner. Nothing installs or starts a speech server.
8. Ask page has no voice input. `/projects/<id>/ask` is text only. With no AI model it shows a banner linking to `/settings/ai`.
9. `/settings/privacy` is read-only for speech. Provider, key, model and language are on `/settings/ai`, so the 3 pages the owner named are not one flow.
10. Gemini free tier trains on your data (see section 3d). Nothing on the AI settings page warns about it. Not checked: whether API keys are stored encrypted in `settings.put`.

Already good: quote proof (every task keeps quote, speaker, time), consent checkbox for meetings, audio deletion after N days, privacy line that names the provider, speaker names confirmed by the recorder or an admin.

## 3. Web research

### a) Whisper family

- OpenAI Whisper is MIT licensed (from memory, not verified here). Ports: faster-whisper (CTranslate2), whisper.cpp, WhisperX (adds alignment and diarization).
- Raspberry Pi 5: I found no measured faster-whisper small speed. Reports say tiny transcribes a 10 s clip in about 2 to 3 s (about 0.2 to 0.3 of real time) and small runs below real time. Plan for batch jobs, not live. Not verified: needs your own benchmark. Sources: [hackster whisper on Pi](https://www.hackster.io/eugene-tkachenko/live-time-transcription-with-openai-whisper-on-raspberry-pi-62ecf4), [SEC25 slides](https://botyue.github.io/docs_25/paper_slides/SEC25_RaspPi_slides.pdf).
- Vietnamese accuracy (different test sets, so not comparable across papers). Whisper large-v3 averages 15.45 WER on Common Voice and 20.41 on VLSP task 1. PhoWhisper-large (Whisper fine-tuned on 844 hours of Vietnamese) gets 8.14 and 13.75 on the same sets. Source: [PhoWhisper paper](https://arxiv.org/pdf/2406.02555), [leaderboard figures via search](https://arxiv.org/html/2505.21527v1). Fine-tuned large-v3 "BuzzASR" reports 7.26 on FLEURS: [model card](https://huggingface.co/BuzzASR/vietnamese).
- A faster-whisper model of PhoWhisper exists in community conversions, for example [PhoWhisper-tiny](https://huggingface.co/huuquyet/PhoWhisper-tiny/blob/main/README.md?code=true). Licence of each conversion not verified.

### b) Telegram's voice-to-text model

Telegram published TinyASR on 28 Dec 2026 ([article](https://analyticsindiamag.com/ai-news/telegram-just-open-sourced-a-family-of-tiny-speech-models)).

- It is open: code and models on Hugging Face (account TelegramMessenger) and GitHub, GPL v3 or later. GPL means any app that ships it must publish its own source. For CircleAI, running it as a separate local server that the app calls over HTTP is the safer shape. Get a legal read before bundling it.
- 75 languages, about 30 to 38 MiB per language (INT4). One write-up says Vietnamese is among 42 languages where it beats the comparison engines. Not verified: no source listed the 75 languages, check the [model card](https://huggingface.co/TelegramMessenger/TinyASR).
- Accuracy claims: FLEURS 7.77 WER against 14.15 for Whisper Tiny and 6.69 for Whisper Small. Speed claim: up to 120 times real time on an Apple M5 Pro. The model card and README give different speed numbers, so treat speed as unproven.
- It is a small on-device model, with no diarization and, in the sources I read, no server. Whether it is the model behind Telegram Premium's voice-to-text: not stated in any page I read. I would not say so.
- Nearest open alternatives: faster-whisper small or medium, PhoWhisper, Moonshine Vietnamese.

### c) Other free or open models

| Model | Licence | Vietnamese | Offline | Diarization | Rough speed | Note |
| --- | --- | --- | --- | --- | --- | --- |
| Whisper large-v3 / turbo | MIT (not verified here) | yes, weak WER above | yes | no | slow on CPU | Best default |
| distil-whisper | MIT (not verified) | English only in the main release | yes | no | fast | Skip for Vietnamese |
| PhoWhisper | see model card | yes, best of the open set above | yes | no | same as Whisper | Vietnamese tier |
| Telegram TinyASR | GPL 3 or later | claimed, not verified | yes | no | claimed very fast | Watch, do not ship yet |
| NVIDIA Parakeet TDT 0.6B v3 | NVIDIA open model licence | no, 25 European languages | yes (GPU best) | no | very fast on GPU | [NVIDIA](https://blogs.nvidia.com/blog/speech-ai-dataset-models) |
| NVIDIA Canary-1B-v2 | CC-BY-4.0 per one NVIDIA FAQ, not verified | no, European | yes | no | fast on GPU | [paper](https://arxiv.org/html/2509.14128v2) |
| NeMo parakeet-ctc-0.6b-Vietnamese | see NeMo page | yes | yes | no | fast on GPU | [checkpoints](https://docs.nvidia.com/nemo/speech/3.0.0/asr/asr_checkpoints.html) |
| Moonshine (vi model) | sources conflict: permissive vs non-commercial community licence | yes (tiny-vi) | yes | no | built for edge | [paper](https://arxiv.org/html/2509.02523v1), [vi model](https://huggingface.co/moonshine-ai/moonshine-tiny-vi) |
| SenseVoice | FunASR licence, not verified | no (zh, en, ja, ko, yue in small) | yes | no | fast | Skip |
| Vosk | Apache 2 (from memory) | has a Vietnamese model (not verified) | yes | speaker id add-on | light | Weak accuracy, skip |
| Meta MMS | CC-BY-NC (not verified) | yes | yes | no | slow | Non-commercial, skip |
| Gemma 3n audio | not verified | not verified | yes | no | not verified | No data found |

Not verified: PhoWhisper licence, Gemma 3n audio, Vosk Vietnamese, MMS licence.

### d) Cloud options

| Option | Price | Limits | Data terms | Vietnamese |
| --- | --- | --- | --- | --- |
| Gemini API (Flash models) | by token; one snapshot shows $0.50 per 1M audio input tokens. Per hour not published, my estimate is under $0.10 per hour if audio costs about 32 tokens a second (that rate not verified) | file API limits not checked | Free tier: Google uses your content to improve products and humans may read it. Paid (billing on): not used for improvement. [terms](https://ai.google.dev/gemini-api/terms-archive/terms_09_25_25) | yes, as a language model |
| OpenAI gpt-4o-mini-transcribe | $0.003 per minute ($0.18 per hour) via third-party pages | 25 MB (not verified) | not checked | yes |
| OpenAI gpt-4o-transcribe | $0.006 per minute ($0.36 per hour) | same | not checked | yes |
| gpt-4o-transcribe-diarize | tokens: $2.5 in, $10 out per 1M | same | not checked | yes |
| Groq whisper-large-v3-turbo | $0.04 per hour, 10 s minimum per request | free 25 MB, dev 100 MB, free rate limits unconfirmed | not checked | yes (Whisper) |
| Deepgram Nova-3 | $0.0043 to $0.0077 per minute (sources disagree) | not checked | self-host or VPC option | not verified |
| AssemblyAI | about $0.21 per hour, diarization cost varies by source | not checked | not found | not verified |
| ElevenLabs Scribe v2 | $0.20 per hour batch | not checked | not found | 90+ languages claimed |

Important: OpenAI's guide says `whisper-1`, `gpt-4o-transcribe`, `gpt-4o-mini-transcribe` and `gpt-4o-transcribe-diarize` shut down on 26 Feb 2027, replaced by `gpt-transcribe` ([guide](https://developers.openai.com/docs/guides/speech-to-text)). Our default for OpenAI is `gpt-4o-transcribe-diarize`. It will stop working in 8 weeks. The replacement's price ($0.0045 per minute) comes from one unofficial page. Sources: [OpenAI models](https://developers.openai.com/api/docs/models/gpt-4o-mini-transcribe), [Groq docs](https://console.groq.com/docs/speech-to-text), [Groq pricing](https://groq.com/pricing), [Gemini pricing](https://ai.google.dev/gemini-api/docs/pricing), [Deepgram pricing](https://deepgram.com/learn/speech-to-text-api-pricing-breakdown-2025), [price roundup](https://resources.rework.com/tools/ai-data-infra/best-speech-to-text-apis).

### e) Speaker labels (diarization)

- pyannote speaker-diarization-3.1: MIT licence, but gated. The user must accept terms for both `segmentation-3.0` and the pipeline and use a Hugging Face token ([card](https://huggingface.co/pyannote/speaker-diarization-3.1)). That is a setup cost for a self-host tier. Newer community-1 is CC-BY-4.0.
- WhisperX bundles Whisper and pyannote. Works offline, slow on a Pi.
- Cloud diarization: OpenAI diarize model, AssemblyAI (own benchmark 10.7% error), Deepgram, ElevenLabs.
- Cheap trick for 1:1 notes: the app already assumes 2 speakers means a 1:1. Keep that, and ask the recorder to confirm names, as it does now.
- LLM labelling (Gemini prompt "A/B") works but guesses. The Gemini path already does this. Label as AI guess.

## 4. Feature gap list

| Gap | Why it matters | Size |
| --- | --- | --- |
| Local path with no manual setup | "Local" today means typing an address and running a server yourself | M |
| Cloud path with no server to run (own key) | Works today, but only if the owner knows which model name to type | S |
| No hosted default | A user with no key gets sample text, not a transcript | M (needs product decision and money) |
| Language pick for speech | Not sent, Vietnamese short clips can be misdetected | S |
| Long-file splitting and per-provider size limit | Groq 25 MB and OpenAI limits fail large files | M |
| Retry and fallback | One failure ends the job until a person clicks retry | S |
| Diarization for non-diarizing models | 1:1s show as 1 speaker | M |
| Permission tag on `/ask` and voice entry there | No recording from Ask at all | M |
| Consent copy per tier | Cloud tier sends audio to a third party, page only says so on Privacy | S |
| Replace deprecated OpenAI model names | Break on 26 Feb 2027 | S |
| One settings page | Provider, key, model, language, retention live on 2 pages | S |
| Key storage | Not checked whether keys are encrypted at rest | S to check |

## 5. Recommended architecture

One provider interface, 3 tiers. The interface already exists (`providers.Speech`); it needs a `language` argument, a size limit per provider, and a splitter.

1. Tier 1, local: a faster-whisper server (small or medium) on the user's machine or on the Pi, behind an OpenAI-compatible `/audio/transcriptions` address, which the app already speaks. Vietnamese: add PhoWhisper as an optional model. On a Pi 5 use it as a nightly batch, not live. Watch TinyASR; do not use until the language list and GPL fit are checked.
2. Tier 2, bring your own key: Gemini default (paid billing on, so Google does not train on it), Groq (cheapest, whisper turbo) and OpenAI as alternatives. No server for the owner to maintain.
3. Tier 3, hosted by us later: same interface, a managed provider we pay for, priced per hour.

Default model per tier and language:

| Tier | English | Vietnamese |
| --- | --- | --- |
| Local | faster-whisper small | PhoWhisper (faster-whisper conversion), fall back to Whisper large-v3 |
| Cloud | Gemini Flash, or `gpt-transcribe` after the 26 Feb 2027 change | Gemini Flash first. Test Groq turbo against it before offering it as the cheap option |
| Hosted later | Groq turbo | same as cloud once tested |

Vietnamese defaults above are my judgement from the WER figures, not a test on CircleAI audio. Run a 10 clip test first.

What the settings page must ask:

1. Provider (local, Gemini, Groq, OpenAI, address).
2. API key (stored encrypted, shown as "set", never shown again).
3. Model (a dropdown with the default already filled in).
4. Language: English, Vietnamese, Auto. Sent to the speech model.
5. Keep audio: never, 7, 30, 90 days (exists).
6. Who sees new recordings by default: only me (default), or the project it was uploaded on.
7. Auto-tag rule: Off, or Suggest.
8. Plain line: "Audio leaves this server and goes to Google" or "Audio stays on this server".

How the permission tag is chosen safely:

1. Default is the narrowest: the uploader only.
2. On a project page (Ask, project notes) the page suggests that project's visibility, as a pre-ticked choice the user can see and change before upload. It never applies silently.
3. Never widen visibility without a click, including after processing, and never from an auto-tag.
4. The AI may suggest a project from the transcript ("sounds like Project Alpha"). The suggestion is a button. The note stays private until the person confirms.
5. Meetings with other people still need the consent tick. Cloud tier adds a second line: "Audio goes to <provider>".
6. Project rule `ai = off` keeps blocking remote tiers (already built).

Risks and costs

Risks: people recorded did not consent to a cloud provider; audio on a third-party server; API keys at rest; free Gemini tier trains on audio, so the settings page must say "turn billing on" and refuse the free tier for meetings; GPL if TinyASR is bundled; model names change (OpenAI is shutting down several).

Cost per 1000 meeting hours (list prices from section 3d; computed from the sources, not checked on live pages):

| Tier | Cost per 1000 hours |
| --- | --- |
| Local (faster-whisper on own machine) | $0 for the service. Pi 5 is slow, a small GPU box is faster; electricity only |
| Groq whisper-large-v3-turbo | $40 |
| Gemini Flash | about $60, estimate, depends on the audio token rate |
| OpenAI gpt-4o-mini-transcribe | $180 |
| ElevenLabs Scribe v2 | $200 |
| AssemblyAI | about $210 |
| OpenAI gpt-4o-transcribe | $360 |
| Deepgram Nova-3 | $258 to $462 |

## 6. UI work (mockup needed only if the owner approves)

Changes that touch screens:

1. `/settings/ai`: one speech block (provider, key, model, language, "where does audio go" line) and a Test button (exists in code as `providers.test`).
2. `/notes/upload`: language pick next to note type, and the visibility line becomes a visible choice, not a footnote.
3. `/projects/<id>/ask`: a small "Record or upload" button that opens `/notes/upload?project=<id>` with that project pre-selected and the visibility line showing.
4. `/settings/privacy`: show the same provider line and link to the AI page.

No mockup was made, because this task allowed doc writing only.

## 7. Next steps

1. Fix the OpenAI default model name before 26 Feb 2027.
2. Send `language` to speech.
3. Run the Vietnamese 10 clip test: Whisper large-v3 turbo (Groq), Gemini Flash, PhoWhisper local.
4. Run the real upload flow on the Pi with a test voice file. This research did not do it.
