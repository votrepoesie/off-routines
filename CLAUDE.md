# Off Routines prototypes

Ideas and HTML prototypes for Off Routines: what happens to routines that are already off when Brick removes the on/off switch from routines for everyone on iOS. Plain HTML, CSS and JS: open a file in a browser. No build step.

**Read `brief.md` before designing anything.** It holds the goal, the assumptions we're working from, and what's already decided.

Set up the same way as `/Users/vivian/Documents/location-based-bricking`, `/Users/vivian/Documents/drift-rescue` and `/Users/vivian/Documents/take-back-your-time`. Look there for working examples of every pattern below.

## Folders

| Folder | What goes in it |
|---|---|
| `prototypes/` | Current work, one file per screen or flow |
| `explorations/` | Option boards and early rounds, kept for reference and no longer updated |
| `reference/` | Screens rebuilt from the app as it is today, the starting point for prototypes |
| `assets/` | Images and icons, one folder per app screen (`assets/home/`, `assets/settings/`), plus `assets/fonts/` |

- Every page sits one folder deep, so it reaches assets as `../assets/<screen>/<file>`.
- Name files after the screen or flow, lowercase with hyphens (`home.html`, `routine-sheet.html`). No project prefix: the repo already says it.
- When a prototype is superseded, move it to `explorations/` with `git mv` rather than deleting it.
- The other projects already have app images in their `assets/`. Copy what you need instead of linking across projects, so each project shares on its own.

## The iOS app is the visual foundation

The app is at `/Users/vivian/Documents/app-apple` (GitHub `Brick-LLC/app-apple`). It is read only: never edit, commit or switch branches there. The checkout may be on a feature branch, so read `origin/main` with `git show "origin/main:<path>"` (keep the quotes) instead of the working tree.

- Tokens: `Modules/DesignSystem/Source/Semantics/` (colors, type, spacing, radius)
- Components: `Modules/DesignSystem/Source/Components/`
- Screens: `App/Source/Views/<Screen>/`
- Images: copy what a page needs into `assets/<screen>/`, and note the app file it came from in a comment next to where it is used.

Reused app components match the code exactly. New designs are left alone. Run `/ds-code-sync` only on the pieces named.

## Where this touches the app

Checked against `origin/main` at `2b4398af` (Dec 22, 2026).

- **Flags:** `ios-schedule-enabled-switch-removed` removes the switch, and only works with `ios-routines-redesign` on. `ios-schedule-snooze-offer` offers snooze when someone turns a routine off. See `App/Source/FeatureFlags/FeatureFlagControlling+Routines.swift`.
- **What hides off routines:** `App/Source/Extensions/Schema/Schedule+ShownInApp.swift`
- **Routines screen:** `App/Source/Views/RoutinesViewV2/`: `ClassicRoutinesSection` and `ClassicRoutineCard` for Brick, `BeaconRoutinesSection` for Brick Night, `RoutineSectionEmptyState` when there are none.
- **Snooze:** `App/Source/Views/RoutinesViewV2/Snooze/`. An HTML rebuild is at `/Users/vivian/Documents/take-back-your-time/reference/snooze.html`.
- **Editing a routine:** `App/Source/Views/ManageScheduleFlow/`
- **Routine limits, which count hidden routines:** `App/Source/Actions/Schedule/RemoveExcessSchedulesAction.swift`

## Working here

- New phone prototypes use `/proto-layout`: a controls sidebar with the phone centered in the rest of the window.
- Commit straight to `main`, no branches, and only when asked. Never push.
- Commits are the version history of the design. Say what changed in the design or the spec, and why, in plain words: options added or dropped, copy, decisions. Leave out code details.
- No Claude artifacts by default. `/share` publishes a page and `/update` refreshes it at the same link.
- Copy: no orphans. Join the last two words with `&nbsp;` in HTML or `\u00a0` in JS strings.
- Tentative or conditional states use the same color faded or desaturated, never outlines, dashes or stripes.
- Motion: `/brick-motion` for Brick's own motion; the animation skills in `.claude/skills/` for general UI.
