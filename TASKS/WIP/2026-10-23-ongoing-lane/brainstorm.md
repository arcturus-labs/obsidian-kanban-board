# Brainstorm: Ongoing lane

Official task: [Add ongoing lane](../../KANBAN/Add%20ongoing%20lane.md)
Planning directory: `TASKS/WIP/2026-10-23-ongoing-lane/`
Execution plan: [todos.md](./todos.md)
Status: approved for implementation; pending product QA and explicit walkthrough approval

Orchestrator: gather initial details, inspect relevant code, and append numbered Q&A rounds at the end. User: answer questions inline. Preserve prior rounds, user wording, and unresolved concerns; a messy chronological record is fine. Load the applicable how-we-build references for codebase-specific planning decisions. Continue until both parties agree implementation can proceed in isolation, then populate todos.md.

## Initial user details

The user wants a section below the search row and above all columns. It is folded/actually invisible by default, with a toggle button to the right of the tag selector. It holds tasks that will remain in progress for a long time, rather than only immediate in-progress work. After considering names, the user selected **Ongoing**.

Cards look and behave exactly like existing cards and represent the same kind of Markdown notes. They run left-to-right, can be reordered horizontally, and the section scrolls horizontally. Cards can be dragged both from this section into the columns and from the columns into this section. The user described it as effectively a new named column presented across the top.

Earlier assistant suggestions about counts, reset-on-open, filtering, creation, built-in configuration, and status modeling were made without repository inspection and were not approved by the user. Do not treat them as settled requirements.

## Repository findings and proposed foundation

Read AGENTS.md, PRODUCT/, ARCHITECTURE/, TASKS/README.md, the local task skill, factory SKILL.md and applicable orchestrator/task-management/harness/build/QA references, README.md, BACKLOG.md, src/main.tsx, styles.css, current creation tests, and demo status configuration.

- BoardApp and plugin task operations live in src/main.tsx; no separate server/store is involved.
- Each note has a single status. getTasks discovers unknown statuses and adds them to the configured vertical column list; ensureStatusExists is also called by createTask and moveTask. Simply introducing status ongoing would currently create a vertical Ongoing column, so horizontal presentation needs deliberate handling across discovery/configuration/rendering.
- Proposed model, matching the user's 'effectively a new column': status: ongoing, using existing board_order for left-to-right order. Transitions reuse moveTask and its status_history/touched behavior; same-status reordering retains current metadata semantics. No separate membership flag or duplicate cards is needed.
- Current column configuration is plugin-local status-config.json, with fallback settings.statuses. Empty columns can be removed. Decide how Ongoing relates to that configuration rather than silently making it a special unremovable column.
- Existing drop-location computation uses clientY and vertical card midpoints. The new row needs horizontal midpoint hit-testing and left/right drop indicators.
- Search/tag filtering, creation overlay/template, double-click note opening, deletion, and card styling already exist. Proposed reuse applies these equally to Ongoing; no new independent card semantics are needed.
- Current styling uses viewport-based column max-height; adding the row requires checking remaining vertical room in the real Obsidian view.
- BACKLOG.md separately captures dragging to off-screen columns while scrolling. Automatic drag-edge scrolling is not an existing implemented guarantee.
- Existing tests cover creation/templates, not board drag interactions. Add focused movement/order/discovery and UI coverage alongside independent Obsidian QA.

## Visual and verification approach (proposed)

Keep current card styling and density, a compact Ongoing header with the existing-style + creation action, and one non-wrapping row with a horizontal scrollbar. Show no section/header/empty gap while hidden. A self-contained HTML mockup based on existing styles should establish visual direction before implementation.

Independently operate the built plugin in demo_vault: toggle, create, filter, reorder, move both directions, open a note, and inspect persisted status/board_order/history and unchanged unrelated frontmatter. Verify empty and overflow layouts and capture the app window. Tests/build do not substitute for this. Any unavailable interaction is reported as a limitation/blocker. No WebMCP or host scripting surface is part of this task.

## Round 1 — High-level unresolved issues

1. **Question:** Should Ongoing be a built-in section available on every board, even when empty, or an optional status enabled through status-config.json like today's columns? Recommendation: built-in, with status: ongoing reserved for the top lane (never duplicated as a vertical column); ordinary status configuration otherwise stays unchanged.
   **Answer:**

2. **Question:** Does 'hidden by default' mean hidden every time a board view is reopened, or initially hidden but remember your last open/closed choice across reopening/restarts? Recommendation: hidden on each fresh board opening, retaining the toggle state during normal live refreshes.
   **Answer:**

