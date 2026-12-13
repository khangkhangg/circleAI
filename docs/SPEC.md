# CircleAI product spec

CircleAI is a work and product management tool. It turns meetings into tasks and decisions, and each of those links back to the words that caused it. This file is what you build from, and the linked files give screen detail.

## 0. How to read this

### Sources

Paths are under `design-debate/`.

| Source | Use |
| --- | --- |
| `design/RULINGS.md` (D1 to D255) | Binding. Later rulings win. |
| `PROPOSAL.md` (rulings 1 to 24, "PR" below) | Product decisions and version lists |
| `design/RULES.md` (rules 1 to 34) | The owner's rules |
| `design/specs/*.md` | Screen detail. Parts are replaced by later rulings. |
| `design/specs/_cross-*.md` | Shared tables for roles, states and models |
| `design/DESIGN-SYSTEM.md`, `design/COMPONENTS.md` | Tokens and parts |
| `design/PERSONAS.md`, `specs/Personas.md`, `specs/Journeys.md` | Users and journeys |
| `design/FACTS.md`, `specs/FACTS-*.md` | Sample data only, never product defaults |
| `project/*.dc.html` | Boards (drawn screens) |

Board names below are file prefixes in `project/`. Specs often use other names, such as `workboard-1440` for `Work-board-1440`, so trust the file names. User flows are the `Flow-*` boards and personas are the `People-*` boards.

### Version marks

| Mark | Meaning |
| --- | --- |
| [V1] | `PROPOSAL.md` or a ruling puts it in version 1 |
| [V2] | Listed under version 2 in `PROPOSAL.md` |
| [Later] | Listed under "Later" in `PROPOSAL.md` |
| [OPEN] | Not decided. Get the owner's answer before you build it. |

A mark on a heading covers each item under it that has no mark of its own. Section 8 lists all open questions.

Some [V1] marks are inferred, so confirm them with the owner. For 5.11 to 5.13, rulings limit single parts "in version 1" (D156, D212, D215), which is read as the area being in version 1. For 5.2 and scope in 5.6, no ruling names a version, and they are read as version 1 because the design builds on them.

## 1. Product, users and platforms

- Teams with sensitive data (law, health, finance, agencies under NDA) buy first, and any team can use it. [V1]
- Anyone can sign up to the hosted version, or host the open-source code (PR 22, which replaces the order in PR 15). [V1]
- A private single-customer instance that the owner runs (PR 15 "mode B") has no version. [OPEN]
- Desktop and iPad are the 2 full layouts. Phones are for capture and quick review. [V1]
- Version 1 is a web app. A thin native phone recorder is [V2], and Apple Watch and Wear OS apps are [Later].
- Projects, tasks and docs work in English and Vietnamese. [V1]
- The main language to tune for, the price, and plan names are not set. [OPEN]
- Every flow works with the AI off (rule 29, D76). [V1]

## 2. Architecture and boundaries

```text
browser or upload -> queue worker: speech to text -> speaker split -> language model
                  -> code checks quotes and dates -> CircleAI service -> base app API
```

- The base app stores accounts, workspaces, projects, tasks, docs, comments and notifications, with live editing. [V1]
- The CircleAI service is separate and writes to the base app through its API or MCP (PR 4). [V1]
- Orbit is the first base to trial and Paca is second. The specs assume Orbit, but no ruling records a trial result. [OPEN]
- Run the base unmodified and fork late. New screens in its client, the nested timeline and the tree counts are fork work (PR 5, D122). [V1]

### AI boundaries [V1]

1. The AI acts alone only on a change that 1 click undoes and that touches only the speaker's own item. This covers new tasks, date moves and "done" marks.
2. Changes that land on other people, or move a project or milestone date, are proposals with the reason first.
3. Each AI task, decision and deadline change shows its quote, speaker and time, plus a 10-second clip.
4. Code, not the model, rejects a task whose quote is not in the transcript, resolves dates, and fills counts (PR 9, D162).
5. Models get only the passages that the reader may open at that moment (D147).
6. Answers carry passage numbers from the model, and the service supplies the quote text (D162). The chip reads "Source", never "Checked".
7. No model reads value, cost, ROI or money key results (`_cross-F.md`, D190).
8. No model call covers 2 projects (D77).
9. The AI never decides a debate, changes a rank, links a project to an objective or types a key result value.
10. The AI proposes features and never creates one alone (D80).

