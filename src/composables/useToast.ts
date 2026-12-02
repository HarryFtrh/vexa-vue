import { reactive } from 'vue';

export type ToastVariant = 'default' | 'success' | 'info' | 'warning' | 'error';

interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
  duration: number;
  action?: { label: string; onClick: () => void };
}

export interface ToastOptions {
  description?: string;
  duration?: number;
  action?: { label: string; onClick: () => void };
}

const toasts = reactive<ToastItem[]>([]);
const timers = new Map<string, ReturnType<typeof setTimeout>>();

function clearTimer(id: string) {
  const timer = timers.get(id);
  if (timer) {
    clearTimeout(timer);
    timers.delete(id);
  }
}

function dismiss(id: string) {
  clearTimer(id);
  const idx = toasts.findIndex((t) => t.id === id);
  if (idx !== -1) toasts.splice(idx, 1);
}

function push(title: string, variant: ToastVariant = 'default', opts: ToastOptions = {}) {
  const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const duration = opts.duration ?? 4000;
  toasts.push({
    id,
    title,
    description: opts.description,
    variant,
    duration,
    action: opts.action
  });
  if (toasts.length > 5) {
    const evicted = toasts.shift();
    if (evicted) clearTimer(evicted.id);
  }
  if (duration > 0) {
    timers.set(
      id,
      setTimeout(() => dismiss(id), duration)
    );
  }
  return id;
}

function clear() {
  timers.forEach((timer) => clearTimeout(timer));
  timers.clear();
  toasts.splice(0, toasts.length);
}

export const toast = {
  show: (title: string, opts?: ToastOptions) => push(title, 'default', opts),
  success: (title: string, opts?: ToastOptions) => push(title, 'success', opts),
  info: (title: string, opts?: ToastOptions) => push(title, 'info', opts),
  warning: (title: string, opts?: ToastOptions) => push(title, 'warning', opts),
  error: (title: string, opts?: ToastOptions) => push(title, 'error', opts),
  dismiss,
  clear
};

export function useToast() {
  return { toasts, toast };
}
