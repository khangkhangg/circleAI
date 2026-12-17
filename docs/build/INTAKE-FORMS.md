# Intake forms: design brief

Written 17 Dec 2026. Design only. No app code was changed. "Built" means I read it in the code. "Proposed" means it does not exist yet.

## Goal

A project owner, or a member with permission, makes a form. Outsiders fill it in and get a ticket that lands on the project as a proposal. The owner accepts it as a task or rejects it with a reply.

## What exists today

- Proposals queue in the Inbox with Accept, Decline, Restore and Undo, and comments (`inbox/api.ts`). Built.
- Guest share links with a name, optional email, expiry and Turn off (`guest/ShareDialog.tsx`). Built.
- Task templates with Bug and Business request, and BRD headings. Built.
- Orbit forms (`databases/routes_forms.go`) take answers only from signed-in members. The file says there are no public forms. Built.
- Inbound mail intake with a Resend provider hook (`mailintake`, `mail/inbound/resend.go`). Built, not tied to projects.
- Rate limiting: a 429 appears in the E2E helpers, but I did not check where the server applies it. Not verified.

## 1. Who and when

| Role | Need |
| --- | --- |
| Owner and admin | Open the intake channel, set what outsiders may ask, and decide fast |
| Project lead | Triage every morning, answer in one line |
| Member | Submit on behalf of a client, and see their own tickets |
| Guest (invited) | File a ticket from their shared project without a second login |
| Anonymous outsider | File one request from a link and learn what happened |

## 2. User stories

- Owner: I turn on a bug form and a change request form so clients stop emailing me.
- Admin: I close a form that gets spam, and the link shows "closed".
- Lead: I open the Triage queue, accept a ticket as a task, and the person hears back.
- Member: I see all tickets for the project and who answered.
- Guest: I file a bug from inside the share page and follow it there.
- Outsider: I report a bug, get a code, and read the status later without an account.

## 3. Form builder

- Where: Project settings, Intake forms. List first, then the builder (field list left, live preview right).
- Types: short text, long text, dropdown, checkbox, number, date, file, email, and a read-only note.
- Fixed fields: title and description. Both required and cannot be removed.
- Presets: Bug (steps, expected, actual, severity, screenshot), Change request (what, why, needed by), Question.
- Severity: dropdown Low, Medium, High, Blocker. It maps to task priority.
- Attachments: up to 5 files, 10 MB each, set per form.
- Required: per field. Email is required for anonymous forms because the status updates need it.
- Project and milestone link: each form names one project and may name one milestone. A submission starts with both set.
- Access: Public link, Invited guests only, or Signed-in members only. Closing a form keeps its link and shows a closed page.

## 4. Public link and abuse

| Control | Proposal |
| --- | --- |
| Link | Long random slug, so forms cannot be guessed. Regenerating kills the old link |
| Rate limit | 5 submissions per hour per IP and 20 per day per form. Over the limit shows a wait time (429) |
| Captcha | Off for invited and signed-in forms. On for public forms, a privacy-friendly challenge |
| Email check | Anonymous submitters confirm by a link. Until then the ticket is held and hidden from the queue |
| Honeypot | One hidden field. A filled value is dropped silently |
| File types | Allow list: png, jpg, pdf, txt, csv, log. Block executables. Files are scanned and served as downloads, not inline |
| Account data | The public page loads no project data. It shows only the form title, the intro and the fields the owner wrote |
| Spam | Held tickets sit in a Spam tab, deleted after 30 days, and one click restores one |

## 5. Where submissions land

- Inbox, Triage queue, as a proposal with the kind "ticket". Source, type, severity and submitter show on the row.
- Accept opens the New task dialog prefilled (title, description, priority, project, milestone) and links the ticket. Reject needs a reply of one line or more.
- Duplicates: the lead can merge a ticket into an existing one. The submitter gets that task's status.
- The task keeps a link back to the ticket and the submitter's name.

## Where a submission shows up

Decision: every ticket goes to the Inbox. It also posts to the project chat channel when the form owner allows it.

Inbox Tickets tab. Always. The owner, the project lead and anyone with the view permission see it. Nothing can switch this off.

Chat post. Each form has a setting "Post new tickets to", with 3 choices:
- A channel picker. The default is the project's channel when one exists.
- "Create a channel" when the project has none. It makes a channel named after the project, such as `#meridian-portal`, public to project members.
- Off.

Rules for the chat post:
1. One message per ticket. It shows the title, a severity chip, the form name and 2 buttons: Accept as task and Open in Inbox.
2. A private channel gets posts only if the form owner picked it by name. The picker marks private channels with a lock.
3. The submitter's email never goes to the channel. The message shows the name or "Anonymous". Channel members who lack the Inbox permission see no email. A setting "Show submitter email in chat" is off by default and only the form owner can turn it on. Owner decision 2026-12-17: the setting exists, default off.
4. Accept and Open in Inbox work only for people who may triage. Others see the message without working buttons.

Replies.
- A reply in the chat thread is internal. It shows in the Inbox ticket as an internal comment and is never emailed or shown on the status page.
- A public reply to the submitter can only be written on the ticket in the Inbox.
- An internal comment made in the Inbox shows in the chat thread.