"AI off" in a project stops the language model and embeddings. Local speech to text still runs, and a remote speech model stops too (D124, D153).

The model endpoint is an admin setting. It defaults to local, and a remote address shows a warning (PR 15). [V1]

- The speech model is picked by testing 4 models on 3 real recordings, and the language model is the smallest that passes 20 hand-labelled tasks (PR 7). [V1]
- Model names, the embedding model and hardware are not chosen. Start without an owned GPU server (PR 6). [OPEN]
- No stored voiceprints (PR 8). [V1] Opt-in voice enrolment is [Later].
- How to defend against instructions hidden in transcripts, docs or uploads is not written anywhere. [OPEN]

The AI bounds on outside models are in section 5.14.

## 3. Roles and shared rules

### Roles [V1]

Owner, admin, member and guest are account roles. "Lead" is set per project. The full table is in `specs/_cross-A.md` section 4, with these later changes applied.

| Action | Owner or admin | Lead | Member | Guest |
| --- | --- | --- | --- | --- |
| Invite people, appoint a lead | Yes | No | No | No |
| Make a project (D127) | Yes | Yes | Yes | No |
| Record or upload | Yes | Yes | Yes | No |
| Accept a task for another person (D3) | No | Yes | No | No |
| Accept a milestone or project date | No | Yes | No | No |
| Decide a feature proposal (D141) | Admin | Yes | No | No |
| Delete a recording (D67) | Yes | Yes | If they recorded it | No |
| Change data settings, read audit log, export | Yes | No | No | No |

- People accept tasks proposed for themselves, guests included.
- A lead who accepts for someone else causes a notice to that person, who can undo it.
- Money is visible to owners and admins, and to a lead for their own project (D173). Members and guests never get it.

### Guests [V1]

Guests are client contacts in 1 project. They sign in by an emailed link (D17).

- Their pages are Home, Tasks, Inbox, My tasks, Search and the data page. They get no Record, Settings, Notes, Activity, Memory, Ask, Roadmap, Context, Objectives or Projects page.
- They get items they said or own, and items a member shares. Sharing is by "Share with guest" or by 1 tap at "Confirm names" (D45).
- They never get transcripts, full audio or note pages (D11, D49). They get the quote and clip for permitted items only.
- They get no feature names unless a milestone or feature is shared (D91). Shared docs are text only, with no chips, comments or cursors (D104, D222).
- On a task they own they get the description, the status, and comments made after sharing (D91, D143).
- Their task views are a list only, with no board or timeline (D112).

### Private notes [V1]

- A 1:1 is for its 2 people. Others get "From a private 1:1" with no title, quote, date, time or count (D12, D233).
- A voice memo is for its author until shared (D38).
- Private notes are stored in the CircleAI service only, so base app admin settings cannot open them (`NotesList.md`).
- Exports leave out 1:1 transcripts and say how many (D47).
- The person who runs the server can read its disk and backups, and the product says so.

### States of AI items [V1]

| State | Meaning | Who acts |
| --- | --- | --- |
| Draft, waiting for names | Voices are not confirmed, so it is in no count | Speakers, recorder or lead |
| Applied by AI | Speaker's own item, already changed | Owner or lead can "Undo" until a person edits or finishes it (D18) |
| Proposed | Waits for a person | The person it lands on, or the lead |
| Accepted | A person said yes | That person or the task owner can "Undo" |
| Declined | A person said no | "Restore" for 30 days |
| Undone | A change was reversed | "Restore" by the same person |

States show an icon and a word, never colour alone (rule 17).

### Notices [V1]

- Members in a meeting get an in-app "is recording" notice, and there is a line to paste into the call chat (D13). There is no meeting bot.
- The Inbox holds decisions and mentions only (D94). "Told" means a mention (D98).
- Emails carry no meeting content (D48), and waiting proposals get no second email (D64).
- Guests get an email only after a member presses "Share" or "Tell".
- `_cross-A.md` section 7 lists events, including 1 reminder to the lead when names wait 24 hours.

### Layout and design [V1]

