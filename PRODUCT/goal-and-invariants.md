# Goal and invariants

- **Goal:** Dependable, agent-friendly Kanban board for Markdown task notes, usable by people and agents.
- **Source of truth:** Task notes remain Markdown files; the board is an interface over those notes, not a separate task database.
- **Delivery principle:** Build thin vertical tracer-bullet slices, usually one user-visible product chunk through the relevant layers at a time.
- **Ongoing:** An opt-in horizontal presentation of ordinary `status: ongoing` tasks, never a second membership model or duplicate vertical column while enabled. Disabling it preserves notes and exposes them through ordinary status discovery. Disclosure is initially hidden and remembered locally per vault/device; ordinary filtering, card actions and Markdown movement/history semantics apply.
