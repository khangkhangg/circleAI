# Response to the critique of `DESIGN-SYSTEM.md`

Section B designer, 2026-12-03. 12 items: 9 accepted, 0 rejected, 0 countered, 3 kept with no objection.

| # | Objection | Answer | What changed |
| --- | --- | --- | --- |
| 1 | `pointer: coarse` misses a touch laptop | ACCEPT | The query is `@media (any-pointer: coarse)`, with the MDN source in section 8. Section 13 says an iPad with a trackpad and a touch laptop were not tested. |
| 2 | No row for 1280 | ACCEPT | Section 7 has a 1280 row: sidebar 260 px, content 1020 px, and the rail while a panel is open, which gives a 776 px list. `Shell.md` has the board `shell-1280-panel`. |
| 3 | The rail hides counts at 1024 | ACCEPT (D31) | At 1024 the sidebar is open at 260 px while no panel is open, and it is the rail only while a panel is open. The ruling says full width, so I used 260 px and not the critic's 224 px. The rail shows the Inbox count as a number (C25). |
| 4 | iPad portrait has no layout | ACCEPT (D42) | Section 7 has a 768 row: rail, 704 px of content, panel over the list. Only `Shell.md` has a 768 board, as D42 rules, and not the 2 boards the critic asked for. |
| 5 | `COMPONENTS.md` uses values outside the tokens | ACCEPT | New tokens `--t-micro` (11 px, for avatar initials and the "AI" badge only), `--badge-h`, `--chip-h` and `--dot`. The parts now use them, and 5 and 6 px paddings became `--s-1` and `--s-2`. The intro says "6 text sizes plus 1 micro size". |
| 6 | The open row rests on a 1.11 to 1 tint | ACCEPT | Section 4 states the 2 ratios. The open row has `box-shadow: inset 2px 0 0 var(--accent)` in the C7 state table and a title of weight 600. |
| 7 | `--border-strong` is 2.98 to 1 on `--hover` | ACCEPT | The colour is `#85857F`. The table has 5 rows, which I computed: 3.61 on `--bg`, 3.71 on `--surface`, 3.40 on `--sunken`, 3.19 on `--hover`, 3.25 on `--selected`. |
| 8 | "in 71 days" breaks the relative date rule | ACCEPT | Section 10 allows a count of days after a state word or a date, and never in place of a date. |
| 9 | Vietnamese marks may clip in a badge | ACCEPT | Section 13 makes it a step before the boards: render 1 badge, 1 header and 1 chip with "Quá hạn 3 ngày" and "Đã chặn". If a mark clips, `--badge-h` goes to 22 px and `--lh-caption` to 18 px. I did not render it. |
| 10 | Neutral AI badge | KEEP | No change. |
| 11 | Regions, not cards | KEEP | No change. |
| 12 | No dark theme, no user fonts | KEEP | No change. |

## Still in dispute

None.