- Follow `DESIGN-SYSTEM.md` and `COMPONENTS.md`. They set light theme only, Inter, inline SVG icons and no emoji.
- Touch targets are at least 44px, with no hover-only control. Phone actions sit in thumb reach (rule 34).
- Records are rows and a click opens a side panel. Board views use cards (D95).
- Portrait below 900px gives the panel full width (D251).
- Loading, error, no-access and empty screens use the shared wording of D232.
- Text fields keep the strong edge, and labelled buttons may use `#E4E4DF` (D254).

## 4. Data model

The split follows D39. API calls are listed in the "Backend" section of each spec.

| Store | Object | Main fields and links | Version |
| --- | --- | --- | --- |
| Base | Account, workspace, membership | role, invitations, sessions | [V1] |
| Base | Project | members, access, lead | [V1] |
| Base | Milestone | name, date | [V1] |
| Base | Feature | a parent task with a type mark, plus its doc | [V1] |
| Base | Task | status, owner, start (optional), due, priority (optional), milestone, feature, body | [V1] |
| Base | Sub-task | sub-issue of a task, never counted (D102) | [V1] |
| Base | Doc, comment, activity, saved view, notification | replies and files on comments | [V1] |
| Service | Recording | 10-second pieces, consent, people, series, processing state | [V1] |
| Service | Transcript line, voice, proof clip | speaker, time, confirmed name | [V1] |
| Service | Note | type, readers, linked to 1 recording | [V1] |
| Service | Proposal | kind, target, quote, state, decider, told | [V1] |
| Service | Share list | what each guest may open | [V1] |
| Service | Decision | text, who, when, why, "Replaces", follow-ups | [OPEN] |
| Service | Scope line | in or out, changes with quote | [V1] |
| Service | Template and preset | kind, scope, content, maker | [V1] |
| Service | Project data rules | see 5.2 | [V1] |
| Service | Memory passage | source, version, text, speaker, time, word index, embedding | [V1] |
| Service | Question and answer | asker, source IDs, passages read, never quote copies | [V1] |
| Service | Question tags, category, people, state | see 5.12 | [OPEN] |
| Service | Objective, key result, check-in, "Serves" link, rank, value, cost | see 5.13 | [V1] |
| Service | Task link | blocks and blocked by | [OPEN] |
| Service | Context entry | section, text, author, history, uses | [OPEN] |
| Service | AI connection | access, projects, where the model runs, key, last use | [OPEN] |
| Service | Audit row | who, what, when, never editable | [V1] |

The reader filter is one server-side rule that applies guest, 1:1, voice memo and hidden-objective limits to every read, count and search. [V1]

## 5. Feature areas

### 5.1 Setup, sign-in and privacy settings [V1]

Get a team running and prove where its data goes. The owner or admin sets up, and members and guests can read the data page.

Behaviour

- Self-hosted setup uses a one-time code and a password of at least 12 characters. Hosted sign-up and sign-in use an emailed link with no password (D62).
- A data check runs a bundled 30-second sample through both models. Recording stays off until both are ready.
- Invites take up to 20 addresses and give the Member role. Without a mail server, a link works for the listed addresses only and expires.
- The data page lists every place data goes, built from live settings. It also has model addresses, audio deletion (7, 30, 90 days or never), the audit log and "Export all data".
- Audio deletion keeps transcripts, quotes and proof clips unless "Delete clips too" is ticked (D18).
- Changes that send data out or destroy it ask first.
- The privacy line shows to every role. It states local, hosted or remote, and "Outside AI on for N projects" (D41, D240).

States include model missing, slow server, no mail server and exporting. The hosted region and the check command are placeholders. [OPEN]

Detail is in `specs/Onboarding.md` and `specs/PrivacySettings.md`. Boards are `Setup-*`, `Flow-01` to `Flow-03`.

### 5.2 Projects, creation and templates [V1]

Start a project or item fast, with the data rules set before anyone can open it.

| Data rule | Values |
| --- | --- |
| Who can open it | Everyone in the workspace, or invited people |
| Guests | Allowed or not |
| AI | As the workspace, or off |
| Audio | Deletion time |
| Outside AI (D239, D241) [OPEN] | Not allowed (default) or allowed, changed by the lead |

