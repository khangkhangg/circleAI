# 02 - AI pipeline critique

Written on 2026-12-03 by the critic. Every URL below was opened today unless the item says "not opened".

The report is careful about what it measured, and most of its numbers match the sources. Its weak part is the recommendation: it picks a 214 EUR GPU server, voiceprints and 4 clients before any test on your own audio, and it misses one legal rule that applies to every Hetzner server.

Line numbers refer to `design-debate/research/02-ai-pipeline.md`.

---

## Objections

### 1. Whisper large-v3 is chosen from a zero-shot test that fine-tuning overturns

The report says (line 52): "Vietnamese-only models win on plain Vietnamese, and the big multilingual Whisper wins on English words spoken inside Vietnamese sentences [P][6]." Line 323 then fixes "faster-whisper, Whisper large-v3" in the pipeline.

I object because the same paper shows the zero-shot ranking is the wrong thing to decide on. Table 4 gives Whisper large-v3 the best code-switch error (46.69) but a worse total error (34.47) than PhoWhisper-large (31.24) and VietASR (27.56). Table 5 then fine-tunes PhoWhisper-Small on the data, and its code-switch error drops from 62.55 to 19.50 and its total error from 36.31 to 23.67. So a small tuned Vietnamese model beats the big untuned Whisper by 27 points on the English words. The data is also YouTube medical video cut into clips of 3 to 29 seconds, which is far from a 1-hour meeting.

Evidence: https://arxiv.org/html/2602.12911v1 (Tables 4 and 5).

Do this instead: treat large-v3 as 1 of 4 candidates. Run large-v3, PhoWhisper-large, Parakeet-CTC-0.6B Vietnamese and Nemotron 3.5 ASR Streaming on 3 of your own recordings, and count errors on the English terms by hand. Feed the workspace's own terms (project names, people, product words) to the model as a prompt or hotword list before you consider tuning.

Severity is major. Verdict is CHANGE.

### 2. NVIDIA's Vietnamese Parakeet is set aside without a reason

The report says (line 37): "No code-switch benchmark on the card [P][8]" and line 380 lists it only as an open question. It never appears in the recommended pipeline.

I object because the card has 3 facts that matter for this product and the report uses none of them. The model trained on "more than 2,000 hours" of Vietnamese, against 844 hours for PhoWhisper. It returns timestamps at character, word and segment level by default, so it needs no extra alignment model, which removes the non-commercial aligner problem on line 58. Its licence line reads "ready for commercial/non-commercial use". Its bundled language-model files carry "vi_en" in the name, though the card never explains "CS".

The card also has real limits, and the researcher is right about them. It lists only NVIDIA GPUs, says nothing about CPU, and says maximum audio length depends on GPU memory.

Evidence: https://huggingface.co/nvidia/parakeet-ctc-0.6b-Vietnamese

Do this instead: put it in the test from objection 1. If it wins on your audio, you get word timestamps and a 600 M model that leaves about 20 GB of the card free.

Severity is major. Verdict is CHANGE.

### 3. The cheap setup uses turbo, which the report itself says is untested for Vietnamese

The report says (line 56): "No source I found measured turbo against large-v3 on Vietnamese. Start with the full large-v3 on GPU and test turbo on your own audio before you switch." Line 210 then recommends "Whisper large-v3-turbo at int8 on faster-whisper" for the 99 EUR setup.

I object because these 2 lines contradict each other. Turbo cuts the decoder from 32 layers to 4, and int8 adds a second accuracy loss, and neither has a Vietnamese number. The Whisper card also warns of "lower accuracy on low-resource and/or low-discoverability languages". I concede the researcher's caution on line 56. The fault is that section 4.3 ignores it.

One smaller error sits beside it. Line 31 gives the Whisper large-v3 licence as "MIT [S][1]", but the model page shows the tag `apache-2.0`. Both allow commercial use, so nothing changes in practice.

Evidence: https://huggingface.co/openai/whisper-large-v3

Do this instead: label the 99 EUR setup "untested for Vietnamese" until turbo passes the test from objection 1, and correct the licence cell.

