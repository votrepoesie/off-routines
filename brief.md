# Off Routines brief

Started Dec 29, 2026. Keep this file short enough to read before every design session.

- Linear: [P-BRK-275, Remove the routine toggle](https://linear.app/brick-app/project/remove-the-routine-toggle-ba5d78a7baa8), led by Bryce Hermsen, status Measuring
- Slack: [#proj-snooze-schedules, Dec 28 results thread](https://brickllc.slack.com/archives/C0CJAKHH2SH/p1798486921755849)
- Bryce's mockup: [Off routines: tappable mockup](https://claude.ai/artifact/XVTb1xvCkhdQAsUDyUjy6x) (its "Assumptions" tab lists his decisions and open questions)
- Figma: [toggle removal variant](https://www.figma.com/design/st9QQgbSzJ92LDYEEeOIKy/Routines?node-id=3335-10132)

## Goal for this round

Decide what happens to routines that are already off when the on/off switch goes away for everyone on iOS, so nobody thinks Brick deleted their routines. Keep it small: Bryce sees it as added scope that slows the rollout.

## Why

The test removed the switch, so people snooze or delete a routine instead of leaving it off. Results two weeks after the Dec 14 restart (Bryce, Dec 28):

- People still using schedules after 7 days: 95.2%, vs 87.6% with the switch.
- Weekly retention: 91.6% vs 90.3%. Likely real, not fully significant yet.
- No clear change in hours Bricked or total support volume. Similar trends for Brick Night.
- 6 complaints from about 12,000 people. 3 of the 6 thought Brick had deleted their routines.
- At 100%, about 150,000 iOS users have routines this affects. More are off than usual over the holidays.

## What happens to off routines today

Checked in `origin/main` at `2b4398af`:

- **They're hidden, not deleted.** With the switch removed, `Schedule.shownInApp` leaves out anything that's off. The data is still there, so people already in the test can get theirs back too.
- **Some can still be removed later, without a word.** The app allows 8 routines (6 for Brick Night). "+ Add" counts only the visible ones, but `RemoveExcessSchedulesAction`, run from `MainView`, counts hidden ones too and archives the off ones first, least recently updated first. Example: 5 on and 3 hidden, add 1, and a hidden one goes. Any promise that routines are "saved" needs this fixed. To confirm with Mark.
- **An off routine may have no mode.** Deleting a mode turns its routines off and clears their mode (`DeleteModeAction`), so turning one back on may need a mode picked first.

## What's been proposed

- **Bryce's mockup:** a quiet line under the running routines, "Your inactive routines are saved. Bring them back anytime until Feb 3". It opens a sheet with checkboxes and "Reactivate". "Learn more" explains that snooze replaces the switch. After 30 days (Jan 4 to Feb 3 in the mockup) the line and any routines left are gone.
- **PJ's feedback (Dec 28):** not enough context. It doesn't say these are routines the person turned off, or that Brick is changing how routines work. Suggests a banner or header that says so, or showing the off routines on the page with a header and a date.

## Candidate directions

**Going with B**, the one we're preparing to hand off the week of Jan 4. Bryce prefers it to the original mockup (Dec 30). It's in `prototypes/off-routines.html`, with controls for whose routines, the Feb 3 deadline, where snooze sits and a Bricked phone. Earlier rounds: `explorations/off-routines-two-directions.html` (A and B) and `explorations/off-routines-three-directions.html` (A, B and C).

- **A. Quiet line and sheet.** Bryce's mockup with clearer words: say they're off, and that the switch is gone. Smallest change to the page. Leaves people to notice the line.
- **B. Off routines stay on the page.** A "Turned off" group under the running ones: faded cards, one line on why, and "Turn on" on each. People see their own routines, so nothing looks deleted. Closest to PJ's second idea. Longer page for people with many.
- ~~**C. Tell people once.**~~ Dropped by Vivian, Dec 29. A sheet that opened by itself on the first visit after the update.

## Already decided

By the team:
- No snooze longer than 7 days for now ("strongly leaning", Bryce, Dec 28).

By Vivian and Bryce, squad check-in, Dec 30:
- The copy says snooze replaces the on/off switch, then to turn routines on by a date to keep them.
- The date stays on the Routines page. The reasons for the change go behind an info icon, so only people who want them see them.
- People can snooze one routine from inside it, not from the Routines page. Delete still offers snooze, but isn't the only way in. Revisit if people complain.
- An icon hints that the group is going away: an hourglass, not a clock (clocks mean other things in the app) and not an alert.

By Vivian, Dec 29:
- If there's a deadline, the copy gives the date ("by Feb 3"). "30 days" and a day countdown were both tried and dropped.

In Bryce's mockup, still open to change:
- Say "snooze", not "pause".
- Nothing opens by itself, and there's no last reminder before Feb 3.

## Open questions

- **Do off routines need to be deleted at all?** Without a switch nobody can turn more off, so the group only shrinks. Dropping the deadline removes the harshest part of the message.
- Does Feb 3 still work if the rollout moves, or for people who update late? Someone who updates on Feb 1 gets two days.
- What happens when someone already has 8 running and wants one back?
- Turning on a routine whose time is now: does it Brick right away?
- Can people turn one back on while Bricked? Routines can't be edited then.
- Brick Night: the off windows need the same treatment. The mockup shows only Brick routines.
- Does the line or group show for people whose routines are all off? They're the most likely to think everything was deleted.
- Where does the wide snooze button go inside a routine: under Save, or under the days? Leaning towards under Save, to settle with Bryce. Both are in the prototype (Dec 30), which opens on under Save. There it was fully visible in all 96 layout tests, against 48 of 96 under the days, where small phones cut it off or hide it. Under Save makes three buttons in a stack, which Vivian and Bryce were unsure about in the check-in. Sharing a row with Delete was tried and dropped: it made Delete as strong as Snooze. Earlier versions, including the row: `explorations/off-routines-snooze-top-left.html` and `explorations/off-routines-snooze-four-buttons.html`.
  - Vivian prefers the wide button (Dec 30): it looks different from the settings above it, because snoozing is an action and doesn't need saving. The prototype opens on it.
  - Layout stress test, Dec 30 (HTML rebuild, not the real app): the row wraps cleanly; the wide button's text nearly touched its edges when it wrapped, fixed by giving the label 12 of space above and below. The app's `SecondaryButtonStyle` doesn't add that itself. Under the days, both are cut off or hidden until you scroll on an iPhone SE. At the top of the page, both were visible in every case, but Vivian ruled that out (Dec 30): the name and times come first. If snooze ends up under the days, it goes above the "Overlapping schedules" banner. No people have tested either.
- If someone edits a routine and then snoozes it before saving, are the edits lost? In the app, starting a snooze from Delete closes the page without saving. To confirm with Mark.
- The "Overlapping schedules" banner still says "If both are on" and "If multiple are on", which needs new words once there's no switch.
- The app has no hourglass icon. The one in the prototype is drawn to match the app's clock and needs adding to the design system.
- Android: the test was iOS only.