- Members may make projects, and admins get a list of all projects with their leads (D127).
- There are 6 presets plus "Blank". Starter tasks have no owner or date (D126, D133).
- Matches from the name or the last template are offered and never applied by themselves (D128).
- Templates cover project, feature, task, doc, meeting note and objective. Scopes are "Only me", project or workspace.
- Items from a 1:1 or private memo save as "Only me". Saving flags member, guest, client and project names (D134).
- Makers and leads edit project templates, admins edit workspace ones, and only leads or admins write note outlines (D135).
- The level under a milestone is named "Feature", "Deliverable" or "Workstream" per project (D92, D137).
- Version 1 reads date words in English only.

States include create error, no access, AI off and remote model. Detail is in `specs/Create.md` and `specs/Templates.md` (role table in "Who may do what"). Boards are `Create-*` and `Templates-*`.

### 5.3 Record and upload [V1]

Capture a meeting with everyone's knowledge. Owners, admins, leads and members record.

- The panel asks for title, project, type ("Meeting", "1:1", "Voice memo"), people, a second person for a 1:1, and consent (D12, D27, D47).
- Microphone works in browsers. Tab audio works in Chrome and Edge only, with a silent-tab warning after 5 seconds (D14, D43).
- A 56px bar shows on every page. Sound uploads in 10-second pieces, survives dropped connections, and offers recovery after a crash.
- "Resume" is offered for 10 seconds after "Stop and save", then processing starts.
- Uploads accept phone or watch recordings, including mp4, mov and webm.
- Phones have Inbox, Record and My tasks, with no default note type (D22, D46). iPhone browsers may stop recording when the screen locks.

States are recording, paused, saving on device, uploading, processing, failed and microphone error. The upload size limit is not set [OPEN].

Detail is in `specs/Record.md` and `specs/PhoneCapture.md`. Boards are `Record-*`, `Flow-04`, `Flow-04b`, `Flow-05`.

### 5.4 Meeting notes and notes list [V1]

Check that what the AI took from a meeting is right. Readers depend on the note type.

- Items show at once as drafts. Each voice takes 1 tap to name, and "This is me" applies that speaker's own items (D15, D23).
- The recorder or lead confirms names. Names carry across a series as a list, not as voices (D2).
- A transcript line can move to another speaker, which moves its task. Names with no account make proposals for the lead (D51).
- Two voices in a "Meeting" ask whether it is a 1:1 and hold the drafts (D28).
- The note has speakers, waiting proposals, applied items, decisions, a summary and the transcript.
- Deleting a recording removes audio, clips, transcript and memory passages. Tasks stay without quotes, and stored quotes read "Source deleted" (D152).

States are processing, waiting for names, drafts, AI applied, audio deleted and dropped items with no matching quote. Interview and standup templates are [V2], which conflicts with the designed "Interview" outlines (section 7).

Detail is in `specs/MeetingNote.md` and `specs/NotesList.md`. Boards are `Note-*`, `Notes-list-*`, `Flow-06`, `Flow-13`.

### 5.5 Inbox and undo [V1]

Decide what the AI proposes. Each person gets their own decisions.

- Tabs are "To decide", "Mentions" and "Applied by AI", plus a "Declined" list (D16, D50).
- Accept, edit and decline sit in the side panel, with the proof at the top (D69, D70). Phones show buttons on rows.
- There is no "Accept all", except for the first scope set of a project (D25) and tasks broken into an empty feature (D90).
- A likely duplicate offers "Update that task".
- Buttons name the thing, such as "Accept task" (D202).

Stale proposals show their age. Detail is in `specs/Inbox.md`. Boards are `Inbox-*`, `Flow-07`, `Flow-08`.

### 5.6 Project home, scope and milestones [V1]

Answer "where are we" in the first screenful. Members and guests read. The lead, owner and admin edit milestones and scope.

- Order is status, "Needs a decision", milestones, slipping work, scope, "Since the last meeting", then "Objectives and value" (D110, D192).
- Projects are "At risk" when a task anywhere is overdue, the current milestone has a blocked task, or a date change is proposed. Otherwise they are "On track" (D33, D89). Nobody sets this by hand.
- Accepting a date change leaves a receipt with the old date, who was told, what did not change and "Undo" (D83).
- Scope is 1 list in "In scope" and "Out of scope" groups, with per-line progress and change history (D246, D247).
- Scope lines cannot be removed. Moving a line needs a note and records a decision. The AI only proposes.
- "Objectives and value" is a short summary with "Details", and uses "Return", not "ROI" (D248).
- Guests get no slipping list, value section or receipt.

