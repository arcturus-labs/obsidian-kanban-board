---
type: task
status: triage
board_order: 1000
created: YYYY-MM-DD
touched: YYYY-MM-DD
source_issue:
tags: []
status_history:
  - "YYYY-MM-DD | created -> triage"
---
# Task title

## Desired outcome

Describe the user-visible result and why it matters.

## Acceptance criteria

- [ ] State observable outcomes.

## Planning artifacts

Planning directory: <exact TASKS/PLANNING/<task>/ path; link immediately when planning begins, update at dispatch and completion>

## Checklist

- [ ] Orchestrator: create brainstorm.md and todos.md in undated TASKS/PLANNING/<task>/; clarify scope and verification with the user.
- [ ] After the user explicitly finishes brainstorming, populate todos.md with agreed vertical slices and acceptance criteria.
- [ ] At dispatch, move artifacts to TASKS/WIP/YYYY-MM-DD-<task>/ using the actual dispatch date; update links/headers and commit before default worktree provisioning.
- [ ] Implement the agreed end-to-end slices and keep todos.md and shared task state current.
- [ ] Run relevant tests/build and independently verify the product using AGENTS.md QA affordances.
- [ ] If a user walkthrough is requested, prepare reproducible steps and obtain explicit approval before integration.
- [ ] Record outcome.md, evidence, and hands-on usage instructions; move artifacts and this card to TASKS/COMPLETE/YYYY-MM-DD-<task>/ retaining the dispatch date, updating status and links.

## Notes / activity

Record decisions, blockers, and links here. Keep blocker rationale visible.
