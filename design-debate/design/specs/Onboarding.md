# Onboarding

Round 2. D numbers are in `design/RULINGS.md`. Flow numbers are in `specs/Flows.md`.

## 1. Who opens it

Hana opens it once on her laptop, right after the install command prints the setup address, or after she clicks the sign-up link on the hosted version. Her one decision is "make the workspace, and check that the server is ready".

## 2. First screenful

One centred form, 400 px wide, with one button. Orbit asks the same things over 3 screens (`research/04` lines 129 to 131). The second step is the page "Where your data goes", which tests the server before her first real meeting (D53). Self-host first run is 2 clicks (D4).

## 3. Sections in order

| Section | Job | Form and reason | Component |
| --- | --- | --- | --- |
| Sign-up, hosted only | Prove the address | 1 field and a link by email | C5, C1 |
| Setup form | Make account, workspace, project | 5 fields on a server, 3 on hosted | C5, C1 |
| "Where your data goes" | Prove the models run, and say how fast | Rows with a ready mark and a word, then a 30-second spoken test that runs by itself (D53) | C7, C12, C38, C18 |
| First-run list | Show the next 3 things | 3 link rows on the empty project home, with "1 of 3 done" | C7 with a status icon, C3 |
| Invite dialog | Bring the team in | Addresses in one field, one button | C20, C5, C1 |
| Join card | Let an invited member in | Name, and a password on a server | C5, C1 |

A tour, a role survey, a template picker, a logo upload, a plan picker and sample tasks are left out, because none is needed before the first recording (rule 8). Prices are not shown.

## 4. Controls and exact words

| Control | Type | Changes | Default |
| --- | --- | --- | --- |
| "Email" | Text field | Sign-in address. On hosted, where the link goes | Empty |
| "Send sign-up link" | Primary, hosted | Sends the link | |
| "Your name" | Text field | Shown on tasks and notes | Empty |
| "Password" | Password field with "Show", server only | Sign-in on a server. The hint reads "At least 12 characters". It is typed once | Empty |
| "Workspace name" | Text field | Name in the sidebar | Empty |
| "First project" | Text field | Makes 1 project | Empty |
| "Create workspace" | Primary | Makes the 3 records, opens the data check | Disabled until the fields are filled |
| "Delete audio after" | Select on the data check | The timer | 30 days |
| "Check again" | Button, when a model is missing | Runs the test again | |
| "Open project" | Primary on the data check | Opens the empty project home | Disabled until both models are ready |
| "Email addresses" | Text area, up to 20 | Who is invited | Empty |
| "Send invites" | Primary in the dialog | Sends 1 email per address, with role Member | |
| "Create invite link" | Button, shown when the server cannot send email | Makes 1 link for the listed addresses | |
| "Turn off link" | Quiet button beside a link | Ends the link now | |

The setup form says "This account becomes the owner of this server." under the fields.

The data check has the title "Where your data goes". Its rows are "Speech model", "Language model", "Storage" and "Email", each with "On this server" and "Ready". The email row reads "A test email went to hana@harborfinch.example." Under them it reads "A 1-hour meeting takes about 9 minutes on this server." and "To check for yourself, run [CHECK COMMAND] on the server. It lists every outbound connection."

On hosted the form's data line reads "Hosted by CircleAI in [REGION]. Models run on CircleAI servers." (D41). The first-run rows read "Add milestones", "Say a task out loud (30 seconds)" and "Invite your team".

## 5. Interactions

1. The setup address carries a one-time code. After use it shows "Setup is done. Sign in."
2. The data check sends a 30-second spoken sample through both models by itself, so it costs no click. A missing model shows "The speech model did not start." with the command to install it and "Check again". Recording stays off until both are ready.
3. When the server is slower than real time, the line adds "Notes will be ready long after the meeting ends."
4. When the server cannot send email, the email row reads "This server cannot send email yet." with the link "Set it up". The invite dialog then shows "Create invite link" only.
5. An invite link works for the listed addresses only, gives the Member role, and reads "Expires 10 Dec". Every join writes an audit row with the address.
6. "Say a task out loud (30 seconds)" records Hana, makes 1 real task with her own quote, and she can delete it.
7. "Add milestones" opens flow 12, and it is the same action as the primary button of the empty project home (D19).
8. The list leaves when all 3 rows are done, or on "Hide".
9. Guests are not invited here. They enter only through "Share" on a project or an item (D54), and they sign in by a link with no join card (D17).
10. Errors sit under the field in words, such as "This address already has an account. Sign in instead."

