import { onBeforeUnmount, onMounted, type Ref } from 'vue';
import { onBeforeRouteLeave } from 'vue-router';
import { dialog } from './useDialog';

export interface UnsavedGuardOptions {
  title?: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
}

/**
 * Protect long ERP forms (SO, PO, Journal, Payroll) from accidental navigation or tab close
 * while `isDirty` is true.
 */
export function useUnsavedGuard(isDirty: Ref<boolean>, options: UnsavedGuardOptions = {}) {
  const handleBeforeUnload = (e: BeforeUnloadEvent) => {
    if (!isDirty.value) return;
    e.preventDefault();
    e.returnValue = '';
  };

  onMounted(() => {
    if (typeof window !== 'undefined') {
      window.addEventListener('beforeunload', handleBeforeUnload);
    }
  });

  onBeforeUnmount(() => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    }
  });

  onBeforeRouteLeave(async () => {
    if (!isDirty.value) return true;
    return dialog.confirm({
      title: options.title ?? 'Discard unsaved changes?',
      description:
        options.description ?? 'You have unsaved edits on this document. Leaving now will lose your changes.',
      tone: 'warning',
      confirmText: options.confirmText ?? 'Leave & Discard',
      cancelText: options.cancelText ?? 'Stay Here'
    });
  });
}
