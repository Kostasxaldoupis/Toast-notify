export type ToastType = "success" | "error" | "info" | "warning";

export type ToastPosition =
  | "top-left"
  | "top-center"
  | "top-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";

export interface ToastOptions {
  /** Auto-dismiss delay in ms. Pass 0 to keep the toast until dismissed. */
  duration?: number;
  position?: ToastPosition;
  dismissible?: boolean;
  /** Runs once when the toast is removed, however it was dismissed. */
  onDismiss?: () => void;
}

export type DismissFn = () => void;

// Octicons (MIT)
const ICONS: Record<ToastType, string> = {
  success: `<svg viewBox="0 0 16 16" fill="currentColor"><path d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.75.75 0 0 1 1.06-1.06L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z"/></svg>`,
  error: `<svg viewBox="0 0 16 16" fill="currentColor"><path d="M3.72 3.72a.75.75 0 0 1 1.06 0L8 6.94l3.22-3.22a.75.75 0 1 1 1.06 1.06L9.06 8l3.22 3.22a.75.75 0 1 1-1.06 1.06L8 9.06l-3.22 3.22a.75.75 0 0 1-1.06-1.06L6.94 8 3.72 4.78a.75.75 0 0 1 0-1.06Z"/></svg>`,
  warning: `<svg viewBox="0 0 16 16" fill="currentColor"><path d="M6.457 1.047c.659-1.234 2.427-1.234 3.086 0l6.082 11.378A1.75 1.75 0 0 1 14.082 15H1.918a1.75 1.75 0 0 1-1.543-2.575Zm1.763.707a.25.25 0 0 0-.44 0L1.698 13.132a.25.25 0 0 0 .22.368h12.164a.25.25 0 0 0 .22-.368Zm.53 3.996v2.5a.75.75 0 0 1-1.5 0v-2.5a.75.75 0 0 1 1.5 0ZM9 11a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z"/></svg>`,
  info: `<svg viewBox="0 0 16 16" fill="currentColor"><path d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8Zm8-6.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM6.5 7.75A.75.75 0 0 1 7.25 7h1a.75.75 0 0 1 .75.75v2.75h.25a.75.75 0 0 1 0 1.5h-2a.75.75 0 0 1 0-1.5h.25v-2h-.25a.75.75 0 0 1-.75-.75ZM8 6a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z"/></svg>`,
};

const CLOSE_ICON = `<svg viewBox="0 0 16 16" fill="currentColor"><path d="M3.72 3.72a.75.75 0 0 1 1.06 0L8 6.94l3.22-3.22a.75.75 0 1 1 1.06 1.06L9.06 8l3.22 3.22a.75.75 0 1 1-1.06 1.06L8 9.06l-3.22 3.22a.75.75 0 0 1-1.06-1.06L6.94 8 3.72 4.78a.75.75 0 0 1 0-1.06Z"/></svg>`;

const containers = new Map<ToastPosition, HTMLDivElement>();

function getContainer(position: ToastPosition): HTMLDivElement {
  let c = containers.get(position);
  if (!c || !c.isConnected) {
    c = document.createElement("div");
    c.className = `toast-container toast-${position}`;
    document.body.appendChild(c);
    containers.set(position, c);
  }
  return c;
}

function createToast(
  message: string,
  type: ToastType = "info",
  options: ToastOptions = {},
): DismissFn {
  // No-op during SSR, where there is no DOM.
  if (typeof document === "undefined") return () => {};

  const {
    duration = 3000,
    position = "top-right",
    dismissible = true,
    onDismiss,
  } = options;

  const root = getContainer(position);

  const el = document.createElement("div");
  el.className = `toast toast-${type}`;
  el.setAttribute("role", type === "error" ? "alert" : "status");
  el.setAttribute("aria-live", type === "error" ? "assertive" : "polite");

  const icon = document.createElement("span");
  icon.className = "toast-icon";
  icon.innerHTML = ICONS[type];

  const text = document.createElement("span");
  text.className = "toast-message";
  text.textContent = message;

  el.append(icon, text);

  let removed = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let remaining = duration;
  let startedAt = 0;

  // Hover pause/resume keeps the time that was left instead of restarting.
  const resume = () => {
    if (removed || duration <= 0) return;
    startedAt = Date.now();
    timer = setTimeout(dismiss, remaining);
  };

  const pause = () => {
    if (timer === undefined) return;
    clearTimeout(timer);
    timer = undefined;
    remaining -= Date.now() - startedAt;
  };

  function dismiss(): void {
    if (removed) return; // idempotent: timer, close button and API can all call this
    removed = true;
    pause();
    el.classList.remove("toast-visible");
    onDismiss?.();

    const cleanup = () => {
      el.remove();
      // Only drop the container if it is still the live one for this position.
      if (root.childElementCount === 0 && containers.get(position) === root) {
        root.remove();
        containers.delete(position);
      }
    };

    el.addEventListener(
      "transitionend",
      (e) => {
        if (e.target === el) cleanup();
      },
      { once: true },
    );
    setTimeout(cleanup, 300); // fallback in case no transition runs
  }

  if (dismissible) {
    const close = document.createElement("button");
    close.type = "button";
    close.className = "toast-close";
    close.setAttribute("aria-label", "Dismiss notification");
    close.innerHTML = CLOSE_ICON;
    close.addEventListener("click", () => dismiss());
    el.appendChild(close);
  }

  root.appendChild(el);
  requestAnimationFrame(() => el.classList.add("toast-visible"));

  if (duration > 0) {
    resume();
    el.addEventListener("mouseenter", pause);
    el.addEventListener("mouseleave", resume);
  }

  return dismiss;
}

export const toast = Object.assign(createToast, {
  success: (message: string, options?: ToastOptions) =>
    createToast(message, "success", options),
  error: (message: string, options?: ToastOptions) =>
    createToast(message, "error", options),
  info: (message: string, options?: ToastOptions) =>
    createToast(message, "info", options),
  warning: (message: string, options?: ToastOptions) =>
    createToast(message, "warning", options),
});
