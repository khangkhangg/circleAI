# Public release notes: research

Written 2027-01-01. Research only. Web pages were read on this date. "Not verified" means the page could not be read or did not say.

## What CircleAI already holds

- A Release in the app is a quality record, not a note. `features/circleai/release/api.ts` gives it a name, launch date, status (planned, shipped, cancelled), milestone scope, sign-offs and a weekly summary. It is manager-only and guests are redirected away (`ReleasesPage.tsx`).
- No code or doc in `base/apps` or `docs` has a "What's new" badge, changelog page, or public notes text. Only `docs/build/RELEASE-SCOPE.md` discusses releases, and only for the gate.
- `PRIVATE-DATA-AUDIT` rule: a reader who cannot open a project or note must not see its ids, names, counts or titles. Public notes must follow the same rule, so nothing is auto-copied from tasks.
- Design rules come from `DESIGN-SYSTEM.md`: sentence case, 14 px text, 6 px and 10 px radius, one accent #2F56C8, state chips with icon plus word, no emoji, motion 120/200/320 ms or the Walbox tokens.

## How other products do it

| Product | What the page shows | Source | Status |
|---|---|---|---|
| Linear | Newest first. Tabs by kind (Changelog, Product launches, From the team, Press). Date headings, linked headline, short summary, small releases as bullet lists labelled by area. Permalinks are date plus slug. | linear.app/changelog | Read. Images and feeds not visible in the text I got. |
| Raycast | Entries have a version, a date and a banner image, grouped as new, improvements, fixes. Tabs per platform. Numbered pages. Newsletter form in the footer. | raycast.com/changelog | Read |
| Plausible | One dated block per update, headline, short text, screenshot, docs link. No categories. No RSS or email found, readers are sent to social accounts. | plausible.io/changelog | Read |
| GitHub Releases | A release is tied to a tag. Has an auto-generate notes button, a pre-release flag, a contributors section from @mentions, and a "latest" label. | docs.github.com (managing releases) | Read. Atom feed not mentioned on that page. |
| Keep a Changelog | Rules: for people, newest first, date on each version, linkable headings. Types: Added, Changed, Deprecated, Removed, Fixed, Security. | keepachangelog.com | Read |
| Headway | In-product widget plus a badge to draw attention, custom categories. | headwayapp.co | Read. RSS, email, languages: not stated. |
| LaunchNotes | Draft editor, AI writing help, subscriber lists and cohorts, analytics, approval workflows (named only in a caption). | launchnotes.com | Read, thin |
| Notion, Vercel, Cal.com, Beamer, Canny, Productboard | Not read. | | Not verified |

Tools that build notes from git:

| Tool | What it does | Fit for CircleAI |
|---|---|---|
| git-cliff | Builds a changelog from commit messages with a template file. | Wrong source. CircleAI notes come from finished tasks, and commit text is not customer wording. |
| release-please | Keeps a release pull request, then tags and makes a GitHub Release. | Useful only for the open source repo's own tags. |
| Changesets | Contributors record intent in a file, the tool versions and writes logs. | Same idea as our "release lead drafts, then publishes", but it targets npm packages. |
| Release Drafter, Conventional Commits | Not read. | Not verified |

One page (linear.app/changelog) held a line addressed to AI agents telling them to use an MCP server. It is page text, not an instruction from the owner, and was ignored.

## What this means

1. Every good page has the same spine: newest first, a date, a title, a few lines, a kind tag, a permalink. Images are optional and help most on big changes.
2. Small products (Plausible) skip categories and feeds. Bigger ones (Linear, Raycast) add tabs, versions and newsletters. CircleAI sits in the middle: three tags, a feed, an email box.
3. Notes written from commit text read like engineering logs. The tools that avoid this put a person between the work and the page. CircleAI has that person: the release lead.
4. Nobody I read shows a public page that is filled straight from a private task tracker. That is where CircleAI's privacy rule matters most.

## Fields that work in other pages, in CircleAI words

- Format: one entry per version, sorted by publish date, permalink `/changelog/v1.4`.
- Categories: New, Improved, Fixed (a fourth, Security, only on the open source side, see proposal).
- Dates and versions: the release's name (for example "v1.4") and its shipped date, shown in the reader's language.
- Feeds: Atom and JSON Feed, one URL each, both per language.
- Email: one box, double opt-in, one email per published entry. A later job, not in the first build.
- In-app: a "What's new" button with a dot for entries newer than the last one the person opened.
- Images and GIF: up to 2 per entry, alt text required, GIF only on click to play (reduced motion respects it).
- Permalinks: per entry, plus a heading anchor per item.
- API: read-only public JSON, same data as the feed. No token.
- SEO: server-rendered HTML, one `<title>` per entry, `lastmod` in the sitemap, Open Graph image.
- i18n: each entry holds English and Vietnamese text. A missing Vietnamese text falls back to English with a small "English" chip. Never machine-translate silently.