Severity is major for the setup and minor for the licence. Verdict is CHANGE.

### 4. Whisper invents text, and the quote check cannot catch it

The report says (line 156): "Each task must carry a word-for-word quote and timestamp. Code checks that the quote is in the transcript and drops the task if not".

I object because this guard only proves the language model did not invent the quote. It does not prove a person said it. The Whisper card states that "the predictions may include texts that are not actually spoken in the audio input (i.e. hallucination)" and that the model is "prone to generating repetitive texts". A phone on a table records long silences and keyboard noise. If Whisper writes a sentence over that noise, the quote is in the transcript, the check passes, and a false task reaches the confirm screen with a real-looking quote.

Evidence: https://huggingface.co/openai/whisper-large-v3

Do this instead: cut silence with voice-activity detection before speech to text, and make every proposed task play its 10 seconds of audio in the confirm screen. The person then checks the sound, not the text.

Severity is major. Verdict is CHANGE.

### 5. The pyannote licence row is right, and one duty is missing

The report says (line 68): "CC-BY-4.0. Gated: you log in, accept conditions, and share your Hugging Face contact details."

I concede this row. The card says "License: cc-by-4.0", "will always remain freely accessible", and "You need to agree to share your Hugging Face information to access this model". It also confirms the maintainers may email you. All 7 error figures on line 68 match the card.

The missing duty is attribution. CC-BY-4.0 allows commercial use only with credit, so the product needs a credits page that names the pipeline. Risk 5 on line 365 also overstates the gate: you share contact details once, at download, and the model then runs offline.

Evidence: https://huggingface.co/pyannote/speaker-diarization-community-1

Do this instead: keep community-1, add a credits page, and download the model once into your own storage so a later gate change cannot break a deploy.

Severity is minor. Verdict is KEEP.

### 6. "About 20% speaker error" mixes 3 kinds of error and is not a phone test

The report says (line 362): "One phone on a table gives about 20% speaker error on the closest public test [P][29], and wrong speaker labels turn into wrong task owners." Line 84 adds: "I have no measured split for community-1."

I object on 2 counts. First, a split exists one model back, on the same vendor's page. For pyannote 3.1 on the AMI single distant microphone, the 22.4% error is 3.8% false speech, 11.2% missed speech and 7.5% speaker confusion. Only the 7.5% puts a wrong name on words. On AliMeeting the confusion share is 10.0%. So the honest line is "about 7 to 10% of speaking time gets the wrong speaker, and about 10% is missed". Second, the claim is too kind in the other direction. AMI is English, in a quiet room, on a microphone array channel. No test covers a phone, Vietnamese speech or a noisy cafe, and the researcher says so on line 82.

Line 82 is right. Line 362 turns it into a number for phones that nobody measured.

Evidence: https://huggingface.co/pyannote/speaker-diarization-3.1 and https://huggingface.co/pyannote/speaker-diarization-community-1

Do this instead: write "unknown for a phone, 7 to 10% wrong speaker on the closest test". Pass the number of speakers from the meeting's attendee list, because the card says "one can use the `num_speakers` option". Measure wrong-owner rate on your own 3 recordings.

Severity is major. Verdict is CHANGE.

### 7. The 27B model fits a 24 GB card only alone, and vLLM is the wrong server for it

The report says (line 217): "Full Whisper large-v3, pyannote community-1, and a 26B to 27B model at 4-bit on vLLM or llama.cpp." Line 136 says: "I estimate 16 to 18 GB for weights".

I concede the size estimate. The 4-bit file (Q4_K_M) of Qwen3.6-27B is 16.8 GB. Whisper large at batch 8 uses 4.5 to 6.1 GB by the report's own source 11, so both together need 21.3 to 22.9 GB before the diarizer and before any transcript is loaded. The models cannot sit in memory together, so the report's plan to unload and reload is required, and it works for 1 job at a time.