Status sync. Accepted, rejected and done edit the same chat message. The chip changes, the buttons are replaced by "Task MER-52" or the reject reason, and no new message is posted.

Notifications.
- The bell tells the assigned person and anyone mentioned.
- Channel members who are not assigned get no bell and no mention for a new ticket, only the message in the channel.
- No email goes to members. Email goes only to the submitter.

What it reuses in the base chat server (read, not run):
- `bots.go` `PostAsBot` posts as a system sender, which fits the ticket card.
- `interactions.go` and `routes_interactions.go` carry the 2 buttons.
- `messages.go` `SendMessage` and the thread replies carry the internal comments.
- `conversations.go` `CreateChannel` with `KindPublic` or `KindPrivate` makes the channel. It refuses some private cases for guests (`guestsOnlyPrivate`), so I did not check every case.

What needs a new service call (proposed):
- A function that, on ticket create, resolves the form's channel and posts the card, then stores the message id on the ticket (`intake_tickets.chat_message_id`).
- An update call that edits that message on status change.
- A mapping of thread replies to `intake_replies` with `public = false`.
- A permission check that hides the email and the buttons for people without triage rights.

## 6. Updates back to the submitter

- Email by Resend: received, accepted, rejected with the reply, and done.
- Status page at a private link in the email, with a ticket code such as REQ-41. It shows status, replies and the date, and no internal comments.
- A reply from the owner can be public or internal. Only public ones are emailed.

## 7. Permissions

| Action | Owner | Admin | Lead | Member | Guest |
| --- | --- | --- | --- | --- | --- |
| Create or edit forms | Yes | Yes | Yes if owner allows | No | No |
| Close or delete forms | Yes | Yes | No | No | No |
| View submissions | Yes | Yes | Yes | Own project only | Own tickets only |
| Accept or reject | Yes | Yes | Yes | No | No |
| Export CSV | Yes | Yes | No | No | No |

## 8. Privacy

- Collect only the fields on the form. Email is used for status mail only.
- Show the privacy sentence under the submit button, and name the project owner as the controller.
- Delete a submitter's data on request. Remove files with the ticket.
- Keep IP addresses 30 days for abuse checks, then drop them.

## 9. Data model and API sketch

Tables (proposed):
- `intake_forms(id, project_id, milestone_id, title, intro, access, slug, fields_json, closed_at, limits_json)`
- `intake_tickets(id, form_id, code, submitter_name, submitter_email, verified_at, answers_json, severity, status, task_id, held_reason, created_at)`
- `intake_files(id, ticket_id, name, size, mime)`
- `intake_replies(id, ticket_id, author_id, body, public, created_at)`

API:
- `GET /public/intake/{slug}` returns the form definition.
- `POST /public/intake/{slug}` submits, rate limited, with the captcha token.
- `GET /public/intake/ticket/{token}` returns the status page data.
- `GET|POST|PATCH /workspaces/{id}/projects/{pid}/intake/forms` for the builder.
- `POST /workspaces/{id}/intake/tickets/{tid}/accept` and `/reject`.

## 10. Effort and rollout

Estimate: about 4 to 6 weeks for one developer.

1. Week 1 to 2: signed-in and invited forms, builder, tickets in Inbox, accept and reject. No public link.
2. Week 3 to 4: public link with rate limit, email check, captcha, honeypot, file rules, Resend mail and status page.
3. Week 5 to 6: duplicates, CSV export, spam tab, merge, and an audit of abuse numbers.

## 11. Rejected alternatives

- Reuse Orbit forms as they are. They only take signed-in answers and write to a database, not to proposals, so the public path would still need building.
- Intake by email only. It has no fields, no severity and no file rules, and it makes spam control harder.

## 12. Open owner questions (defaults chosen)

1. Should anonymous forms be on at all? Default: off until the owner turns it on per form. Owner decision 2026-12-17: confirmed, off until enabled.
2. Captcha vendor? Default: a privacy-friendly one, to be chosen at build.
3. Can a lead create forms? Default: yes only if the owner enables it in Settings.
4. Should submitters see public replies on the status page? Default: yes.
5. Keep rejected tickets how long? Default: 90 days.

## Research (public pages, own words)

- Linear Triage: an intake inbox with Accept, Decline with comment, Mark as duplicate, Snooze. https://linear.app/docs/triage
- Linear customer requests: requests keep the original message, source link and name, and attach to issues. https://linear.app/docs/customer-requests
- GitHub issue forms: field types input, dropdown, checkboxes, textarea, upload, with required validation, and a config that can hide blank issues. https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/configuring-issue-templates-for-your-repository
- Notion forms: answers become database rows, sharing can be workspace, anyone with the link (always anonymous), or closed. https://www.notion.com/help/forms
- Jira Service Management request types and portal: not verified, the page I tried returned 404. Productboard portal: not verified, the page redirected and I did not follow it.
- Pattern to copy: a separate triage queue, accept, decline with a reason, merge duplicates, and a closed state.
