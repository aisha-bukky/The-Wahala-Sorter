# Audit Summary

## Scope

Reviewed the `src/App.jsx` and `src/index.css` files for:

- vulnerabilities and security concerns
- performance traps
- accessibility misses
- software engineering principles and maintainability

## Findings

### Security

- No direct XSS or injection vulnerability was found in the current implementation.
- The app renders user input as plain text, and React escapes JSX automatically.
- The primary security concern remains if the app were later changed to render HTML from task content.

### Performance

- The current app size is small, and the existing state model is acceptable.
- I improved state updates by using `setData(prev => ...)` to avoid stale state bugs.
- `useCallback` was used for handlers to keep function stability as the app grows.

### Accessibility

- Added screen-reader-friendly labels for inputs and buttons.
- Added `type="button"` to icon-only buttons to prevent accidental form submission behavior.
- Added `aria-label`, `aria-labelledby`, and `aria-live` where appropriate.
- Added visible focus styles so keyboard users can see focus state.

### Usability & Maintainability

- Added local state persistence using `localStorage`, so tasks survive page reloads.
- Used a constants-based initial state setup for task inputs.
- Updated responsive CSS to support smaller screen widths.
- Avoided repeated manual object updates by using safer React state updater patterns.

## Files updated

- `src/App.jsx`
- `src/index.css`

## Why these fixes work

### Local storage persistence

Persisting `data` to `localStorage` means the app state is not lost on refresh. It improves user experience without changing the app's core logic.

### Accessibility enhancements

Labels, ARIA attributes, and focus styles make the app usable by keyboard and screen-reader users. These changes do not affect visual behavior for sighted users but greatly improve accessibility.

### Stable state updates

Using `setData(prev => ...)` avoids stale state issues when multiple updates happen quickly. This is important in React because state updates can be batched and may not apply immediately.

### Responsive layout

Responsive CSS ensures the board does not break on small screens and remains readable. That improves usability on phones and narrow browser windows.

## Notes

The app is now more robust and accessible while keeping the same visual design and interactions. Further improvements could include splitting `App.jsx` into smaller reusable components for better structure.
