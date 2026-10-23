# Obsidian Kanban Board

A React-based kanban board Obsidian plugin for managing task notes stored as markdown files in a folder.

![Obsidian](https://img.shields.io/badge/Obsidian-1.6.0%2B-7C3AED)

## Features

- **Kanban board** with drag-and-drop between status columns
- **Configurable statuses** — add, remove, and reorder columns
- **Optional Ongoing row** — long-running tasks in a collapsible horizontal lane
- **Tag filtering** and full-text search across tasks
- **Visual drag-and-drop** with drop indicators
- **Quick create** via modal overlay
- **Task metadata** stored as YAML frontmatter (status, board_order, tags, created, touched)

## Installation

### From this repo

```bash
cd /path/to/your/vault/.obsidian/plugins
git clone https://github.com/rookkeeper/obsidian-kanban-board.git
cd obsidian-kanban-board
npm install
npm run build
```

Then enable the plugin in Obsidian's Community Plugins settings.

### Manual

Download the latest release and extract into `<vault>/.obsidian/plugins/obsidian-kanban-board/`.

## Usage

1. Click the kanban ribbon icon or run the "Open Rook Kanban Board" command
2. Ensure you have markdown files in your `Tasks/` folder (configurable in settings)
3. Each task file should have YAML frontmatter with at minimum:

```yaml
---
type: task
status: backlog
---
```

4. Drag cards between columns to update status
5. Use the `+` button on each column to create new tasks

## Optional Ongoing row

Edit `<vault>/.obsidian/plugins/obsidian-kanban-board/status-config.json` and reload the plugin:

```json
{
  "statuses": ["backlog", "in_progress", "done"],
  "has_ongoing_row": true
}
```

`has_ongoing_row` defaults to `false` when absent. When enabled, notes with `status: ongoing` appear **only** in the horizontal row above the columns, even if `ongoing` is also in `statuses`. Other unknown statuses still become ordinary columns. When disabled, existing Ongoing notes are discovered as a normal vertical column; changing this setting does not modify task metadata.

The **Ongoing (count)** button to the right of the tag selector starts closed, then remembers your choice locally per vault/device (not synced plugin settings). Search and tags filter both the row and its count. Open the row before dropping cards into it; the button is not a drop target. Use the left-rail `+` to create a task, double-click to open its note, or `×` to delete it, just like any other card.

Cards use the same `board_order`, ascending left-to-right instead of top-to-bottom. Drag between the row and columns to change status; reorder within the row without adding a status-history entry or changing `touched`. Scroll horizontally with the scrollbar or a two-finger trackpad swipe. Drag near the row's left/right edges to scroll automatically; this does not add edge scrolling to ordinary columns.

Disclosure storage uses Obsidian's vault-local helpers when available and a namespaced browser-storage fallback on Obsidian 1.6; blocked storage leaves toggling usable but cannot retain the choice across reopening.

## Task template

To customize what new tasks look like, create a `_task_template.md` file in your tasks folder. It is a normal markdown note with optional YAML frontmatter plus a body, and it never appears on the board itself. The create dialog's description box is pre-filled with the template body, and creating a task with no description uses the template body as-is. A template with no YAML section is valid — the whole file becomes the starting body.

Example `_task_template.md`:

```markdown
---
priority: medium
tags:
  - triage
---

## Outcome

## Next step
```

When a task is created, your template is the base and the plugin fills in what the board needs:

- **Plugin-managed (always set by the plugin):** `type`, `status` (the column you created in), `board_order` (top of the column), `created`, `touched`, `status_history` (your template's history is kept and a `created -> <status>` entry is appended).
- **Merged:** `tags` combine the template's tags with any tags typed in the create dialog; `source_issue` keeps your template's value when present.
- **Passed through untouched:** any other frontmatter keys (like `priority` above).
- **Body:** the description typed in the dialog wins; otherwise the template body; otherwise a small builtin default.

If the template file is missing, creation works exactly as before. If its YAML is invalid, the plugin notifies you and falls back to defaults so creation never fails.

## Development

```bash
npm install
npm run dev     # watch mode for development
npm run build   # production build
```

## License

MIT