## 6. State boards

| Board | Shows |
| --- | --- |
| `onboarding-1440-setup.html` | Default, the server form with Hana's values |
| `onboarding-1024-setup.html` | The same at 1024 |
| `onboarding-1440-data-check.html` | 4 rows ready, the speed line, "Open project" |
| `onboarding-1440-data-check-failed.html` | "The speech model did not start." |
| `onboarding-1440-data-check-no-email.html` | "This server cannot send email yet." |
| `onboarding-1440-setup-done.html` | A second visit to the setup address |
| `onboarding-1440-signup.html` | Hosted, 1 field |
| `onboarding-1440-link-sent.html` | "Check hana@harborfinch.example. The link works for 24 hours." |
| `onboarding-1440-error.html` | Link older than 24 hours, with "Send a new link" |
| `onboarding-1440-first-run.html` | Empty project home with the 3 rows, "0 of 3 done" |
| `onboarding-1440-invite.html` | Dialog with 8 addresses |
| `onboarding-1440-invite-link.html` | Link with "Expires 10 Dec" and "Turn off link" |
| `onboarding-1440-join.html`, `onboarding-1024-join.html`, `onboarding-390-join.html` | Priya's join card, "Join Harbor & Finch" |
| `onboarding-390-setup.html` | The form at phone width |

The form is 400 px wide at 1440 and 1024, and full width minus 32 px at 390. These pages have no sidebar and no panel.

## 7. Edge cases

- With 1 address the dialog is the same.
- A 21st address shows "Up to 20 at a time" and is not sent.
- An address that is already a member reads "Already a member", and the rest still go out.
- A workspace name over 40 characters is allowed and is cut in the sidebar.
- Text 40% longer wraps the hosted data line to 3 lines.

## 8. Data shown

Workspace, project and Hana's role come from `FACTS.md`. The 9 minutes, the 8 invited members and the server's email come from `FACTS-A.md` sections 3 and 9. Hana's address, the join card and "Expires 10 Dec" come from `FACTS-C.md` section 7.

## 9. Rival row

Orbit has no image of sign-up or onboarding (`research/04` line 256). Its invite screen is `web-members.webp`. I opened it. It reads "Create a reusable invitation link or deliver it by email". Paca's file is `paca-live/first-run-1440.png`. I opened it. Paca's home shows "Get started" with the count "0 / 4" and 4 numbered steps. Paca has no sign-up, and adding a person takes about 9 clicks (`Flows.md` click table).

CircleAI is better for 3 reasons. The server is tested, and its speed stated, before the first real meeting (D53). The first screen says where data goes (rule 2). CircleAI sends 8 named addresses in 2 clicks, where Orbit sends one address at a time or makes one reusable link in 3 clicks (D20).

The rivals are better at 3 things. Orbit's reusable link needs no mail server. Orbit offers Google, GitHub and passkey sign-in. Paca's count shows how far the user is, which this list copies as "1 of 3 done".

## 10. Rejected alternatives

A step wizard with one question per page was rejected, because Orbit already needs only 3 clicks. Sample tasks in the first project were rejected, because fake tasks beside real client data cost trust. A Guest role in the invite dialog was cut (D54).

## 11. Backend needed

The base app stores accounts, workspaces, projects, invitations and sessions. Orbit has setup, register, onboarding and invitation calls already.

The CircleAI service stores the result of the data check, which is the state of each model, the measured speed and the mail test. It needs `POST /setup` with the one-time code, `POST /check/run`, `GET /check` and the 30-second sample file.
