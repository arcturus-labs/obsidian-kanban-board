---
type: task
status: triage
board_order: 1000
created: 2026-10-23
touched: 2026-10-23
tags: [ui]
status_history:
  - "2026-10-23 | created -> triage"
---
# Add ongoing lane

## Desired outcome

Provide a hidden-by-default Ongoing section below the search/tag toolbar and above the status columns for long-running tasks. A button to the right of the tag selector reveals/hides it. It acts like a horizontal status column, using the same Markdown-backed cards and normal card interactions.

## Acceptance criteria (foundation; pending planning agreement)

- [ ] Ongoing starts hidden and can be toggled with the toolbar button.
- [ ] Expanded section shows the same cards in a single horizontally scrollable row above the columns.
- [ ] Cards can move between Ongoing and ordinary columns and reorder left-to-right within Ongoing.
- [ ] Card movement and ordering persist to Markdown with existing metadata/history semantics.
- [x] Resolve configuration, visibility lifetime, scrolling behavior, and visual direction in planning. ~ Opt-in has_ongoing_row; vault/device-local disclosure memory; normal and drag-edge horizontal scrolling; approved mockup with vertical left label and +.
- [ ] Apply ordinary search/tags/card actions and show filtered count on toggle.
- [ ] Obtain explicit user approval after real Obsidian walkthrough before integration.
- [ ] Tests/build and independent running-plugin verification in demo_vault cover the agreed journeys and on-disk results.

## Planning artifacts

Planning directory: [TASKS/WIP/2026-10-23-ongoing-lane/](../WIP/2026-10-23-ongoing-lane/)

## Checklist

- [x] Clarify requirements in brainstorm.md and agree visual direction.
- [x] After explicit brainstorming completion, populate todos.md.
- [ ] Dispatch via the factory workflow in an orchestrator-provisioned worktree.
- [ ] Implement, test, independently verify in Obsidian, and document outcomes.

## Notes / activity

2026-10-23: User approved mockup and requested implementation. Agreed requirements recorded in brainstorm.md and todos.md; dispatch in preparation. Worktree/worker identity and progress will be recorded in WIP progress.md. No integration until user walkthrough approval.