I object to 3 details. Qwen3.6-27B is an image-and-text model with a vision encoder and 28 B stored parameters, so part of the memory serves a feature this product never uses. Its card says to keep "at least 128K" of context for thinking, and the report turns thinking off. The card's vLLM examples spread the model across 8 GPUs, and the 16.8 GB file is a llama.cpp format, so "vLLM on one 24 GB card" has no source behind it. Reloading 16.8 GB for every meeting also adds time that the 5 to 10 minute estimate does not count.

Evidence: https://huggingface.co/unsloth/Qwen3.6-27B-GGUF and https://huggingface.co/Qwen/Qwen3.6-27B

Do this instead: on 24 GB use llama.cpp or Ollama only. Drop vLLM from the 214 EUR setup.

Severity is major. Verdict is CHANGE.

### 8. Nothing shows that task extraction needs 27B

The report says (line 136): "24 GB GPU: one 26B to 27B model at 4-bit (Qwen3.6-27B or Gemma 4 26B A4B)." Line 134 admits: "My reading, not a measured result [E]".

I object because the model size drives the hardware choice, and no source supports the size. The report's own source 47 includes a study of 19 open models from 77 M to 70 B parameters on meeting minutes. A search summary of that study says models under 8 B give "comparable results to their larger counterparts". I did not open the PDF, so treat this as secondary. One vendor post says larger models gain on completeness at meeting length, which points the other way. The honest state is "nobody knows", and the report's own line 148 shows an 8 B Qwen losing only 1.2 points under forced JSON.

A 12 B model at 4-bit should fit beside the speech models with no swapping, and it runs on CPU. That is my estimate and I did not check a file size.

Evidence: https://pure.ulster.ac.uk/ws/files/236745169/1-s2.0-S0957417425040436-main.pdf (not opened, search summary only) and https://www.assemblyai.com/blog/best-llm-for-extracting-structured-data-from-transcripts (not opened, search summary only).

Do this instead: label 20 real tasks from your own meetings. Run Gemma 4 12B and Qwen3.6-27B on them and count wrong owners and wrong dates. Buy for the 27B model only if it wins.

Severity is major. Verdict is CHANGE.

### 9. The 214 EUR GPU server would sit idle for 97% of the month

The report says (line 213): "Better setup: about 214 EUR a month." Line 192 costs it at "214 / 110 = 1.95 EUR" per meeting-hour.

I object because the report's own numbers show the server is the dearest option by a factor of 10 or more. At 5 to 10 minutes per meeting, 110 meetings need 9 to 18 GPU-hours a month, out of 720. The Hetzner page confirms 214.00 EUR a month, 0.3429 EUR an hour and a 209.00 EUR setup fee. Three cheaper routes exist today.

| Route | Price today | Cost for 110 meeting-hours |
|---|---|---|
| Hetzner GEX45, monthly | 214.00 EUR plus 209.00 EUR setup | 214 EUR |
| RunPod Secure Cloud, RTX A5000 24 GB, billed per second | 0.27 USD per hour | about 2.50 to 5 USD plus start-up time |
| RunPod Secure Cloud, RTX 4090 24 GB | 0.89 USD per hour | about 8 to 16 USD plus start-up time |
| Soniox hosted speech API, speaker split and language detection included | 0.10 USD per audio hour | 11 USD |
| Hosted Qwen3.6-27B for the task step, 20,000 tokens in and about 3,000 out per meeting | 0.45 USD per million in, 2.70 USD out | about 1.90 USD |

At 0.89 USD an hour the GEX45 pays for itself only above about 240 GPU-hours a month. That is 1,400 to 2,900 meeting-hours, against 110 planned. I ignored the EUR to USD rate, VAT and model storage (0.07 USD per GB per month on RunPod).

Line 202 says a rented GPU puts "your audio on a third party's machine". Hetzner is also a third party, and its GPU servers are in Helsinki. Objection 12 shows the law treats both the same way.

I concede 2 points. The setup fee does stop on-off use of the GEX45, as line 202 says. The 0.34 USD price on line 178 is RunPod's community tier, which runs on unknown hosts, so I used the Secure Cloud prices.

