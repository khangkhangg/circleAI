# Timeline critique

R = Roadmap, W = Work-timeline, TM = Tasks-timeline-months, P = Portfolio. Px are from 1440 renders, against Orbit's screenshot and source.

## High

1. **Links cross.** R default, quarter, 1024, blocked-only, open-feature: red cuts grey (default x904, y392), and grey strikes "3 of 4, 1 overdue". W links: grey cuts 6 rows, red covers the TS avatar.
Fix: red goes from the blocker's right end, 8px out, up to the blocked bar's right end at mid-height. Grey leaves that bar's bottom, 8px from its left, and drops into each target's top. Draw 1px lines under bars and labels. Give labels #fcfcfa fill, 4px side padding.

2. **Links join summary rows.** R default puts a 14px task box on the 4px feature line (Slot picker, Clinic, Reschedule).
Fix: closed features show their bar plus a 20px "Blocks 2" chip. Lines join visible task rows only.

3. **Mixed bar styles.** Milestones 8px, features 4px, tasks 14 to 24px. TM tasks are all diamonds. M1, M2 are green on TM, black on R.
Fix: tasks 24px, radius 6, 1px border, tint. Features and milestones 6px, radius 3, black done fill. Diamonds 12px.

4. **Diamonds mean milestone, done, overdue and blocked.** Mid-bar red ones (R default, Patient records) look like milestone dates.
Fix: diamonds mark dates only. Blocked gets a 12px blocked icon before its label.

5. **Task bars lack titles.** R boxes are empty, W shows only status.
Fix, as Orbit: at 120px or wider, icon, title and 16px avatar inside, 8px padding. Narrower, 6px right. W's AI and avatar chips move there.

6. **Label collisions.** R default, 1024: "Waiting for..." hangs below bars, across today. The launch line cuts "0 of 3" (default), "0 of 5" (quarter). 1024 clips "0" at the edge. Open-feature shows "6 Nov, 11 of 11" without a bar.
Fix: centred, 6px right of bar. Flip left within 8px of a line or edge. Truncate at 240px. Off-chart rows get a 16px arrow.

## Medium

7. **4 headers.** R 64px, "Today 3 Dec" touching "December 2026". W 72px with zoom inside. TM black "Today, Thu 3 Dec". P zoom sits on the axis.
Fix: 52px (month 28, ticks 24), 20px blue today pill on ticks, zoom in toolbar.

8. **4 today lines** (R 2px blue, W 1px, TM and P darker).
Fix: 1px blue at 70%, below bars.

9. **Heavy, flat grid.** Groups don't stand out. W lacks a names/chart divider.
Fix: rows 32px desktop (now 40), 44px at 1024. Milestone rows #f6f6f3, task rules #efefec, weekly lines at 55% border, 1px divider at 280px (R is 300).

10. **Names truncate** (R, W, TM).
Fix: 16px indent per level, title tooltip.

11. **Faint overdue tail** (R, W Booking form).
Fix: Orbit's 135 degree hatch, 3px red 30%, 4px gap.

## Low

12. R chain-selected: faded Reschedule link abuts the selected one. Hide unselected links.
13. P: "Proposed 22 Dec", stem and warning float. Diamond on bar, label after "41 of 76".
14. R legend lacks overdue and blocked marks. Add both, 12px.