The first AI scope proposal follows the first meeting (D19). Detail is in `ProjectHome.md`, `ProjectHome-D.md`, `ProjectHome-F.md` and `ScopeSection.md`. Boards are `Home-*`, `Scope-*`, `Flow-09`, `Flow-12`.

### 5.7 Work, features and tasks [V1]

Track progress from project to milestone, feature, task and sub-task.

- Features hold tasks and 1 doc. Tasks may stand alone and may hold a doc (D71, D82).
- Statuses are "To do", "In progress", "Blocked" (with a typed reason) and "Done".
- Progress is done tasks over all tasks. Sub-tasks never roll up, and tasks do not finish by themselves.
- Feature state is computed as "Not started", "In progress", "Done" or "At risk". Features have no status or due date field.
- "Work" has list, board and timeline views that follow Orbit (D75). "My tasks" collects a person's work across projects.
- List and timeline follow `WorkViews.md` with D220, D221, D249 to D253 and D255. A blocked card shows what it waits for.
- Drag works with a mouse only, and every drag has a button path (D118). Single-letter keys can be turned off (D120).
- Labels are left out. Priority is optional (D119).
- Saved views can be changed by their maker, and shared ones by the lead or admin too.
- Docs link both ways to tasks and decisions. An edited line shows "Edited since" with the old and new text.
- "Delete feature" keeps its tasks by default, and the doc goes to Trash for 30 days (D105).

States include loading, empty, filtered empty, error, no access, AI proposed and AI off. Task and feature detail is in `_cross-D.md`, `Work.md`, `FeaturePage.md`, `TaskPage.md`, `MyTasks.md`. `Tasks.md` is mostly replaced. Boards are `Work-*`, `Feature-*`, `TaskPage-*`, `Flow-10`. `Tasks-*` boards are older, and retiring them waits for the owner [OPEN].

### 5.8 Task links and roadmap [OPEN]

Show what blocks what. No ruling gives this a version.

- Tasks link as "Blocked by" or "Blocks" within one project (D236). Loops are refused.
- Links never change a status or count. A blocker due after the blocked task is flagged.
- Hidden linked tasks read "A task you cannot see". Guests see no links.
- The AI may propose a link with its quote and never adds one alone.
- "Roadmap" is a read-only project page of milestones, features and tasks, with a "Blocking" list and week, month and quarter zoom (D244, D253).
- Who may add or remove a link is not stated.

This replaces the "relations are left out" line in `TaskPage.md`. There is no spec file, so use D236, D244, D250. Boards are `Roadmap-*`, `TaskPage-links-*`, `Work-*-links-*`.

### 5.9 Decisions [OPEN]

Record what was decided, why, by whom and what followed. `PROPOSAL.md` puts "a decisions list per project" in version 2, and D237 designs full pages with no version.

- There is a page per project and one across projects, newest first, filtered by project, person and state.
- Rows show the decision, who, when, the meeting, and the quote or typed reason, then "What followed".
- State is "Done", "In progress N of M" or "Not started". Later decisions replace earlier ones, which are never edited away.
- Guests keep only the decisions on their home page. 1:1 decisions show to its 2 people.
- "Add decision" works by hand, also with the AI off. Who may press it is not stated.

Meeting decisions and quotes on notes and home are [V1]. There is no spec file, so use D237. Boards are `Decisions-*`.

### 5.10 Project context [OPEN]

Keep the rules that people and the AI read before they act (D238).

- Sections are Brief, Rules, Guardrails, Policies, Glossary and a link to Memory, with data rules at the top.
- Entries show the author, date and "Used by N decisions", and keep version history.
- The AI proposes changes with a quote, and the lead accepts, edits or declines.
- AI answers, proposals and changes name the entries they used under "Based on".
- A clash shows "Conflicts with" plus "Keep anyway" with a reason. The AI never applies a change that breaks a guardrail.
- Guests have no page. Who has "edit right" and how a clash is detected are not decided.

