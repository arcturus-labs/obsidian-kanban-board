# Ongoing lane — outcome

Completed 2026-10-23. Candidate: `d4cdc69a241383749a8ede799ff814311a40f5bc`. Local merge: `740bf6c39bf570f510051cfc60ad38c64424b3a9`. No push, release or publication.

## Delivered

Opt-in horizontal Ongoing lane (`has_ongoing_row: true` in plugin status-config.json), remembered disclosure, filtered count, shared card actions, horizontal ordering and lane-only drag-edge scrolling. Notes use ordinary `status: ongoing` and `board_order`. When disabled, ongoing notes remain accessible as an ordinary column. README, architecture/product docs and local task skill updated.

## Acceptance and evidence

User explicitly confirmed: “QA is done, I love it -ready to wrap it up”. This satisfies the requested walkthrough/approval gate and authorizes integration. User QA is reported as user verification, not retroactively attributed to an agent.

Candidate and merged-main checks: `npm test` (50/50), `npm run build`, `npx tsc --noEmit`, and `git diff --check` pass. Main dependencies refreshed with `npm ci`; an initial pre-refresh check ran the old 30-test suite and lacked Node typings, resolved by installing the merged lockfile. Existing npm audit reports 7 vulnerabilities (3 moderate, 2 high, 2 critical); dependency remediation was not included.

Independent closeout inspection used the running Obsidian demo_vault through its CLI eval surface: Ongoing was expanded and contained seven cards. A collapse/re-expand interaction was issued; its asynchronous result was not returned, so this is not claimed as a verified toggle assertion. Disk inspection found reordered board_order values (03: 4500; 02: 4750), status transition history on QA Ongoing 02, and retained `qa_marker: preserve-me`. These are observed persisted results, not a claim that this session independently performed every drag. The current board DOM had zero layout width, so no visual/trackpad conclusion is drawn from that inspection. Detailed independent-QA checklist items not evidenced remain unchecked. User's explicit QA completion is the final product acceptance; no new screenshot or comprehensive independent interaction replay is claimed.

## Reproduce / use / inspect / stop

1. At repository root run `npm ci && npm test && npm run build && npx tsc --noEmit`.
2. Open `demo_vault/` in Obsidian. Enable Obsidian Kanban Board and open its board using the ribbon or command palette.
3. Demo plugin `status-config.json` already has `has_ongoing_row: true`. On a fresh device disclosure begins hidden; existing local disclosure is remembered. Click Ongoing beside the tag selector to expand/collapse.
4. Use + in the left rail to create a card. Double-click to open its Markdown. Search/tag filters affect the count and lane. Drag cards within the row or between the row and columns; scroll the overflow horizontally.
5. Inspect `demo_vault/TASKS/KANBAN/QA Ongoing 02.md` and other QA notes for status, board_order, touched, status_history and retained unrelated metadata. Disable the flag to present ongoing cards vertically without changing their notes.
6. Stop by closing the board/vault or disabling the plugin. No server needs stopping.

Demo plugin main.js/styles.css symlinks were restored from the candidate worktree to the repository's main build outputs. Existing QA notes, status-config changes and Obsidian settings remain untouched and uncommitted; they were not silently deleted or bundled into the implementation commit.

## Archive and workspace

Official card, brainstorm, execution checklist, mockup and progress record are archived together in this directory. Historical WIP paths in chronological progress entries describe the dispatch location. Cleanup completed after the user's follow-up: verified the worktree clean, branch merged into main, and no matching worker process visible. Removed `.worktrees/ongoing-lane` with `git worktree remove` and deleted the merged `ongoing-lane` branch with `git branch -d`. Only the main worktree remains. The demo uses main build outputs.
