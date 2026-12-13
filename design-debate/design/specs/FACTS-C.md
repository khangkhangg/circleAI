# FACTS-C: new facts for capture and AI screens

Round 2, 2026-12-03. These facts add to `design/FACTS.md`, `specs/FACTS-A.md` and `specs/FACTS-B.md` and contradict nothing in them. All are invented sample data. Each change from round 1 is logged in `design/LOG.md`. D numbers are in `design/RULINGS.md`.

Boards show Thursday 2026-12-03 at 09:00 unless a board names another moment (D1).

## 1. The recording of the Meridian weekly sync

- Maya started it at 10:00 on 2026-12-01 and stopped it at 10:42. Length 42:00.
- The sound came as 2 channels, her microphone and one Chrome tab (`FACTS-A.md` section 3). File size is 20.2 MB, which is 2 channels of 42 minutes at 32 kbit per second.
- "Who is in this meeting?" held Daniel, Priya, Tomás and Lukas, filled from the series (D27). Daniel, Priya and Tomás got the notice at 10:00. Lukas is a guest and got the pasted line in the call chat.
- Processing ended at 10:48. The 7 items then read "Draft, waiting for names" (D15).
- Maya named 4 voices with 4 taps and confirmed at 10:49. The 4 automatic changes were applied at 10:49.
- Full audio is deleted after 30 days, on 2026-12-31. The transcript, the quotes, the 7 task clips and the 3 decision clips stay, because "Delete clips too" is off (D18).

## 2. Quote, speaker and time for every item (D24, D30)

`FACTS.md` holds the times of items 1, 5, 6, 7 and decision 1. This table adds the rest and all the words.

| # | Time | Speaker | Quote |
| --- | --- | --- | --- |
| 2 | 10:08 | Daniel | "I'll send Lukas the revised booking screens on Thursday." |
| 3 | 10:11 | Maya | "I'll write the SMS reminder copy by next Tuesday." |
| 1 | 10:14 | Priya | "I'll fix the timezone bug in the slot picker by Friday." |
| 4 | 10:16 | Tomás | "I'll set up the staging data for the staff test by Wednesday next week." |
| 5 | 10:19 | Maya | "Daniel, can you review the booking form for accessibility by next Thursday?" |
| 7 | 10:27 | Lukas | "Our staff can't test before the twenty-first, so the eighteenth won't work for us." |
| 6 | 10:31 | Maya | "Lukas, can you confirm the list of clinic test users by Monday?" |

| Decision | Time | Speaker | Quote |
| --- | --- | --- | --- |
| 2 SMS reminders go out 24 hours before | 10:10 | Maya | "Reminders go out twenty-four hours before the appointment." |
| 3 Staff test runs on staging | 10:15 | Tomás | "The staff test runs on staging, not production." |
| 1 Insurance card upload moves to phase 2 | 10:35 | Lukas | "Let's move the insurance card upload to phase two." |

The summary on screen has 2 sentences: "Lukas said clinic staff cannot test before 21 Dec, so the AI proposes 22 Dec for Booking flow. The team moved insurance card upload to phase 2 and agreed that the staff test runs on staging."

Two rows show how a date was worked out. Item 7 reads "Lukas named Mon 21 Dec. The AI proposes the next day." Item 5 reads "next Thursday: Thu 10 Dec". Both lines are from `FACTS-A.md`.

## 3. What happened to each item

| Moment | What |
| --- | --- |
| 1 Dec, 10:49 | Items 1 to 4 applied. Items 5, 6, 7 and the scope change of decision 1 become 4 proposals for Maya |
| 1 Dec, 10:49 | Lukas gets 3 items by himself, which are item 7 and decision 1 (he said them) and item 6 (he owns it). Maya shares the other 7 with 1 tap, so he has 10 (D45) |
| 1 Dec, 10:50 | Maya accepts the scope change (D44). 3 proposals stay open |
| 1 Dec, 10:50 | Maya taps "Tell Lukas" on item 6. He gets 1 email with a sign-in link and no meeting content (D17, D48) |
| 3 Dec, 09:00 | The boards. 3 proposals are 2 days old. Item 6 is the first one due, in 4 days |

## 4. Inbox counts per person at 09:00 on 3 Dec

| Person | To decide | Mentions | Applied by AI, seen by this person | Declined |
| --- | --- | --- | --- | --- |
| Maya | 3 (items 5, 6, 7) | 1 | 4 | 0 |
| Daniel | 1 (item 5) | 0 | 1 | 0 |
| Lukas | 1 (item 6) | 0 | 0 | 0 |
| Priya | 0 | 0 | 1 | 0 |
| Tomás | 0 | 0 | 1 | 0 |
| Hana | 0 | 0 | 0 | 0 |

Maya's 1 mention is from Daniel on 2 Dec at 16:20, in a comment on the task "Send revised booking screens to Lukas". It reads "@Maya the screens are ready. Can you look before I send them?"

The sample has 0 declined items. The board `inbox-1440-declined.html` shows what the list would hold if Maya declined item 5.

Item 7 moves 1 milestone by 4 days, and M3 has 8 open tasks (`FACTS-A.md`). The row makes no claim about later milestones (D10).

## 5. Privacy settings sample

- The data map has 9 rows, which are recordings, proof clips, transcripts and notes, speech model, language model, backups, email, unsent audio on a member's device, and export files (D48).
- The first 6 rows say "This server". Email says "[MAIL SERVER]". Unsent audio says "That device, until it uploads". Export files say "The file you download".
- The audio deletion timer is 30 days. The choices are 7, 30, 90 days and Never. "Delete clips too" is off.
- 12 recordings in the workspace are older than 7 days and still hold audio, so a change to 7 days deletes audio from 12 recordings that night.
- The export leaves out 4 private 1:1 notes (D47).
- The latest 6 audit rows at 09:00 on 3 Dec are: processed with local models (1 Dec, 10:48), names confirmed by Maya (10:49), 4 changes applied (10:49), Maya shared 7 items with Lukas Brandt, guest (10:49), Maya accepted a scope change (10:50), Maya told Lukas Brandt, guest, about 1 task by email (10:50).
- Model names are written as [SPEECH MODEL] and [LANGUAGE MODEL] until the speech test in product ruling 7 picks them. The region is [REGION], the mail server is [MAIL SERVER] and the check command is [CHECK COMMAND].

## 6. Phone sample

- On the recording board Maya records a voice memo on 2026-12-03 at elapsed time 01:12. It is not saved yet, so it adds no note and no task to any count. It is private to her until she shares it (D38).
- On the inbox board Maya has the same 3 proposals. Priya has 0 proposals and 1 applied task, item 1, due 2026-12-04.
- The measured speed is 6 minutes for 42 minutes of sound, so a 2-minute memo reads "Ready in about 1 minute".

## 7. Onboarding sample

- Hana's address is `hana@harborfinch.example`. The workspace is "Harbor & Finch" and the first project is "Meridian patient portal".
- Harbor & Finch self-hosts, so Hana used the self-host form on 2026-10-12 (`FACTS-A.md`). The data check then showed "A 1-hour meeting takes about 9 minutes on this server" (`FACTS-A.md` section 3).
- The join card board shows Priya, who joined from Hana's invite. Lukas has no join card, because a guest signs in by a link (D17).
- An invite link made on 3 Dec reads "Expires 10 Dec".
