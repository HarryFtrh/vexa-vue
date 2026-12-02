const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function trapFocus(container: HTMLElement): () => void {
  if (typeof document === 'undefined') return () => {};
  const previousActive = document.activeElement as HTMLElement | null;

  const getFocusable = (): HTMLElement[] =>
    Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
      (el) => el.offsetParent !== null
    );

  const focusables = getFocusable();
  if (focusables[0]) {
    focusables[0].focus();
  } else {
    container.setAttribute('tabindex', '-1');
    container.focus();
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'Tab') return;
    const list = getFocusable();
    if (list.length === 0) {
      e.preventDefault();
      return;
    }
    const first = list[0];
    const last = list[list.length - 1];
    if (e.shiftKey) {
      if (document.activeElement === first || !container.contains(document.activeElement)) {
        e.preventDefault();
        last.focus();
      }
    } else if (document.activeElement === last || !container.contains(document.activeElement)) {
      e.preventDefault();
      first.focus();
    }
  };

  container.addEventListener('keydown', onKeyDown);

  return () => {
    container.removeEventListener('keydown', onKeyDown);
    if (previousActive && document.contains(previousActive)) {
      previousActive.focus();
    }
  };
}
