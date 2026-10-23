# Board

**Purpose:** Kanban presentation and task interactions.

**Code:** `RookKanbanBoardView`, `BoardApp` in `src/main.tsx`.

**Technology:** React mounted inside Obsidian's workspace view; browser drag/drop for card movement.

## Responsibilities

- Mount and render status columns/cards, optional horizontal Ongoing row and task-creation overlay.
- Load task projections; filter by text/tags; group by status.
- Translate UI actions into plugin operations.

## Important interface

- `BoardApp({ plugin })` → board UI; reads task/status projections and calls plugin create/move/delete operations.
- Shared card markup/actions serve both columns and Ongoing. Drag/drop provides file path and filtered visible target neighbors to `moveTask`; double-click opens the Markdown note.
- `getDropLocation` uses vertical card midpoints for columns and horizontal midpoints for Ongoing, excluding the dragged card. Row indicators are left/right; native overflow handles horizontal scrollbar/trackpad input.
- Ongoing-only drag-edge scrolling recomputes drop neighbors as the row scrolls; its interval is stopped on row leave, drop, drag end, collapse and unmount. The toolbar toggle is not a drop target.
- The vertical left rail holds the label and + without an above-card header. Columns flex into remaining view height; constrained views retain scrollable column bodies and an outer vertical fallback.

## Type hierarchy

- `RookKanbanBoardView extends ItemView` (Obsidian), owns React root lifecycle.
- Extension pattern: implement/subclass `ItemView`, then register the view with the plugin. `BoardApp` is a React function component, not a subclass.

## Boundary

- Transient UI state: query, tag, drag target, task draft. Ongoing disclosure is restored/persisted through the plugin's vault/device-local storage methods.
- Persistence/configuration: [Plugin](./plugin.md).
