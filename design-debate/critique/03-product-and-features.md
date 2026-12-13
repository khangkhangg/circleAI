# Critique of research 03: product and features

Critique date is 2026-12-03. I looked up every URL below on that date. "Search result" means I read a search summary and did not open the page. "Fetched" means I opened the page.

Line numbers point at `research/03-product-and-features.md`. Items are grouped by the 7 attack points and the worst ones are marked blocker.

## 1. The "only gap" claim and paying demand

1. Line 13 says "No product I found joins local or self-hosted capture and AI with its own team project model."

   I object because the search skipped the closest rivals. Section 8 item 22 admits AFFiNE and AppFlowy were not checked, and Nextcloud is missing from the report.

   Nextcloud already ships the parts on your own server. Its docs list local Whisper transcription of Talk call recordings, a local LLM app, an agent that acts on Nextcloud apps, and Deck tasks made from chat messages (https://docs.nextcloud.com/server/stable/admin_manual/ai/overview.html and https://docs.nextcloud.com/server/32/user_manual/en/talk/advanced_features.html, search results). I found no ready path from a recording to a Deck card, so the gap exists today. It is a glue gap, and Nextcloud could close it in one release.

   AFFiNE records meetings on macOS and lists action items, but its FAQ says "We don't yet have full support for AI features in the self-hosted version" (https://docs.affine.pro/features/meeting-macos, fetched). Vexa is an Apache 2.0 meeting bot you host yourself, with an MCP server (https://github.com/Vexa-ai/vexa, search result).

   Do this instead. Add Nextcloud, AFFiNE, AppFlowy and Vexa to the table. Reword the claim to "nobody ships the glue as one product yet".

   Severity is major. Verdict is CHANGE.

2. Line 15 says "The evidence for demand is real but thin. It comes mostly from one vendor's own account of 43 design partners in law, health and finance [S44]."

   I object to "real". Nothing in the report shows one customer who paid for a self-hosted notes-plus-projects tool. Design partners are unpaid, the source is the vendor, and section 8 item 15 says its dates are inconsistent. GitHub stars cost nothing.

   The 43 partners are also the wrong people. They are law, health and finance firms, and none of the three personas in section 5.1 is shown to pay.

   Here is the failure scenario for the Agency lead. An 8-person studio in Ho Chi Minh City already runs Lark, whose own page says the starter tier is free for up to 20 users (https://www.larksuite.com/lp/vn/base-unbundle, search result). Lark's AI Meeting Notes page says it assigns action items to people (https://www.larksuite.com/product/ai-meeting-notes, search result). That lead has no reason to rent a server and pay a licence.

   I concede the researcher's caution. "Test demand before you build much" is correct.

   Do this instead. Call demand "unproven". Replace test 2 in section 7, which asks people whether they would pay, with a request for money. Ask for 5 prepaid pilots before week 1.

   Severity is blocker. Verdict is CHANGE.

## 2. Competitor facts and prices marked "snippet only"

3. Line 66 says "Notion's page lists about 20 languages for speaker labels and I did not see Vietnamese named [S23]."

   This is wrong. I fetched the same page today and Vietnamese is in the list of 23 speaker-label languages (https://www.notion.com/help/ai-meeting-notes, fetched). The page also says the phone app records through the phone's microphone.

   Differentiator 4 in line 257 loses its Notion support, because Notion handles Vietnamese speaker labels at $20 per seat.

   Do this instead. Correct the line and remove Notion from the Vietnamese gap argument.

   Severity is major. Verdict is CHANGE.

4. Line 66 says "I found one local product, Asko Meet, aimed at conferences [S69, snippet]."

   I object because one search is too little for a claim the wedge depends on. Section 8 item 21 admits this. I found three more in two searches.

   MISA AMIS OneAI published a meeting notes feature on 2026-07-31. The page says it will "trích xuất các đầu việc quan trọng, gán người phụ trách và thời hạn thực hiện", which means it extracts tasks and sets owner and deadline (https://amis.misa.vn/?p=286601, fetched). One market report names MISA and Base.vn among the top 5 SaaS vendors in Vietnam (https://www.marknteladvisors.com/press-release/vietnam-software-as-a-service-market-share, search result).

   Memobot from VAIS is a Vietnamese meeting recorder with speaker labels, sold at $9.99 a month on the App Store (https://apps.apple.com/app/id1624699117, search result). VnExpress describes Secure Meet AI+, which runs an internal LLM on premise (https://vnexpress.net/secure-meet-ai-4913166.html, search result).

   Do this instead. Add MISA OneAI, Memobot, Secure Meet AI+, Lark and Base.vn to the table. Test MISA and Memobot on one real Vietnamese meeting before claiming a gap.

   Severity is blocker for the Vietnamese gap claim. Verdict is CHANGE.

5. Line 35 says "Early access. Pricing not clear. Extra AI credits $10 per 10,000 [S25b, snippet]."

   The price is clear enough today. ClickUp's pricing page lists "Everything AI" at $28 per user per month with unlimited AI Notetaker (https://clickup.com/lp/pricing, search result). The help center still calls the notetaker early access and says pricing may change (https://help.clickup.com/hc/en-us/articles/31944097870487, search result).

   I concede one point. I also found no proof that ClickUp assigns tasks automatically, so the researcher's doubt in that row is right.

   Do this instead. Put $28 in the row and keep the "automatic or suggested" doubt.

   Severity is minor. Verdict is CHANGE.

6. Line 50 says "Hosted service has shut down. The repo is frozen [S47]."

   The wording is stronger than the source. Huly's README says the hosted service "is shutting down" because hosting is no longer funded, and that self-hosted installs are not affected. A third-party listing gives 2026-07-20 as the export deadline (https://github.com/hcengineering/platform and https://dev.co/crm/open-source/platform, search results). I could not confirm the service is closed.

   The lesson also points the other way. Huly dropped hosting and kept self-hosting, which supports the report's own "no hosting first" advice.

   Do this instead. Write "hosted service was due to close on 2026-07-20, self-hosted continues".

   Severity is minor. Verdict is CHANGE.

7. Lines 38, 43 and 45 are the Height, Limitless and Bee rows.

   These rows rest on snippets and none is a competitor. Two products are dead and Bee is a consumer wearable. They make the table look more complete than the research is.

   Do this instead. Cut the 3 rows and keep one sentence on consolidation in section 2.3. Keep Plaud, because it launched in Vietnam and bears on the watch request.

   Severity is minor. Verdict is CUT.

8. Line 255 says "I could not confirm whether competitors already show clips."

   I checked, and they do. Fireflies has Soundbites that cut an audio or video clip from a transcript section, bookmarks tagged "Action Items" at a timestamp, and copyable links to a transcript moment (https://guide.fireflies.ai/hc/en-us/articles/26963782329745-Learn-about-the-Bookmarks-feature-in-Fireflies and https://guide.fireflies.ai/hc/en-us/articles/19848751712273, search results). A comparison page says Fathom's action items link to the source moment (https://circleback.ai/compare/fathom-vs-fireflies-ai, search result).

   Do this instead. Demote differentiator 2 to "expected". In the MVP, jump to the timestamp in the audio player and skip rendering 10-second clips.

   Severity is major. Verdict is CHANGE.

## 3. Does the MVP fit 8 weeks, and what was cut wrongly

9. Line 202 says "MVP, about 8 weeks for one developer".

   The list under it has 12 bullets and no estimate per bullet. Section 8 item 25 admits the number is a guess. Speaker splitting, the inbox with clips and undo, three templates, a decisions list and an email digest are each a week or more.

   Speed on a plain server is the hidden cost. One guide estimates Whisper large-v3 on an i9 CPU at about 2.5 hours per hour of audio. Another reports about 20 minutes per hour on an M5 Pro (https://dev.to/jovan_chan_9500711396d4e6/self-host-whisper-large-v3-as-a-transcription-server-in-2026-faster-whisper-fastapi-3d9g and https://www.promptquorum.com/power-local-llm/local-whisper-stt-comparison, search results). The figures conflict by about 7 times, so nobody knows yet.

   Here is the failure scenario for the Solo builder. He installs on a 4-core VPS, records a 60-minute meeting at 10:00, and gets tasks after lunch.

   Do this instead. Cut the decisions list, the 1:1 template, the email digest, clip rendering and the undo history list from the 8 weeks. Keep one-click undo per item. Make speaker splitting optional.

   Severity is major. Verdict is CHANGE.

10. Line 229 says "A phone browser that records and uploads covers the same job for now."

    It does not on an iPhone. WebKit bug reports say installed web apps lose the microphone when they go to the background or the screen locks, and Apple forum posts report empty recordings after returning to the app (https://bugs.webkit.org/show_bug.cgi?id=198277 and https://developer.apple.com/forums/thread/797987, search results). The same bug breaks line 233, "PWA first, native later, with offline recording".

    Here is the failure scenario for the Agency lead. He puts the phone on the table in a 60-minute client meeting. The screen locks, or a call comes in, and the recording stops with no warning.

    The owner asked for mobile recording by name, so this path must work.

    Do this instead. Give the MVP an upload inbox that accepts a file shared from the phone's own recorder app. Keep in-browser recording for desktop. Build a thin native recorder as the first step after the MVP, and drop the PWA step.

    Severity is blocker. Verdict is CHANGE.

11. Line 229 says "Does the watch app belong in the MVP? No." and line 245 puts "Watch app" under "Later".

    I concede the first half. A native watch app does not fit 8 weeks. Apple developers report trouble finishing uploads after long watch recordings, and Apple staff warn that the extended runtime API risks App Review rejection for this use (https://developer.apple.com/forums/thread/819449, search result).

    I object to "Later" and to the reason. The owner asked for watch recording by name. "Granola already gives it away" means the watch app is expected, which argues for building it sooner.

    A cheap path exists. Wear OS already has recorder apps such as Easy Voice Recorder (https://www.apkmirror.com/apk/digipom/easy-voice-recorder-wear-os/, search result), and Google's docs name "longer voice recording, such as a meeting" as a proper watch use (https://developer.android.com/training/wearables/ongoing-activity, search result). The upload inbox from item 10 takes those files with no watch code.

    Do this instead. Support watch recordings through the upload inbox in the MVP. Move the native watch app to version 2, beside the phone app.

    Severity is major. Verdict is CHANGE.

12. Line 224 cuts "Automatic priority or deadline changes of any kind."

    The owner asked for AI that updates deadlines alone. This line removes the requested feature and the report never says so.

    Do this instead. Allow a narrow automatic class in the MVP, as set out in item 13.

    Severity is blocker. Verdict is CHANGE.

13. Line 215 says "Docker Compose install" and line 213 says "One daily digest email."

    Email on a self-hosted install needs an SMTP account that the buyer must set up. That is a support cost for one feature.

    Do this instead. Replace the email with a "My day" page in the app and move email to version 2.

    Severity is minor. Verdict is CUT from the MVP.

## 4. The approval inbox

14. Lines 153 to 164 put 8 kinds of change behind approval, starting with "Create a task."

    I concede the evidence for caution. Wrong owners and false items are real, and Asana, Microsoft and Motion chose drafts.

    I object to approving everything, for two reasons. First, the researcher's own figure is 15 proposed items per meeting. With speaker naming on top, one meeting creates about 20 clicks, so the product becomes a queue and the "AI in the middle" promise is gone.

    Second, review queues fail under load. A randomized experiment with 2,784 people found that forcing corrections lowered engagement and raised acceptance of wrong AI suggestions (https://arxiv.org/abs/2509.08514, search result). A report on Hugging Face and Data & Society researchers says repeated permission requests turn review into habit, and advises deciding in advance which actions need no sign-off (https://www.bankinfosecurity.com/ai-agents-make-human-oversight-less-reliable-a-32768, search result).

    Here is the right line. The AI acts alone when the change is reversible in one click and touches only the item of the person who said it. The AI proposes when the change lands on another person, on a project deadline, on someone outside, or cannot be undone.

    That makes these automatic, each with a badge, the quote and undo.

    - New tasks for a commitment the named speaker made about their own work.
    - Due date moves that the task owner stated in the meeting.
    - "Done" marks that the task owner stated.

    These stay as proposals: assigning work to another person, project deadlines, priority changes, merges and any message to another member.

    Severity is major. Verdict is CHANGE.

15. Line 209 says "A manual step where a person names each speaker once per recording."

    Here is the failure scenario for the Agency lead. A daily standup with 5 people means 25 naming clicks a week before any task appears. Automatic rules in item 14 also depend on knowing the speaker.

    I concede that stored voiceprints carry legal risk, as the Otter and Fireflies suits show.

    Do this instead. Keep speaker names across a meeting series, and offer opt-in voice enrolment per member, stored only on the customer's server.

    Severity is major. Verdict is CHANGE.

16. Line 176 says the AI must never "Send data off the server", and line 207 says "an LLM behind any OpenAI-compatible endpoint, with Ollama as the default."

    These two lines contradict each other. An admin who points the endpoint at a cloud API sends every transcript off the server.

    Do this instead. Keep the endpoint option, because small servers need it. Put it behind an admin switch and show "transcripts leave this server" on every note.

    Severity is major. Verdict is CHANGE.

## 5. Personas and the Vietnamese-first question

17. Line 118 gives the Agency lead the job "After each client call, put the agreed tasks and dates into the project".

    The MVP cannot do this job. Client calls happen on Meet or Zoom, and line 204 offers only in-browser microphone recording. With headphones on, the recording holds one side of the call. Notion's page admits the same limit for its phone app (https://www.notion.com/help/ai-meeting-notes, fetched). The client-call template is also pushed to version 2 in line 236.

    Do this instead. Record browser tab audio on desktop in the MVP, and accept the Meet or Zoom recording file as an upload. Move the client-call template into the MVP and move the 1:1 template out.

    Severity is blocker. Verdict is CHANGE.

18. Line 119 names the "Practice partner" at a small law, accounting or advisory firm.

    The report argues against this persona itself. Line 106 says most small teams have nobody to run a server. Line 104 says Vietnam's law exempts micro and small firms. Law firm and Chambers summaries confirm a 5-year grace period for small enterprises and start-ups (https://www.tilleke.com/insights/vietnam-issues-personal-data-protection-law/ and https://chambers.com/articles/new-legal-framework-on-personal-data-protection-in-vietnam, search results). The lawyer evidence in line 94 is from the United States.

    Do this instead. Cut this persona from the MVP. Bring it back only if one Vietnamese firm prepays.

    Severity is major. Verdict is CUT.

19. Line 110 says to lead with "your client calls never leave your server".

    Is Vietnamese-first the better wedge? I say no, and privacy-first is not proven either.

    Vietnamese-first is weaker than the report suggests. Notion lists Vietnamese (item 3), MISA sells a Vietnamese notes-to-tasks feature (item 4), and Memobot costs $9.99. Quality is the open point. Lark's page says its AI summaries work best in English, Chinese and Japanese, and other languages get an English summary (https://www.larksuite.com/product/ai-meeting-notes, search result). The report's own figure for PhoWhisper is 4.67 to 26.68 word error rate, with no test on mixed speech.

    Privacy-first has no Vietnamese buyer behind it, because the legal push is absent for small firms.

    The defensible wedge is the overlap, which is mixed Vietnamese and English meetings for teams with foreign clients. It is narrow and untested.

    Do this instead. Run 2 landing pages, one per message, with the same deposit button, before choosing.

    Severity is major. Verdict is CHANGE.

## 6. The 5 differentiators: can ClickUp or Notion copy them in a week?

20. Line 260 says "Number 1 is a hard difference. Numbers 2, 3 and 5 are differences of care that a large competitor could copy."

    I concede number 1 against the cloud suites. ClickUp and Notion will not ship self-hosting. It is not unique, though, because Meetily, Nextcloud and Vexa share it.

    Number 2 already exists in Fireflies (item 8). Number 3 is a view over data Notion and ClickUp already hold, so they can copy it fast. Number 4 is missing from the researcher's sentence, and Notion already lists Vietnamese. Number 5 is a checkbox, a log and a timer, which is a week of work for a large team.

    So the list holds 1 hard difference, shared with other open-source tools, and 4 copyable ones.

    Do this instead. State one difference, which is the combination. Self-hosted, with a team project model, tuned for mixed Vietnamese and English. Present the rest as quality, and stop calling them differentiators.

    Severity is major. Verdict is CHANGE.

## 7. Business model

21. Line 270 recommends "the second option, priced per server in size bands and billed yearly, plus a paid setup service for Vietnamese firms."

    The line has no price and no sign that a Vietnamese team would pay it. The anchors are low. Lark is free up to 20 users, Plane Pro is $6 and Meetily Pro is $10 per user.

    The setup service is consulting. One developer who installs servers for law firms stops building the product, and each install becomes a support promise.

    The report also never picks a licence, although an open core needs that choice before the first commit.

    Do this instead. Release the single-user version as open source to reach people who self-host. Sell one flat team licence per server, and test a price with 5 prepaid pilots. Ship a one-command install and sell no setup service. The flat price is my proposal and I have no data for the amount.

    Severity is major. Verdict is CHANGE.

22. Line 279 says "Run a test on 10 real Vietnamese meetings before week 1 of the build."

    This is the best line in the report. Add two measures to the same test, which are minutes of processing per hour of audio on the target server, and accuracy on mixed Vietnamese and English speech.

    Severity is minor. Verdict is KEEP.

## What the researcher got right

- "Meeting to assigned task" is no longer a gap, and the approval pattern is now expected. Both are well sourced.
- Section 8 is honest. It lists 27 weak points, and that list made this critique possible.
- Clinicians are left out for a sound safety reason.
- The block editor, databases, bots, calendar sync and integrations are correctly cut from the MVP.
- Hosting comes after paying self-host customers, and Huly's story supports that.
- Every AI change links back to the quote and timestamp. That link is the right core, even though rivals have parts of it.
- The "never alone" list in section 5.3 is right, apart from the contradiction in item 16.
- Testing transcripts and demand before building is the right order.

## My 6-line MVP

1. One Docker Compose web app with workspace, projects, a task list and Markdown notes, in English and Vietnamese.
2. Three ways to capture: desktop browser recording with tab audio for calls, an upload inbox for files from phone and watch recorder apps, and plain file upload.
3. Local Whisper plus an LLM on Ollama, with an admin switch for a remote endpoint and a visible warning. Speaker splitting is optional and names carry across a meeting series.
4. Two templates, which are client call or meeting, and voice memo.
5. The AI applies a speaker's own new tasks, date moves and "done" marks alone, with a badge, the quote, a jump to the timestamp and one-click undo. It proposes everything that lands on another person or a project deadline.
6. A consent checkbox, a recording indicator and timed audio deletion. A thin native phone and watch recorder is the first work after the MVP.

## What I could not check

- I did not open Reddit, so user complaints there are still unknown.
- MISA OneAI's price, platforms and Vietnamese accuracy. Its page gives none of them.
- Whether Lark Minutes transcribes Vietnamese. The search did not confirm it.
- Whether AppFlowy's meeting notes run on local models. Only a third-party listing says so.
- Whether Nextcloud has a ready path from a call recording to Deck tasks.
- Processing speed on a CPU. The two figures I found conflict by about 7 times.
- Whether the WebKit microphone bug is fixed in the newest iOS. The reports do not say.
- Whether desktop tab-audio capture works in every browser. I rely on what I know and did not test it today.
- How a Wear OS recording reaches the phone. I found no document.
- Whether Huly's hosted service has closed.
- Any number for what Vietnamese teams pay for tools. I found market size and no price data.
- Most of my evidence is search summaries. I fetched 4 pages, which are Notion, AFFiNE and two MISA articles.
- I did not read research files 01 and 02, so my engineering estimates do not use them.
