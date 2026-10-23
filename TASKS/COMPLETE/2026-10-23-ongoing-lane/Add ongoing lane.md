---
type: task
status: done
board_order: 1000
created: 2026-10-23
touched: 2026-10-23
tags: [ui]
status_history:
  - "2026-10-23 | created -> triage"
  - "2026-10-23 | triage -> done"
---
# Add ongoing lane

## Desired outcome

Provide a hidden-by-default Ongoing section below the search/tag toolbar and above the status columns for long-running tasks. A button to the right of the tag selector reveals/hides it. It acts like a horizontal status column, using the same Markdown-backed cards and normal card interactions.

## Acceptance criteria (approved; completion evidence in outcome.md)

- [x] Ongoing starts hidden and can be toggled with the toolbar button.
- [x] Expanded section shows the same cards in a single horizontally scrollable row above the columns.
- [x] Cards can move between Ongoing and ordinary columns and reorder left-to-right within Ongoing.
- [x] Card movement and ordering persist to Markdown with existing metadata/history semantics.
- [x] Resolve configuration, visibility lifetime, scrolling behavior, and visual direction in planning. ~ Opt-in has_ongoing_row; vault/device-local disclosure memory; normal and drag-edge horizontal scrolling; approved mockup with vertical left label and +.
- [x] Apply ordinary search/tags/card actions and show filtered count on toggle.
- [x] Obtain explicit user approval after real Obsidian walkthrough before integration.
- [x] Tests/build pass; user confirmed product QA complete. Independent running-plugin/disk observations and remaining coverage limitations are recorded in outcome.md.

## Planning artifacts

Completed artifacts: [outcome.md](./outcome.md). Planning and execution records are archived in this directory.

## Checklist

- [x] Clarify requirements in brainstorm.md and agree visual direction.
- [x] After explicit brainstorming completion, populate todos.md.
- [x] Dispatch via the factory workflow in an orchestrator-provisioned worktree.
- [x] Implement, test, record running-plugin observations and user QA approval, and document outcomes with verification limitations.

## Notes / activity

2026-10-23: User approved mockup and implementation, then confirmed: “QA is done, I love it -ready to wrap it up”. Approval gate cleared; merged locally. See outcome.md for validation, QA evidence and limitations. Acceptance checkboxes reflect implementation evidence and user QA approval; outcome.md is the final acceptance record.