There is no spec file, so use D238, D241. Boards are `Context-*`.

### 5.11 Memory and search

Search and project memory let a team find and trust what the product knows.

Search and palette [V1]

- The palette searches tasks, docs, notes and transcript lines through the reader filter. It returns no transcript lines to guests (D149).
- Enter opens the best match. The ask row is last unless the text ends in "?" (D164).

Memory [V1]

- Each project has its own index of notes, transcripts, tasks, features, docs, decisions, proposals and dates (D77, D154).
- Permissions are checked against the live source at question time (D147).
- The page counts only what the reader may open, names what is left out, and states when versions were last compared (D146, D148).
- With the AI off, search is by words only.
- Treat the index as sensitive as the text, because embeddings can be turned back into text (D155).
- Reach it from the project "More" menu or the palette (D206). "Keep out of memory" is cut (D156).

States are up to date, behind, rebuilding, waiting for names, empty and no access. Detail is in `ProjectMemory.md` and `_cross-E3.md`. Boards are `Memory-*`.

### 5.12 Ask (assistant)

Answer from project memory with sources. Owners, admins, leads and members use it. Guests have no "Ask" (D156).

Questions and answers [V1]

- Ask answers questions, researches, debates a decision, suggests work and drafts from templates (D78).
- Answers belong to the asker, and nobody else can open them in the product.
- Saving, inserting or sending an answer checks every passage read against the new readers, and rewrites it if needed (D159, D167).
- Suggestions are always proposals. Drafts enter a doc only on "Keep" (D169).
- With no evidence it says so. When half or more of the sentences fail the source check, it shows sources only (D165).
- Questions go ahead of note processing in the model queue, and sources show while the answer is written (D161).
- The audit log counts questions by kind and stores no question text (D171).
- With the AI off, stored answers open and no new ones are asked (D205).

Organised questions [OPEN]

- Questions have tags, 1 category, linked tasks and a state of "Open", "Answered", "Needs confirming" or "Decided" (D245).
- Selected questions become a meeting agenda. "Confirmed" or "Changed" records a decision.
- People can be tagged as "Subject expert" or "Decision maker". Only the decision maker or lead sets "Decided".
- Tagged guests get that question and answer, never its private sources.

This part clashes with private answers, guest access and AI off (section 7). Settle those before building. Detail is in `Assistant.md` and `_cross-E3.md`. Boards are `Ask-*`.

### 5.13 Projects page, objectives and insights [V1]

Link projects to goals and value, per quarter and year. The page called "Projects" is the portfolio.

- Owners and admins make, edit and close objectives and key results. Key result owners type values.
- Leads, owners and admins link their project to an objective ("Serves"), and many links are allowed (D180).
- Key results are typed, counted from tasks or milestones, or summed from quarters. States are "Not started", "No value yet", "On track", "At risk", "Reached", "Achieved" and "Missed".
- "At risk" means a typed value is under target times the share of the period gone, after day 14 (D176, D194).
- Periods close by hand and can reopen for 14 days.
- Owners and admins type value and cost and set rank. ROI is (value - cost) / cost.
- Hidden objectives leak into no count, search, mention or comment (D174). Readers of a project that serves only hidden ones get "Not shown to you" (D210).
- Insights lists problems, improvements and due soon, computed by rules with no model. AI lines come from 1 project's memory.
- The timeline is read only (D213). Guests have none of these pages.

Value changes are audit rows and stay out of activity feeds. Detail is in `_cross-F.md`, `Portfolio.md`, `Objectives.md`, `Insights.md`. Boards are `Portfolio-*`, `Objectives-*`, `Insights-*`.

### 5.14 Connect AI (MCP for a person's own model) [OPEN]

Let people use their own model with their CircleAI data (D239). No ruling gives this a version.

Behaviour

- Each person makes connections under Settings, as "Read only" (default) or "Read and propose", for chosen projects.
- The server address is `/mcp`. The key is shown once and sent as `Authorization: Bearer`.
- Connections list last use and what was read and proposed. The person or an admin can revoke, and an admin can turn all off.

Boundaries