The hosted routes have their own gap. Soniox lists Vietnamese, but publishes no Vietnamese error rate and does not say it handles 2 languages in one recording. Deepgram's price page (0.0052 USD a minute, about 34 USD for 110 hours) does not list its languages.

Evidence: https://www.hetzner.com/dedicated-rootserver/matrix-gpu/ and https://www.runpod.io/pricing and https://soniox.com/pricing and https://docs.soniox.com/stt/concepts/supported-languages and https://deepgram.com/pricing and https://openrouter.ai/qwen/qwen3.6-27b

Do this instead: start on a per-second rented 24 GB GPU that a queue job starts and stops. Order the GEX45 when real use passes about 240 GPU-hours a month.

Severity is blocker for the "Better setup" recommendation. Verdict is CHANGE.

### 10. The CPU times do not follow from their own sources

The report says (line 193): "about 50 to 110 min. Basis: 0.86x [S][34] to 1.84x on an M4 CPU [S][34]".

I object because the arithmetic gives a different range. One hour at 0.86 times real time is 70 minutes, and at 1.84 times real time it is 33 minutes. So the sources give 33 to 70 minutes, and the report prints 50 to 110 with no scaling step shown. One figure is a tool author's own claim and the other comes from an Apple chip, so neither describes a Ryzen 7 PRO 8700GE. The pyannote card gives no speed at all. The GPU row has the same weakness in smaller form: the speech time comes from large-v2 on an RTX 3070 Ti, and the language-model time has "no source".

I concede that the researcher marks all of this [E], says "Every time in this table is an estimate" on line 198, and tells you to benchmark first. That advice is right. The fault is that section 4.3 then quotes "1.5 to 3 hours" and "5 to 10 minutes" as if they could carry a purchase.

Line 220 has a second soft number. The Mac mini "pays back in about 8 to 10 months" divides USD by EUR and leaves out VAT, power and Vietnam prices.

Do this instead: rent a 24 GB GPU for 2 hours, which costs under 2 USD, and run 3 real recordings end to end. Replace every [E] time with the measured one before you choose a setup.

Severity is major. Verdict is CHANGE.

### 11. Voiceprints carry more legal duty than "opt-in with a delete button"

The report says (line 109): "Enrolment is opt-in per user, with a delete button that removes the embedding."

I object because I read the English text of Decree 356/2025 today and it asks for more. Article 4(1) lists "Biometric data and genetic characteristics" as sensitive personal data. The list does not name voice and gives no definition, so whether a voice embedding counts is open. If it counts, Article 6 applies: consent must be verifiable, the controller must "store the consent", the duty to prove consent "lies with" the controller, and under Article 6(4) the person must be told that the data is sensitive. A law-firm summary adds that a breach of biometric data needs notice to each person within 72 hours. I did not open that summary. **Check with a local professional.**

The matching also has no tested safety margin. Line 97 admits there is "no number for far-field meeting audio and no ready threshold". A wrong match is worse than no match, because it puts a real colleague's name on a task they never took.

Evidence: https://english.luatvietnam.vn/decree-no-356-2025-nd-cp-dated-december-31-2025-of-the-government-detailing-a-number-of-articles-and-measures-for-the-implementation-of-the-law-on-p-422896-doc1.html (first 100,000 of 128,146 characters read).

Do this instead: ship no stored voiceprints in version 1. After each meeting a person taps "Speaker 2" and picks a name, and the app keeps that name for that meeting only. This stores no biometric template, so the sensitive-data duties do not start. Add stored voiceprints later, with a stored consent record and a sensitive-data notice, after a lawyer confirms the reading.

Severity is blocker for launching with step 3 of the pipeline (line 331). Verdict is CUT from version 1.

### 12. Hosting Vietnamese users' audio in Helsinki is a cross-border transfer, and the report never says so

The report says (line 170): "Hetzner GEX45 ... Helsinki only". Line 103 covers Vietnam's data law only for biometric data.

