# Accessibility pass: Projects header and list (30 Dec)

Standard: WCAG 2.2 AA, checked by reading the code and by tests in `ProjectsA11y.test.tsx` and `ProjectsHeader.test.tsx`.

| Criterion | Element | Verdict | Fix | Test |
| --- | --- | --- | --- | --- |
| 4.1.2 Name, role, value | Lead avatar toggles | Pass | Already named with counts and `aria-pressed` | `ProjectsA11y` lead avatars |
| 1.3.1 Info and relationships | Lead count badge next to Clear | Fixed | Badge is `aria-hidden`, so the count is not read twice | `ProjectsA11y` badge |
| 4.1.2 | Clear and x buttons, chip remove buttons | Pass | Named, icons already hidden | `ProjectsA11y` objectives |
| 4.1.2 | Rank menu | Pass | Base UI gives `menu` and `menuitem` | `ProjectsHeader` Rank menu |
| 4.1.2 | Pickers | Fixed | Listbox says `aria-multiselectable` when it picks several | `ProjectsA11y` picker |
| 2.1.1 Keyboard | Tab order, Enter, Space, arrows | Pass | None | `ProjectsA11y` Tab walks |
| 2.4.3 Focus order | Escape returns focus to the trigger | Pass | None | Rank menu, +N list, Filters sheet |
| 2.4.7 Focus visible | Column sort buttons | Fixed | Added `focusRing` | `projectsTouch.test.ts` |
| 4.1.2 | Column sort buttons | Fixed | Added `aria-pressed` for the active sort | none, one attribute |
| 4.1.3 Status messages | Show more result, loading | Pass | `role=status` `aria-live=polite` already there | existing ShowMore tests |
| 4.1.2 | Loading list | Fixed | `aria-busy` also while Show more loads | source check in `ProjectsA11y` |
| 2.4.11 Focus not obscured | Sticky header over focused rows | Fixed | `scroll-padding-top` on the scroller and `scroll-margin-top` on rows, both from `--proj-top-h` (header block plus column header) | source check in `ProjectsA11y` |
| 1.4.3 Contrast | Avatar initials | Fixed | Worst hue was 4.41 to 1, now 6.5 or more: initials mix 40% tile colour, not 60% | `ProjectsA11y` contrast |
| 1.4.3 | Unselected lead avatars | Fixed | `opacity-55` gave 2.0 to 1, now `saturate-50`, no opacity | `ProjectsA11y` contrast |
| 1.4.3 | List while refreshing | Fixed | `opacity-60` gave 2.7 to 1 for muted text, now `opacity-85`, 4.58 light | `ProjectsA11y` contrast |
| 2.3.3 Motion | Chips row animation, Show more spinner | Fixed | `motion-reduce:animate-none` (the global rule already covered the media query) | source check |
| 2.4.3 | Phone Filters sheet | Pass, hardened | Added `aria-haspopup="dialog"`; Tab stays inside, Escape returns focus | `ProjectsHeader` phone Filters |

Left: the Leads sheet on a phone uses a modal popover, covered by the Base UI trap but not tested on its own. Tooltip text on avatars was not checked against `aria-describedby`.