- A connection reads no more than its owner, and never any private 1:1, even the owner's own (D243).
- It never reads a project with AI off (D243).
- It reads a project with "Outside AI" not allowed only if the user declares that the model runs on their own machines. The product cannot check that claim.
- It cannot apply, delete, or change people, money or settings. Proposals wait for a person, marked "Via" the connection.

States are none yet, key just made, revoked, switched off and blocked project. The tool list, rate limits, key expiry and key storage are not decided. Money reading is a conflict (section 7).

There is no spec file, so use D239 to D243. Boards are `Connect-*`.

### 5.15 Shell, activity and collaboration [V1]

- The sidebar has Search, Record, Inbox, My tasks and projects. It becomes a 64px rail when a panel opens below 1440px (D31, D199).
- Project links are Home, Work, Notes and Activity. Guests get Home and Tasks. Roadmap, Decisions and Context are [OPEN], and "Ask" follows 5.12.
- After sign-in, people with decisions land in Inbox. Others land on "My tasks" (member), project home (lead) or their project (guest).
- Live editing, comments with replies and files, mentions and 1 activity feed per project come with no chat (PR 21, D107).
- Activity lines show only when the reader may open the record.

Detail is in `Shell.md` and `Activity.md`. Boards are `Shell-*` and `Notes-activity-*`.

## 6. Later work

| Item | Version |
| --- | --- |
| Thin native phone recorder with background recording and chunked upload | [V2] |
| Reminders, stale tasks, deadline slips, pre-meeting brief, "what changed since last meeting" | [V2] |
| Interview and standup templates, calendar sync | [V2] |
| Apple Watch and Wear OS apps | [Later] |
| Opt-in voice enrolment, after legal advice on consent | [Later] |
| AI priority and deadline changes across a whole project | [Later] |

## 7. Conflicts to settle

| # | Conflict | What to do now |
| --- | --- | --- |
| 1 | Version 2 lists a decisions list, briefs, change-since-meeting and Interview templates. Later designs (and PR 20 for home) include them. | Owner sets versions |
| 2 | Ask answers are private to the asker, but D245 tags people to check them | Settle before 5.12 organised questions |
| 3 | D156 gives guests no Ask, but D245 shows tagged guests a question and answer | Same |
| 4 | D170 hides "Ask" with the AI off, but D245 keeps questions working | Same |
| 5 | Connections read "what that person sees", but no model may read money | Keep money out until decided |
| 6 | `Connect-*` boards say "never a private 1:1 you are not in". D243 bans all 1:1s. | Follow D243 |
| 7 | `PrivacySettings.md` leaves out per-project overrides, but projects set audio deletion (D129) | Follow D129 |
| 8 | `_cross-A.md` bars a member recorder from deleting a recording | Follow D67 |
| 9 | `_cross-A.md` says owners who are not lead decide no proposals, but D141 lets admins decide feature ones | Follow D141 |
| 10 | D124 and D130 name 4 data rules, D239 adds a 5th | Build 5 if Connect AI is in |
| 11 | D174 hides objectives completely, D210 reveals that a hidden one exists | Follow D210 |
| 12 | D248 says "Return" on home, the Projects page says "ROI" | Owner picks 1 word |
| 13 | Rule 13 says rows, and boards use cards (D95) | Follow D95 |
| 14 | `DESIGN-SYSTEM.md` gives outline buttons the strong edge | Follow D254 |

## 8. Open questions

1. Which version do Decisions, Context, task links, Roadmap, organised questions and Connect AI belong to?
2. Is Orbit confirmed as the base after a trial?
3. Which speech, language and embedding models, on what hardware?
4. May audio leave your server for a GPU rented per second (`PROPOSAL.md` question 3)?
5. Which language must be right first, Vietnamese or English?
6. Which 5 to 10 sensitive-data teams test demand before work goes past version 1?
7. What licence does CircleAI's code have, and what do the base's trademark rules allow?
8. What are the prices, plan names, hosted region and upload size limit?
9. How do you handle hidden instructions in transcripts and docs?
10. What are the MCP tools, limits, key expiry and key storage?
11. Who may edit Context entries, add decisions and add task links?
12. How are account and workspace deletion, backup retention and transcript retention handled?
13. Which older `Tasks-*` boards are retired?
14. Who becomes lead when a project is made?
