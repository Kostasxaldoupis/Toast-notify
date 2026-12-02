# @kostasxaldoupis/toast-notify

Simple, GitHub-dark-themed toast notifications. Zero dependencies, ~8KB, fully typed.

<!-- ![preview](./preview.gif) — add a GIF later, then uncomment this line -->

## Features

- 🎨 GitHub dark palette (`#161b22` surface, `#30363d` border, colored left accent)
- 🧩 Inline SVG icons (Octicons) on the left, color-matched per type
- 📐 6 positions: top/bottom × left/center/right
- ⏱️ Auto-dismiss with hover-pause, or persistent (`duration: 0`)
- ♿ Accessible: `role="status"` / `role="alert"`, `aria-live`, labeled dismiss button
- 📱 Responsive: collapses to full-width centered on narrow screens
- 🪶 Zero runtime dependencies
- 📦 Ships CJS + ESM + types

## Install

```bash
npm i @kostasxaldoupis/toast-notify
```

## Usage

```ts
import { toast } from '@kostasxaldoupis/toast-notify';

// Basic
toast('Saved!', 'success');
toast('Failed to push', 'error');
toast('Rate limit approaching', 'warning');
toast('3 updates available', 'info');

// With options
toast('Deploying…', 'info', {
  position: 'bottom-center',
  duration: 5000,
  dismissible: true,
});

// Persistent (until closed)
toast('Action required', 'warning', { duration: 0 });

// Manual dismissal
const dismiss = toast('Uploading…', 'info', { duration: 0 });
uploadFile().then(dismiss);
```

## API

### `toast(message, type?, options?)`

| Param | Type | Default | Description |
|---|---|---|---|
| `message` | `string` | — | The toast text |
| `type` | `'success' \| 'error' \| 'info' \| 'warning'` | `'info'` | Color + icon |
| `options.duration` | `number` | `3000` | Milliseconds before auto-dismiss; `0` = persistent |
| `options.position` | `ToastPosition` | `'top-right'` | See positions below |
| `options.dismissible` | `boolean` | `true` | Show the close (×) button |

**Returns:** `() => void` — a function that dismisses the toast immediately.

### Types

```ts
type ToastType = 'success' | 'error' | 'info' | 'warning';

type ToastPosition =
  | 'top-left'    | 'top-center'    | 'top-right'
  | 'bottom-left' | 'bottom-center' | 'bottom-right';
```

### Positions

| | | |
|---|---|---|
| `top-left` | `top-center` | `top-right` *(default)* |
| `bottom-left` | `bottom-center` | `bottom-right` |

Toasts stack away from the screen edge: top positions stack downward, bottom positions stack upward (newest closest to the edge).

## Behavior

- **Hover** pauses the auto-dismiss timer; leaving resumes with a 1s grace period.
- **Close button** (when `dismissible`) removes the toast immediately.
- **`duration: 0`** shows the toast indefinitely until dismissed manually.
- **Narrow screens** (<480px): all horizontal positions collapse to a centered full-width toast.

## Accessibility

- Errors use `role="alert"` + `aria-live="assertive"`.
- Other types use `role="status"` + `aria-live="polite"`.
- The close button has `aria-label="Dismiss"`.

## Browser support

Modern evergreen browsers (Chrome, Firefox, Safari, Edge). Requires `Map`, `requestAnimationFrame`, and CSS `transition`. No IE support.

## License

MIT © Kostas Xaldoupis