3. **Question:** For dragging beyond the visible part of the row, is manual horizontal scrolling sufficient in the first version, or should dragging near its left/right edges automatically scroll it? Recommendation: include edge scrolling for the Ongoing row, but leave the separate backlog item about off-screen ordinary columns out of scope. The lane must be opened before dropping into it; the toolbar button is not a drop target unless requested.
   **Answer:**

4. **Question:** Any constraints on the proposed compact layout/card sizing, and would you like a user-attended Obsidian walkthrough with an explicit approval gate before integration? I will prepare a visual mockup for approval before implementation; independent plugin verification is required either way.
   **Answer:**

Planning remains open. Execution template is intentionally unchanged; no dispatch or implementation yet.

## Continued chat foundation — visibility memory and configuration

The user clarified that the section should remember its open/closed state, and asked whether web storage is available given the React/Obsidian host (and whether that host is Electron). They also proposed making the horizontal row configurable, e.g. `{has_ongoing_row: true}`, with configuration documented in the associated task skill.

Repository API check: installed Obsidian typings expose App.loadLocalStorage and App.saveLocalStorage, explicitly vault-specific and available since Obsidian 1.8.7. The manifest's advertised minimum must be checked before selecting these APIs without a compatibility fallback.

Proposed separation: status-config.json holds whether the feature exists; vault/device-local UI storage holds disclosure state, initially closed. Proposed disabled behavior: render existing ongoing tasks as a normal vertical status column, avoiding hidden/inaccessible tasks and preserving their status. User subsequently approved: when has_ongoing_row is true, ongoing is presented only in the horizontal row; when false or absent, ongoing behaves like any ordinary status and discovered ongoing tasks cause a vertical column to appear. All other unknown statuses retain existing automatic discovery/config-persistence behavior. Disabling the row neither hides tasks nor changes their metadata. Earlier Round 1 visibility recommendation is superseded by the user's memory requirement. Continue discussion in chat before formal file-based Q&A.

User approved opening the row before dragging cards into it. The toolbar button toggles visibility only and is not a drop target.

User approved automatic left/right edge scrolling during dragging, scoped to Ongoing rather than ordinary columns. They additionally require normal horizontal scrolling, including two-finger trackpad swipes on Mac. They explicitly requested remaining questions together in chat, not one at a time; honor this conversational workflow instead of requiring inline file answers.

## Chat answers — remaining behavior and approval gates

1. Filtering: user answered 'yup'; search and tags apply to Ongoing just like columns.
2. Actions: user answered 'sure', with the explicit layout constraint that the word Ongoing is vertically oriented at the left of the row, so it takes no more vertical space than the height of the card. Reuse + creation, double-click opening, and deletion. Place + in the left rail rather than adding a header above cards.
3. Layout: user answered 'sure' to existing card widths/styling in one non-wrapping row. The earlier proposed above-card header is superseded by the vertical left-side label.
4. Toggle count: user answered 'sure' to Ongoing (4), counting cards matching active filters.
5. Mockup: user requested a quick visual mockup before implementation. Approval pending.
6. Walkthrough: user requested hands-on Obsidian verification before integration. Explicit user approval is a required integration gate, in addition to independent product QA.

Created mockup.html. User approved it ('that's great') and explicitly requested starting the task ('lets get going with the task'). Brainstorming is complete; todos.md is now populated. All preceding unanswered template questions are superseded by the chat decisions below/above and this readiness agreement.

## Readiness agreement — 2026-10-23

Approved scope: configurable horizontal Ongoing row backed by ordinary status/order metadata, remembered vault/device-local disclosure state, same card/filter/create/open/delete behavior, filtered toggle count, ordinary trackpad scrolling and Ongoing-only drag-edge scrolling. Vertical label and + at the left keep row height to the cards plus normal padding/scrollbar. has_ongoing_row is opt-in (false when absent); disabled ongoing tasks remain discoverable as a vertical column. No WebMCP, new status model, global skill updates or ordinary-column scrolling changes.

Approved visual reference: [mockup.html](./mockup.html). Implementation validation: focused regression/UI tests, full suite/build/typecheck, independent real Obsidian demo_vault interaction and on-disk Markdown checks. User requested an actual-product walkthrough: explicit approval before integration is mandatory. User's approval to start authorizes task-scoped planning commits and isolated implementation, not merge before this gate or remote publication.
