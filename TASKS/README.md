# Project task system

The official task board is Markdown cards under `TASKS/KANBAN/`. The `software-factory` skill owns workflow guidance alongside project constraints in `AGENTS.md`; this guide defines local folders and card conventions. Keep root `BACKLOG.md` for lightweight quick capture using plain bullets. When an idea is safely captured in an official card, remove it from the backlog rather than checking it off. Existing historical capture records need not be bulk-converted.

## Card conventions

- Each Markdown card is a task, so the folder defines membership; do not require a `type` property for discovery.
- Use the plugin's status values: `triage`, `backlog`, `in_progress`, `retrospective`, `done`, `blocked`, and `ongoing`. `demo_vault/.obsidian/plugins/obsidian-kanban-board/status-config.json` configures these columns for local QA. Optional `has_ongoing_row: true` presents `ongoing` horizontally instead; otherwise it is discovered as a normal column. See README.md and the local task skill for configuration.
- Include `status`, `board_order`, `created`, `touched`, and `status_history` frontmatter. Use optional `tags` and `source_issue` when useful. Preserve unrelated metadata. Update `touched` when editing a card and append status history only when changing status.
- Use status `blocked` and state the reason and needed decision/prerequisite in the card body. The current board does not yet provide native dependency/subtask fields or comments; record these visibly in Markdown until implemented.
- Keep desired outcome, observable acceptance criteria, and an actionable checklist in each selected task. Link its exact current artifact directory immediately when planning begins.

## Artifact lifecycle

1. Plan in undated `TASKS/PLANNING/<task>/`, with `brainstorm.md` and `todos.md` copied from the factory templates. Record substantial Q&A in the brainstorm; leave the execution template unchanged until the user explicitly indicates brainstorming is complete, then populate the agreed checklist and verification plan.
2. At dispatch, move the directory to `TASKS/WIP/YYYY-MM-DD-<task>/`, using the actual local dispatch date. Update document headers and the card's links; commit before default worktree provisioning. Keep card filenames, branch names, and worktree names undated.
3. Workers maintain `todos.md` and visible progress/blockers in the shared checkout. Implement thin end-to-end slices using TDD where practical.
4. Run agreed tests/build and independently verify the product using the affordances in `AGENTS.md`. Product verification is mandatory; a user walkthrough is optional. Offer one for large tasks; if requested, record its approval gate and wait for explicit approval before integration. Report unavailable verification as a blocker, not as passing QA.
5. On completion, record `outcome.md` with verification evidence and reproducible hands-on setup, usage, inspection, and stop instructions. Move the artifacts to `TASKS/COMPLETE/YYYY-MM-DD-<task>/`, retaining the dispatch-date prefix, and archive the card from `TASKS/KANBAN/` into that directory. Update status and all affected paths/links while preserving managed frontmatter.

Use the skill's default orchestrator-provisioned worktrees unless the user explicitly directs otherwise. Keep task state visible from the main checkout. Do not invent dispatch dates or bulk-migrate historical records.

## Existing task and pending decisions

- `TASKS/KANBAN/Document current architecture.md` links the existing `TASKS/WIP/2026-09-24-document-current-architecture/` directory. Its execution checklist is now named `todos.md`; only the filename/link was normalized. Preserve that directory name without asserting a newly verified dispatch date. The draft still awaits owner review; historical shared-checkout and QA decisions remain recorded, not retroactively rewritten. Current worker liveness is unverified.
- WebMCP remains pending: decide whether any agent-facing workflows are desired and establish Obsidian-hosted runtime/discovery feasibility, contracts, permissions, sensitive-action confirmation, and verification before implementing anything. This is a React plugin hosted by Obsidian, not automatically a standalone browser frontend.
- AppleScript/SDEF is not inherently a plugin capability. Host-level scripting scope, if desired, remains a separate pending decision; no scripting surface is authorized here.
- This workflow-documentation maintenance pass was explicitly authorized in the existing checkout, without new task scaffolding or live-app execution; no product behavior changed.

The local card skill is `.agents/skills/obsidian-kanban-board/SKILL.md`; use it for safe Markdown/frontmatter operations. Current factory references are `references/quality-assurance.md` and `references/how-we-build/{web-frontend,backend-service,native-app,mac-applications}.md` relative to `.agents/skills/software-factory/`; select only guidance applicable to this plugin.