I object because this is the largest legal gap in the report. Decree 356 Article 17(1) counts storage on foreign servers or cloud services as a cross-border transfer of personal data. Article 18(4) requires a transfer dossier "within 60 days from the date of conducting the cross-border transfer". Article 20(1) requires an update every 6 months when the purpose or the parties change. Meeting audio of named Vietnamese staff is personal data, and every server in this plan is in Finland or Germany. The same rule would cover a rented GPU or a hosted API abroad, so it does not favour either side of objection 9.

I did not check whether the law exempts small businesses or gives them a grace period. **Check with a local professional before any real user's audio leaves Vietnam.**

Evidence: same decree text as objection 11.

Do this instead: add "cross-border transfer dossier" as a launch task with an owner and a date. Ask the lawyer 2 questions: does a solo business fall under an exemption, and does a Vietnam-hosted server remove the duty.

Severity is blocker until a lawyer answers. Verdict is CHANGE.

### 13. The Vietnam consent row is accurate but stops before the product decision

The report says (line 292): "From 2026-01-01 the data law bars online communication services from recording calls without consent [S][70]".

I concede the wording. The news article says the law "bars social media and online communication services from eavesdropping, wiretapping or recording phone calls" without the data subject's consent. It names no article number and binds only those 2 kinds of service.

I object to what follows on line 296: "let a workspace require all-party consent". The report shows 2 sources that disagree on whether one participant may record, so the safe default for Vietnam is all-party consent switched on, not an option. Decree 356 Article 6 also lists "By recorded telephone call" as a valid way to give consent. A spoken "this meeting is recorded, does anyone object" at the start of the audio may therefore serve as the stored proof. That is my reading of a translation. **Check with a local professional.**

I could not read Penal Code Article 159 or Civil Code Article 38, the same as the researcher.

Evidence: https://news.tuoitre.vn/vietnam-bans-social-media-from-id-photo-requests-eavesdropping-from-2026-103251229145805203.htm and the decree text from objection 11.

Do this instead: make all-party consent the default, play or show a recording notice on every client, and store the consent moment with the meeting.

Severity is major. Verdict is CHANGE.

### 14. "Meeting bots are being squeezed" rests on evidence that points the other way

The report says (line 252): "Local capture is the safer first route, because the 3 big platforms are all moving against unofficial bots [S][57]."

I object to the reasoning, not the conclusion. Google's release notes confirm the Meet Media API was deprecated on 2026-10-28 and that Google will "permanently turn down its endpoints on January 15, 2027". But that API was the official route without a bot. Its end leaves browser-participant bots as the only route, so it does not squeeze them. The same note says the Meet REST API is not affected. On Teams, the default policy is "When detected, require approval before joining": the bot waits in the lobby and the organizer can admit it. `BlockDetectedBots` is a setting an admin must choose, and Microsoft runs a registration programme for third-party bots. Zoom's Realtime Media Streams (line 249) is a new official route, which is the opposite of a squeeze. So 1 platform of 3 tightened, and only by default lobby.

A bot still works when your own team member hosts the meeting. It fails mostly as a guest in a strict corporate tenant.

I also object to the cost of the conclusion. "Local capture" means a desktop app, which is a 5th client for one developer. The report's own line 231 says Chrome and Edge can share tab audio from the web app, which needs no new client.

Evidence: https://developers.google.com/workspace/meet/release-notes and https://learn.microsoft.com/en-us/microsoftteams/manage-external-bots (dated 2026-05-22, updated 2026-11-24).

Do this instead: for version 1, record online meetings from the existing web app with tab audio plus microphone in Chrome and Edge. Build neither a bot nor a desktop app until users ask.

Severity is major. Verdict is KEEP the conclusion and CHANGE the reason and the route.

### 15. The watch needs native code, and Apple publishes no session type that fits a meeting

The report says (line 266): "Extended runtime sessions 'have time limits', and I found no published number [S][64]". Line 283 says: "the Apple Watch app is a small native SwiftUI app."

I concede that the watch app must be native. Nothing I found gives React Native, Flutter or a web view a way around that.

