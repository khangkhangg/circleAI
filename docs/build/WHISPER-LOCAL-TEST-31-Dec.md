# Local Whisper test (31 Dec 2026)

Result: the small Whisper model runs on this Windows PC and answers the same request shape that CircleAI's speech call sends. Nothing in CircleAI was changed, and the Pi was not touched.

## What was set up

Everything lives in `C:\Users\khang\AppData\Local\Temp\claude\s\183414328916\scratchpad\whisper-local`.

| Item | Value |
| --- | --- |
| Python | 3.12.8 through `py -3.12`. The default Python is 3.15.2, which I did not try. |
| Packages | faster-whisper 1.2.1, ctranslate2 4.9.5, av 16.1.0, psutil |
| Model | `Systran/faster-whisper-small`, CPU, int8 |
| Model size | `model.bin` 483 MB plus 2 MB of tokenizer files, so about 485 MB |
| Download time | 28 s |
| Server | `whisper_server.py`, standard library `http.server`, bound to `127.0.0.1:11434` |

What failed on the way: pip installed `av` 19.1.0, which does not match faster-whisper 1.2.1. Every transcription failed with `open() got an unexpected keyword argument 'metadata_errors'`. Pinning `av<17` (16.1.0) fixed it. A fresh install needs that pin.

The model cache folder is 1.4 GB because Windows stores the files twice and one stray blob copy sits at the top. The real model is about 485 MB.

## What the server does

- `POST /v1/audio/transcriptions` takes multipart fields `file`, `model`, optional `language`. It answers `{"text": "..."}`. It ignores `response_format`, so it always sends plain JSON.
- `GET /v1/models` lists one model, `small`.
- No key is needed. A key sent in `Authorization` is ignored.
- Errors answer `{"error": {"message": ...}}` with HTTP 400 or 404.

This matches `providers.py`. CircleAI sends `model`, `language` (only when not auto) and `file` named `audio.wav`, and reads `segments` or falls back to `text`. For the local tier the config key is empty, so no auth header is sent.

## Numbers

Machine: Intel 13th gen CPU, 20 threads. Beam size 1.

| Clip | Audio | Time | Real-time factor | Server CPU | Server RAM peak |
| --- | --- | --- | --- | --- | --- |
| Bundled sample, first call (cold) | 3.7 s | 8.0 s | 2.2 | 400% (about 4 cores) | 572 MB |
| Bundled sample, warm | 3.7 s | 4.8 s | 1.3 | 400% | 572 MB |
| Bundled sample, warm, via curl | 3.7 s | 2.5 s | 0.7 | not measured | not measured |
| Meeting paragraph, language auto | 70.5 s | 30.5 s | 0.43 | 396% | 591 MB |
| Meeting paragraph, language `en` | 70.5 s | 15.7 s | 0.22 | 396% | 594 MB |

A real-time factor under 1 means faster than the recording. Short clips are slow per second of audio because of fixed startup work. A 60 s clip with the language set finishes in about 15 s.

Setting `language` halves the time because the model skips language detection. CircleAI already sends the language when the person picks one.

## Accuracy

The English meeting clip was made with Windows speech (Microsoft David) from a realistic paragraph about a deadline moving from Friday to next Tuesday.

| Clip | Word error rate |
| --- | --- |
| Meeting, language auto | 0.6% |
| Meeting, language `en` | 0.6% |

The 0.6% is 1 difference in 160 words, which is "finance" written with a capital F. Names (Maria, John, Sarah, Daniel), dates and numbers were all correct by eye.

The bundled sample came out as: "I will send the quote by Friday, then we can book the call." Same with and without `language`.

Not tested: Vietnamese. This PC has only English voices (David and Zira), so I could not make a Vietnamese clip. Real human speech, accents and noise were not tested either, so synthetic speech makes these figures better than real meetings will be.

## CircleAI request shape and failures

I sent the request with curl multipart, using the same fields as `providers.py`:

| Case | Answer |
| --- | --- |
| `model`, `language=en`, `file` named `audio.wav` | 200 `{"text": "I will send the quote by Friday, then we can book the call."}` |
| No file | 400 "Missing the file field." |
| File that is not audio | 400 "The audio cannot be read: InvalidDataError" |
| Empty file | 400 "The file is empty." |
| Unknown route | 404 "Not found" |

None of these crashed the server. CircleAI turns a 400 into "answered HTTP 400" and shows the message, so the owner sees a clear error. I did not run CircleAI's own code against it.

## Start command

```
powershell -File C:\Users\khang\AppData\Local\Temp\claude\s\183414328916\scratchpad\whisper-local\run.ps1
```

It runs the venv Python in isolated mode on `127.0.0.1:11434` and takes about 10 s to load the model. The server is stopped now. The address to enter in CircleAI voice settings is `http://127.0.0.1:11434/v1`.

## What CircleAI still needs for the Pi

The Pi cannot reach `127.0.0.1` on this PC, because there it means the Pi itself. Also `voice.py` only lets the server owner type a new address, and it must be an address the Pi can open.

| Option | How | Risk |
| --- | --- | --- |
| Run it on the Pi | Install faster-whisper and the small model on the Pi and bind to `127.0.0.1`. | Pi CPU is much slower than this PC, so a long meeting may take longer than real time. RAM use is about 600 MB. Needs a 64-bit Pi OS. Safest for privacy because audio never leaves the Pi. |
| Tailnet address | Run the server on this PC bound to its Tailscale address, then enter `http://<tailnet-ip>:11434/v1`. | The server has no password, so every device on the tailnet could use it. The PC must be on whenever someone records. Audio crosses the tailnet. |
| Own server | Rent or use another machine and run the same server. Put it behind a key. | This server has no key check yet, so it needs a reverse proxy or a small code change first. Audio leaves the Pi network. |

For any non-local address, CircleAI will show the privacy line "Audio is sent to ..." which is correct.

Two small gaps remain in CircleAI itself:

1. The `local` provider name and `127.0.0.1` address pass `providers.configure` only for the server owner, so an admin who is not the owner cannot set it.
2. `POST voice/download` still answers 501, so nothing in CircleAI installs the model for you.
