# Plugin

**Purpose:** Obsidian integration and Markdown task operations.

**Code:** `RookKanbanBoardPlugin` in `src/main.tsx`.

**Technology:** TypeScript + Obsidian Plugin API; vault Markdown is the task store, with no separate database.

## Responsibilities

- Plugin lifecycle; view, command, ribbon, settings registration.
- Task-folder and status configuration.
- Task discovery, status/order normalization, frontmatter persistence.
- Vault/metadata change notifications.

## Important API

- `onload()` → load configuration; register UI entry points and change listeners.
- `getTasks()` → `TaskItem[]` projection from configured folder; missing order may be written during discovery.
- `createTask(input)` → create a Markdown task using optional folder template.
- `moveTask(file, destination)` → persist order; on status change also update history and `touched`.
- `deleteTask(file)` → delete backing note.

## Data schemas

- **Task note:** filename/basename is title; YAML fields include `status`, `board_order`, `created`, `touched`, `source_issue`, `tags`, `status_history`. Plugin writes `type: task`; discovery is folder-based.
- **Plugin settings:** `tasksFolder`; fallback `statuses` list.
- **Column config:** plugin-local `status-config.json` `{ "statuses": string[], "has_ongoing_row"?: boolean }`; absent/false disables the horizontal row. All status saves retain the flag.
- **Ongoing projection:** ordinary `status: ongoing` and `board_order`; when enabled, discovery/ensure do not add it as a column, and `getColumnStatuses()` omits it from vertical presentation even if configured. Default creation/missing-status fallback uses the first vertical status, not the horizontal lane. When disabled, ongoing uses unchanged unknown-status discovery.
- **Disclosure:** `loadOngoingExpanded`/`saveOngoingExpanded` keep initially closed UI state per vault/device, outside synced settings. Guarded App local-storage helpers (1.8.7+) fall back to browser localStorage namespaced by plugin ID and the adapter's vault resource path for 1.6 compatibility. Storage failures do not break the UI.
- **`TaskItem`:** in-memory subset of note path/title and selected status/order/date/issue/tag/history fields.

## Type hierarchy

- `RookKanbanBoardPlugin extends Plugin` (Obsidian).

## Boundaries

- Obsidian `vault`, `metadataCache`, `fileManager.processFrontMatter` provide storage and change APIs.
- Template parsing/serialization: [Task templates](./task-templates.md).
- Board presentation: [Board](./board.md).
