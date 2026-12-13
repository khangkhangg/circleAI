# Phone reach

## Changed

In `Inbox-default-390`, `Record-phone-inbox-390` and `Shell-phone-390`, "Accept task" and "Accept change" sat on the left with "Decline" beside them. "Decline" is now on the left, and "Accept" fills the rest of the row to the right edge. Right thumbs get the near end, and left thumbs can still reach the middle. Sizes stay the same, and buttons are 44 px high.

"Decline" now sits nearer a left thumb. This is acceptable because declined rows can be restored (`Inbox.md`).

## Kept

- Bottom bar and tabs, because they are navigation.
- Source chips, because they open proof and decide nothing.
- "Upload a recording" and "Stop and save", which are full width.
- "Pause", which is centred.
- Note type buttons, which span the width but sit high.

## Open, in read-only boards

- The C40 phone sheet in `Components-overlays-1440` draws 32 px controls. They need 44 px.
- Its paperclip and "Back" are on the left. "Back" follows platform habit.
- Flow boards draw no phone screens.

## Evidence

- [Apple alerts](https://developer.apple.com/design/human-interface-guidelines/alerts) puts the likely choice on the trailing (right) side and Cancel on the leading side.
- [Hoober 2013](http://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php) saw 49% of 780 touching users hold one-handed, 33% of those with the left thumb.
- Apple asks for 44 pt targets. [Material](https://m1.material.io/layout/metrics-keylines.html) asks for 48 dp, which these 44 px boards do not meet.

The lead still needs to add this order to `COMPONENTS.md`.