I object to "no published number". Apple's own page publishes the limits: self care 10 minutes, mindfulness 1 hour, physical therapy 1 hour and smart alarm 30 minutes. It also says "Each app can only support one type" and to pick the type "based on the app's intended use—not based on the features that the session provides". The same page says background sessions "can only monitor workouts, track the user's location, or play audio files". No type describes recording a meeting, and the longest limit is 1 hour, which is the planned meeting length with no margin. An app that claims a mindfulness or workout session to record a meeting risks rejection in App Review, which is my reading and not a quoted rule. I did not check whether a plain audio recording session keeps a watch app alive in the background.

Evidence: https://developer.apple.com/tutorials/data/documentation/watchkit/using-extended-runtime-sessions.json

Do this instead: cut both watch apps from version 1. The phone app records, and it already has a supported background mode (line 258). Revisit the watch after the phone recorder has real users.

Severity is major. Verdict is CUT from version 1.

### 16. Scriberr is paused, Speakr is missing, and "around WhisperX" re-enters the licence trap

The report says (line 312): "build your own thin queue worker around WhisperX (or copy how Scriberr wires the same parts)".

I concede the main call. Building your own worker is right, because no whole app fits a multi-user task product.

I object on 3 counts. Scriberr's README says "Development is paused for now", with 96 open issues, so it is a reference and not a living dependency. The report never mentions Speakr, which is the closest existing product: multi-user with single sign-on, sharing, a REST API, speaker voice profiles and "event extraction" of action items, at version 0.11.10. Speakr is AGPL-3.0 with a paid commercial licence, so you may read it for ideas, but copying its code into a closed product would bind your code to the AGPL. Third, line 58 warns that WhisperX's Vietnamese aligner is non-commercial, and line 312 builds on WhisperX anyway. Speakr's voice profiles also work only with the WhisperX backend, so it inherits the same trap.

Evidence: https://github.com/rishikanthc/Scriberr and https://github.com/murtaza-nasir/speakr

Do this instead: write the worker on faster-whisper and pyannote directly, with segment-level timestamps and pyannote's "exclusive" output to join them. That is 2 library calls and it never downloads the aligner. Read Speakr's prompts and data model before you design yours, and copy no code.

Severity is major. Verdict is KEEP the fresh worker and CHANGE its base.

---

## What the researcher got right

1. The trust marks [P], [S] and [E] are honest, and every number I re-opened matched: the 7 pyannote figures, all 7 rows of the code-switch table, the GEX45 price, the Qwen licence and context, and the Meet shutdown date.
2. Section 9 lists what was not verified, and line 198 tells you to benchmark 3 recordings before you order hardware. That is the best single line in the report.
3. The 2 non-commercial licence traps (WhisperX's Vietnamese aligner and ChunkFormer) are real and easy to miss.
4. The guards in section 3.4 are sound: owner as a fixed list or null, dates resolved in code, and a person confirming every change.
5. Risk 10 names the true constraint, which is one developer running 3 model stacks and 4 clients. My pipeline below is that risk taken seriously.
6. Chunked upload while recording (line 239) and the watch as "record, store and hand over" (line 272) are the right designs.
7. The 16 to 18 GB estimate for a 27B model at 4-bit was correct to within 1 GB.

---

## My pipeline in 5 lines

1. Two clients only in version 1: the web app (microphone, plus tab audio in Chrome and Edge) and the phone app, both uploading in chunks, with all-party consent on by default.
2. One queue worker that starts a per-second rented 24 GB GPU when a job arrives and stops it after: about 5 to 16 USD a month at 110 meeting-hours, with the GEX45 ordered only past about 240 GPU-hours a month.
3. Speech to text is the winner of a 4-model test on 3 of your own recordings, then pyannote community-1 with the speaker count taken from the attendee list, joined at segment level with no WhisperX.
4. Task extraction by the smallest model that passes 20 hand-labelled tasks (try 12B first), with JSON forced, owner as a fixed list or null, dates resolved in code, and 10 seconds of audio behind every proposed task.
5. A person names the speakers per meeting and confirms every task, with no stored voiceprints, no watch, no bot and no desktop app until a lawyer has answered the consent and cross-border questions.
