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

**Going with the turned-off group**, the one we're preparing to hand off the week of Jan 4. Bryce prefers it to the original mockup (Dec 30). It's in `prototypes/snooze-button.html` together with the new way to snooze, with controls for examples of different users and a Bricked phone. That's also what the shared link shows ([Off routines](https://claude.ai/artifact/6AjanYsV4ZeAq7Rz6yce4K)). `explorations/off-routines.html` is the version before that. The flow is in Paper ([Flow](https://app.paper.design/file/01MB43528BEPAK4BJ879CYJQ8W/Pa1)), along with every round and why ([Iteration 1](https://app.paper.design/file/01MB43528BEPAK4BJ879CYJQ8W/Pa2)). They replace the prototype's screen map. Earlier rounds: `explorations/off-routines-two-directions.html` (quiet line and turned-off group) and `explorations/off-routines-three-directions.html` (those two and the one-time sheet).

- **Quiet line.** Opens a sheet. Bryce's mockup with clearer words: say they're off, and that the switch is gone. Smallest change to the page. Leaves people to notice the line.
- **Turned-off group.** Off routines stay on the page. A "Turned off" group under the running ones: faded cards, one line on why, and "Turn on" on each. People see their own routines, so nothing looks deleted. Closest to PJ's second idea. Longer page for people with many.
- ~~**One-time sheet.**~~ Dropped by Vivian, Dec 29. A sheet that opened by itself on the first visit after the update.

## Already decided

By the team:
- No snooze longer than 7 days for now ("strongly leaning", Bryce, Dec 28).

By Vivian and Bryce, squad check-in, Dec 30:
- The copy says snooze replaces the on/off switch, then to turn routines on by a date to keep them.
- The date stays on the Routines page. The reasons for the change go behind an info icon, so only people who want them see them.
- Delete still offers snooze, but isn't the only way in.
- ~~People can snooze one routine from inside it, not from the Routines page.~~ Replaced the same day, see "Snoozing" below.
- An icon hints that the group is going away: an hourglass, not a clock (clocks mean other things in the app) and not an alert.

By Vivian, Dec 30:
- Turned-off routines are phased out for certain. Keeping them for good was considered and dropped.

"Why the switch is gone" sheet, from Bryce's notes, Dec 30:
- Each point has an icon on the left, laid out like the Brick Night setup tips. The third uses the snooze button's own icon.
- It opens with "Habits stick better without it", then the test result in words: "In our study, more people were still using their routines a week later." No numbers in the copy (Vivian): the app doesn't usually show them. Bryce suggested something like more consistent digital health improvement, but the test showed no clear change in hours Bricked.
- The title makes the point and the line under it adds something new: the test result, what snooze does differently, how to use it.
- Bryce hasn't seen the wording yet.

Snoozing, by Vivian and Bryce, Dec 30: **pick on the page**, in `prototypes/snooze-button.html`. Wireframes: [Iteration 2](https://app.paper.design/file/01MB43528BEPAK4BJ879CYJQ8W/Pa3).
- The snooze button at the top right of Routines is the way in. The cards become the choices, all picked to start, so people tap any they want to keep running. "None" at the top right clears them.
- Lengths sit at the bottom with 1 hour already picked, and a Snooze button starts it. An earlier version started as soon as a length was tapped, but it looked like there was no next step.
- All routines for an hour takes 2 taps. Just one of three takes 4 (None, the card, Snooze). A day or week adds one. With only one routine it's always 2 or 3.
- Why: people pick from their own cards, with the times in view.
- No checkboxes: a picked card is lighter with an outline, the same as a picked length. Nothing shifts when picking starts. Checkboxes were tried and dropped, since they pushed the text over.
- Inside a routine there's only Save and Delete again.
- Design for one to three routines and make sure eight still works: about 95% of iPhone users with a routine on have three or fewer (Snowflake, Dec 30).
- Dropped: picking in a sheet (`explorations/snooze-button-two-directions.html`), and Snooze under Save inside a routine (three stacked buttons, `explorations/off-routines.html`). Older placements: `explorations/off-routines-snooze-top-left.html` and `explorations/off-routines-snooze-four-buttons.html`.

By Vivian, Dec 29:
- The copy gives the date ("by Feb 3"). "30 days" and a day countdown were both tried and dropped.

In Bryce's mockup, still open to change:
- Say "snooze", not "pause".
- Nothing opens by itself, and there's no last reminder before Feb 3.

## Open questions

- What happens to turned-off routines after Feb 3: deleted, or hidden? The page only hints at it ("To keep these, turn them on by Feb 3"). If they're deleted, say so on the page, since 3 of the 6 complaints came from people who thought Brick had deleted their routines.
- Does Feb 3 still work if the rollout moves, or for people who update late? Someone who updates on Feb 1 gets two days.
- What happens when someone already has 8 running and wants one back?
- Turning on a routine whose time is now: does it Brick right away?
- Can people turn one back on while Bricked? Routines can't be edited then.
- Brick Night: the off windows need the same treatment. The mockup shows only Brick routines.
- Does the line or group show for people whose routines are all off? They're the most likely to think everything was deleted.
- Without checkboxes, do people see they can unpick a card? Ask someone to snooze only Bedtime and watch.
- Picking cards on the page is new to the app. How much work is it? To confirm with Mark.
- People are used to going to the card to turn a routine off. Will they find the snooze button in the corner?
- The "Overlapping schedules" banner still says "If both are on" and "If multiple are on", which needs new words once there's no switch.
- The app has no hourglass icon. The one in the prototype is drawn to match the app's clock and needs adding to the design system.
- Android: the test was iOS only.
