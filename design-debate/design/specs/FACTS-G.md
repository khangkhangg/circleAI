# FACTS-G: sample facts for the Context boards (D238)

These add to `design/FACTS.md` and the other `FACTS-*.md` files and change nothing in them. All rows are new sample data for the Meridian patient portal. The viewer is Maya Okafor on Thu 3 Dec 2026.

## 1. Data rules (read from the project)

| Rule | Value |
|---|---|
| Who can open it | Everyone in the workspace |
| Guests | Allowed (Lukas Brandt) |
| AI | As the workspace (local models). The AI-off board shows "Off in this project" |
| Audio | Deleted after 30 days |

## 2. Entries

| Section | Entry | Changed by | Used by |
|---|---|---|---|
| Brief | A patient portal for Meridian Clinic: booking, reschedule and cancel, patient records view, secure messaging, SMS reminders and staff admin. Billing, telehealth video and insurance card upload are out of scope. Launch target is Fri 12 Feb 2027. | Maya, Tue 1 Dec | 2: insurance card to phase 2, SMS added to scope |
| Rules | The clinic staff test runs on staging, not production. | Tomás, Tue 1 Dec | 1: staging |
| Rules | Every task has 1 owner and a due date. | Maya, Mon 19 Oct | 0 |
| Rules | Scope changes need the project lead to accept them. | Maya, Tue 1 Dec 10:50 | 2: insurance card to phase 2, SMS added to scope |
| Guardrails | Never use real patient data in tests, prompts or examples. | Hana, Mon 19 Oct | 1: staging |
| Guardrails | Never send anything to Meridian Clinic unless a person presses send. | Maya, Mon 19 Oct | 0 |
| Policies | Patient data stays on the Harbor & Finch server. | Hana, Mon 19 Oct | 0 |
| Policies | Message retention rules wait for the legal answer from Meridian Clinic. | Maya, Thu 26 Nov | 0 |
| Policies | Patients see appointment times in the clinic's timezone. | Priya, Tue 24 Nov | 1: clinic timezone |
| Glossary | Slot: 1 bookable appointment time. | Priya, Tue 24 Nov | 1: clinic timezone |
| Glossary | Clinic staff test: Meridian Clinic staff try the portal on Mon 21 Dec. | Tomás, Tue 1 Dec | 1: staging |
| Glossary | Phase 2: work that comes after the first launch. | Maya, Tue 1 Dec | 1: insurance card to phase 2 |

The scope rule had an earlier version, "Scope changes need Maya to accept them." (Maya, Mon 19 Oct).

## 3. Waiting AI proposals (proposed board only)

| Section | Text | Reason | Quote | Based on |
|---|---|---|---|---|
| Brief | Meridian Clinic staff cannot test before Mon 21 Dec. | The date limits the M3 plan, and the brief does not have it. | Lukas, Tue 1 Dec 10:27 (`FACTS.md`) | Brief |
| Policies | SMS reminders go out 24 hours before the appointment. | The team decided this, and no policy says it. | Maya, Tue 1 Dec 10:10 | Brief |

## 4. Conflict (conflict board only)

Tomás changed the description of "Set up staging data for clinic staff test" on Wed 2 Dec at 14:10. It reads "Copy last month's bookings from the clinic to staging, so the staff test looks real." It conflicts with the patient data guardrail and is based on the staging rule. Nobody has pressed "Keep anyway" yet.
