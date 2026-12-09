// ./src/hooks/use_dialog.ts

import { useEffect, useId, useRef } from 'react';



export function useDialog(is_open: boolean, on_close: () => void) {
  const panel = useRef<HTMLDivElement>(null);
  const title_id = useId();
  const close = useRef(on_close);
  close.current = on_close;


  const watch_dialog = () => {
    if (!is_open) {
      return;
    }
    const previous = document.activeElement;
    const frame = requestAnimationFrame(() => panel.current?.focus());
    const selector = 'button:not(:disabled), input:not(:disabled), [href], [tabindex="0"]';


    function handle_key(event: KeyboardEvent) {
      const panels = document.querySelectorAll('[data-dialog-panel]');
      if (panels[panels.length - 1] !== panel.current) {
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopImmediatePropagation();
        close.current();
      }
      if (event.key !== 'Tab') {
        return;
      }
      const items = panel.current?.querySelectorAll<HTMLElement>(selector);
      if (!items?.length) {
        event.preventDefault();

        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        (document.activeElement === last || document.activeElement === panel.current)
      ) {
        event.preventDefault();
        first.focus();
      }
    }


    document.addEventListener('keydown', handle_key, true);

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('keydown', handle_key, true);
      if (previous instanceof HTMLElement && previous.isConnected) {
        previous.focus();
      }
    };
  };


  useEffect(watch_dialog, [is_open]);

  return { panel, title_id };
}
