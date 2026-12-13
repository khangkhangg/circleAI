# CircleAI checklist

Tick an item only after you have seen it pass. Details are in `PLAN.md`, and IDs match.

## Decisions

- [ ] K1 version 1 units (owner)
- [ ] K2 Orbit or Paca (lead proposes, owner signs)
- [ ] K3 where builds run (owner)
- [ ] K4 approve Python packages, models and a Hugging Face account (owner)
- [ ] K5 audio on a rented GPU, yes or no (owner)
- [ ] K6 first language, Vietnamese or English (owner)
- [ ] K7 service language (lead)
- [ ] K8 service database (lead)
- [ ] K9 where guest limits are enforced (lead proposes, owner signs)
- [ ] K10 where meeting notes live (lead)
- [ ] K11 speech model (lead, after S1)
- [ ] K12 language model (lead, after S2)
- [ ] K13 product name, logo and code licence (owner)
- [ ] K14 hosting region, price, plan and mail provider (owner)
- [ ] K15 talk to 5 to 10 buyer teams (owner)
- [ ] K16 retire the old `Tasks-*` boards (owner)
- [ ] K17 Vietnamese screen text in version 1, yes or no (owner)
- [ ] K18 protection against hidden instructions (lead)
- [ ] K19 deletion, retention and upload limits (owner)
- [ ] K20 embedding model (lead)

## S0 base

- [x] Orbit server builds
- [x] Root account and workspace exist
- [x] Sample project is created through the API
- [x] `task.updated` webhook arrives
- [x] A script identifies the signed-in member
- [x] 2-person page limit and API mention are answered
- [ ] Guest-visible API calls are listed
- [x] Changed token and new route show in the built server
- [x] Build time, memory and page load are recorded
- [x] `docs\spike\base.md` is written and the base passes or fails

## S1 speech

- [ ] 3 meetings are recorded with everyone's agreement
- [ ] Correct transcripts are typed
- [ ] Whisper large-v3 is measured
- [ ] Whisper large-v3-turbo is measured
- [ ] PhoWhisper-large is measured
- [ ] Parakeet Vietnamese is measured, or the reason it could not run is written
- [ ] Speaker split errors are counted
- [ ] Licences are read and `docs\spike\speech.md` is written

## S2 language model

- [ ] Pass mark is agreed
- [ ] 20 tasks are labelled by hand
- [ ] 2 model sizes are measured, with and without forced JSON
- [ ] `docs\spike\llm.md` is written

## For every unit

- [ ] Screens use design tokens only: no arbitrary Tailwind values or hex colours

- Tests are written first and seen to fail
- Tests for this unit and earlier units pass
- Reads pass `can_read`, tested with a guest and a 1:1 outsider
- Screens match the boards listed in `PLAN.md`
- Screens work with the AI off
- Orbit's tables are unchanged

## U01 skeleton, sign-in, reader rules

- [ ] Git repository and layout exist
- [ ] Orbit and `/ai/health` answer on one address
- [ ] Service identifies the signed-in member
- [ ] Audit rows cannot be edited or deleted
- [ ] `can_read` tests pass
- [ ] Unit is merged

## U02 look and shell

- [ ] Tokens, font and icons are changed
- [ ] No Orbit name or logo shows
- [ ] Shell and component boards match at each width
- [ ] Unit is merged

## U03 work list and task pages

- [ ] Features, tasks and sub-tasks count correctly
- [ ] "At risk" and link loop tests pass
- [ ] Deleting a feature keeps its tasks
- [ ] Work, task, feature and create-row boards match
- [ ] Unit is merged

## U04 upload and transcript

- [ ] Upload survives a repeated chunk
- [ ] mp4, mov and webm give sound
- [ ] Note type and readers are set before processing
- [ ] A real recording becomes a note
- [ ] Note boards match
- [ ] Unit is merged

## U05 speaker names

- [ ] No voiceprint is stored
- [ ] Nothing is applied before names are confirmed
- [ ] Speaker boards match
- [ ] Unit is merged

## U06 proposals, inbox, undo

- [ ] Tasks without a real quote are dropped
- [ ] Spoken dates are resolved by code
- [ ] Planted instructions in a transcript change nothing
- [ ] Only the speaker's own item is applied alone
- [ ] Undo and restore rules pass
- [ ] Inbox boards match
- [ ] Unit is merged

## U07 record and phone capture

- [ ] Recording resumes after a closed tab
- [ ] Consent tick and notice work
- [ ] Silent tab warning works
- [ ] Chrome is tested
- [ ] Edge is tested
- [ ] iPad Safari with a locked screen is tested
- [ ] Record boards match
- [ ] Unit is merged

## U08 project home and scope

- [ ] Scope and "At risk" tests pass
- [ ] Members see no money
- [ ] Home and scope boards match
- [ ] Unit is merged

## U09 board, timeline, roadmap

- [ ] Link chips and late blockers show
- [ ] Every drag has a button path
- [ ] Board, timeline and roadmap boards match
- [ ] Unit is merged

## U10 decisions

- [ ] Replace, privacy and state tests pass
- [ ] Decision boards match
- [ ] Unit is merged

## U14 my tasks, activity, 1:1, voice memo

- [ ] 1:1 and voice memo privacy tests pass
- [ ] My tasks, notes list and activity boards match
- [ ] Unit is merged

## U15 templates and new project

- [ ] Preset creates everything or nothing
- [ ] Template privacy rules pass
- [ ] Template and create boards match
- [ ] Unit is merged

## U11 guest

- [ ] Every endpoint is tested as a guest
- [ ] Email has no meeting content
- [ ] Guest boards match
- [ ] Security review passes
- [ ] Unit is merged

## U12 privacy, audit, export, deletion

- [ ] Data map comes from live settings
- [ ] Remote model warning shows
- [ ] Nightly audio deletion works
- [ ] Export leaves out 1:1 transcripts
- [ ] Privacy boards match
- [ ] Unit is merged

## U13 sign-up, self-hosting, invites

- [ ] Email link sign-in works
- [ ] 2 workspaces cannot read each other
- [ ] Clean Linux install works from the written steps
- [ ] Setup boards and flows 01 to 03 match
- [ ] Unit is merged

## U16 search and project memory

- [ ] Rights, project separation and deletion tests pass
- [ ] Memory boards match
- [ ] Unit is merged

## U17 Ask

- [ ] Source, weak answer and shared answer tests pass
- [ ] Ask boards match
- [ ] Unit is merged

## U18 objectives, portfolio, insights

- [ ] Hidden objective and money tests pass
- [ ] Portfolio, objectives and insights boards match
- [ ] Unit is merged

## Before the first outside user

- [ ] Security review of the whole app
- [ ] Backup and restore are tried
- [ ] Licence files of Orbit and the packages are included
- [ ] Time per unit is recorded and later units are estimated

## Other units

Write each unit's plan before ticking it.

- [ ] L1 context page
- [ ] L3 organised questions and debates
- [ ] L5 connect AI through MCP
- [ ] L6 native phone recorder and watch
- [ ] L7 reminders, briefs, calendar sync
