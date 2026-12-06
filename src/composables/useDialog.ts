import { reactive } from 'vue';

type DialogTone = 'primary' | 'success' | 'warning' | 'danger' | 'info';
type DialogMode = 'alert' | 'confirm' | 'prompt';

interface DialogBaseOptions {
  title: string;
  description?: string;
  tone?: DialogTone;
  confirmText?: string;
  cancelText?: string;
  requireText?: string;
  inputLabel?: string;
  placeholder?: string;
  defaultValue?: string;
  timer?: number;
  onConfirm?: (value?: string) => void | Promise<void>;
}

interface DialogEntry extends DialogBaseOptions {
  id: string;
  mode: DialogMode;
  tone: DialogTone;
  confirmText: string;
  cancelText: string;
  resolve: (result: boolean | string | null | undefined) => void;
}

const state = reactive<{
  queue: DialogEntry[];
  loading: boolean;
  error: string | null;
}>({
  queue: [],
  loading: false,
  error: null
});

function enqueue<T>(mode: DialogMode, opts: DialogBaseOptions): Promise<T> {
  return new Promise<T>((resolve) => {
    const defaultTone: DialogTone = mode === 'alert' ? 'info' : 'primary';
    const entry: DialogEntry = {
      id: `dlg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      mode,
      title: opts.title,
      description: opts.description,
      tone: opts.tone ?? defaultTone,
      confirmText: opts.confirmText ?? (mode === 'alert' ? 'OK' : 'Confirm'),
      cancelText: opts.cancelText ?? 'Cancel',
      requireText: opts.requireText,
      inputLabel: opts.inputLabel,
      placeholder: opts.placeholder,
      defaultValue: opts.defaultValue,
      timer: opts.timer,
      onConfirm: opts.onConfirm,
      resolve: resolve as DialogEntry['resolve']
    };
    state.queue.push(entry);
  });
}

function finish(result: boolean | string | null | undefined) {
  const current = state.queue.shift();
  state.loading = false;
  state.error = null;
  current?.resolve(result);
}

async function confirmActive(inputValue?: string) {
  const current = state.queue[0];
  if (!current || state.loading) return;
  state.error = null;

  if (current.onConfirm) {
    state.loading = true;
    try {
      await current.onConfirm(current.mode === 'prompt' ? inputValue : undefined);
    } catch (err) {
      state.loading = false;
      state.error = err instanceof Error ? err.message : 'Action failed. Please try again.';
      return;
    }
  }

  if (current.mode === 'prompt') {
    finish(inputValue ?? '');
  } else if (current.mode === 'confirm') {
    finish(true);
  } else {
    finish(undefined);
  }
}

function cancelActive() {
  const current = state.queue[0];
  if (!current || state.loading) return;
  if (current.mode === 'prompt') {
    finish(null);
  } else if (current.mode === 'confirm') {
    finish(false);
  } else {
    finish(undefined);
  }
}

export const dialog = {
  confirm: (opts: DialogBaseOptions) => enqueue<boolean>('confirm', opts),
  prompt: (opts: DialogBaseOptions) => enqueue<string | null>('prompt', opts),
  alert: (opts: DialogBaseOptions) => enqueue<void>('alert', opts),
  success: (title: string, description?: string, opts: Partial<DialogBaseOptions> = {}) =>
    enqueue<void>('alert', { title, description, tone: 'success', confirmText: 'Done', ...opts }),
  warning: (title: string, description?: string, opts: Partial<DialogBaseOptions> = {}) =>
    enqueue<void>('alert', { title, description, tone: 'warning', confirmText: 'Got it', ...opts }),
  error: (title: string, description?: string, opts: Partial<DialogBaseOptions> = {}) =>
    enqueue<void>('alert', { title, description, tone: 'danger', confirmText: 'Understood', ...opts }),
  info: (title: string, description?: string, opts: Partial<DialogBaseOptions> = {}) =>
    enqueue<void>('alert', { title, description, tone: 'info', confirmText: 'Got it', ...opts })
};

export function useDialog() {
  return { state, confirmActive, cancelActive };
}
