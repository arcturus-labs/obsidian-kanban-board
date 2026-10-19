# Repository guidance

## Product and architecture

- Read `PRODUCT/README.md` for the product goal and invariants, and `ARCHITECTURE/README.md` for the current implementation map.
- Follow the local `.agents/skills/obsidian-kanban-board/SKILL.md` when operating on task cards. The official project task board is `TASKS/KANBAN/`; see `TASKS/README.md` for the artifact lifecycle and local card conventions.
- `BACKLOG.md` is quick capture, not the official task board. Promote selected items to official cards, then remove the captured idea from the backlog rather than checking it off.
- Task Markdown is the source of truth. Preserve unrelated frontmatter and keep visible task status, rationale/blockers, checklists, and outcome links current.

## Engineering practices

- Prefer TDD where practical, and use thin vertical tracer-bullet slices: implement one user-visible product chunk through all relevant layers before broadening scope. Do not build whole lower/service/API layers before validating an end-to-end slice. Change this only when dependencies or the user require it.
- Confirm substantial product, scope, and architecture choices with the user before implementation. Break work into bounded tasks with observable acceptance criteria.
- Keep tests and task checklists in sync. Add useful, appropriately scoped logs that help diagnose failures; never log secrets.
- The `software-factory` skill owns workflow guidance (planning, task tracking, delegation, worktrees, and integration) alongside this project's substantive constraints. Default to orchestrator-provisioned task worktrees unless the user explicitly directs another workflow; preserve unrelated changes and keep task state and planning artifacts visible from the main checkout.
- Keep `.agents/skills/software-factory` symlinked and gitignored, not vendored. Commit skill changes in the repository where the skill actually lives, not here.

## Structure

- `src/`: TypeScript/React plugin implementation and tests.
- `TASKS/KANBAN/`: official task cards; `TASKS/PLANNING/<task>/`: undated planning; `TASKS/WIP/YYYY-MM-DD-<task>/`: dispatched work; `TASKS/COMPLETE/YYYY-MM-DD-<task>/`: completed artifacts and archived cards, retaining the dispatch date.
- `PRODUCT/`, `ARCHITECTURE/`: product invariants and implementation/design documentation.
- `demo_vault/`: local Obsidian demo vault and representative QA environment. Its plugin entry files link to this repository's build outputs; keep its vault-specific settings and sample notes inside the vault.
- `.agents/skills/software-factory/`: reusable factory workflow. `.agents/skills/obsidian-kanban-board/`: task-card operating instructions.

## Commands

- Build: `npm run build`
- Tests: `npm test`
- Watch build: `npm run dev`

## Harness and delegation

- Pi is the coordinating harness. The user has authorized use of Pi subagents for this project. Follow the installed `pi-subagents` skill for delegation and lifecycle details.
- Limit concurrency to three work items. Do not spawn subworkers unless the user explicitly approves them for the work at hand.
- The orchestrator retains user communication, planning, arbitration, and final acceptance. Give workers bounded briefs and isolated write scopes; keep task state and progress visible in the shared checkout. Never rely on a worker transcript as the only record.
- Use async/background workers by default where appropriate; inspect their completion and results. Do not claim restart recovery, steering, or other harness capabilities without testing them.

## Product QA — required

- Independent product verification is mandatory; unit/integration tests and a successful build are not, by themselves, product QA. A user-attended walkthrough is optional (offer one for large tasks); when requested, record an explicit approval gate before integration.
- Use `demo_vault/` to exercise the plugin in Obsidian. Build the repo, open `demo_vault` as a vault, enable **Obsidian Kanban Board** if needed, then open the board via the ribbon or command. The vault includes sample task notes and a configured task folder.
- For UI or task workflow changes, independently exercise representative interactions in the running plugin and verify the Markdown/frontmatter result on disk. Capture the app window for visual changes when practical.
- If Obsidian cannot be launched or a relevant interaction cannot be independently verified, report that limitation; do not present tests as a substitute.

## Spoken progress reports

On macOS, only the orchestrator uses `say`, never workers. After roughly ten internal tool/thinking turns since the latest user message, speak a short status phrase; space further updates similarly, with a new user message resetting the interval. Also announce completed workers and blockers the orchestrator cannot resolve. Use `say "<repo short name>: <brief status>"`, not lengthy narration. Honor an explicit user instruction to remain silent.
