# Cross-Check Audit: Additional Findings

This document lists issues and improvement opportunities in `src/App.jsx` that were not covered in the previous audit.

---

## 1. Potential stale closure in onDragEnd
- `onDragEnd` uses the `data` state from its closure and is memoized with `[data]`. If state updates happen rapidly, this can cause subtle bugs (e.g., two drag events in quick succession).
- **Recommendation:** Use the functional form of `setData` everywhere inside `onDragEnd` to always work with the latest state.

## 2. No error handling for corrupted localStorage
- If localStorage contains invalid JSON, the app silently falls back to the initial state. This could cause users to lose all their tasks without warning.
- **Recommendation:** Consider showing a warning or backup option if parsing fails.

## 3. No input length or content validation
- Tasks can be created with very long or problematic content (e.g., thousands of characters, only whitespace after trim). This can break the UI or degrade performance.
- **Recommendation:** Limit input length and filter out empty/whitespace-only tasks.

## 4. No keyboard shortcut for adding tasks
- While pressing Enter adds a task, there is no keyboard shortcut for focusing the input or quickly switching columns.
- **Recommendation:** Add keyboard shortcuts for improved accessibility and UX.

## 5. No undo for task deletion
- Deleting a task is immediate and irreversible. There is no way to recover from accidental deletion.
- **Recommendation:** Add an undo feature or a confirmation dialog for deletions.

## 6. No unique constraint on task IDs
- `uuidv4()` is used for task IDs, but there is no check for duplicates. While collisions are extremely rare, there is no explicit handling.
- **Recommendation:** Optionally check for duplicate IDs before adding a new task for extra robustness.

---

These are not critical bugs, but addressing them would further improve robustness, user experience, and maintainability.