import { useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { ExitConfirmationModal } from './ExitConfirmationModal';

function onBackdrop(event: MouseEvent<HTMLDialogElement>) {
  if (event.target !== event.currentTarget) return false;
  const box = event.currentTarget.getBoundingClientRect();
  return event.clientX < box.left || event.clientX > box.right ||
    event.clientY < box.top || event.clientY > box.bottom;
}

export function useExitDialog(onExit: () => Promise<void>) {
  const dialog = useRef<HTMLDialogElement>(null);
  const lock = useRef(false);
  const fromBackdrop = useRef(false);
  const closeTimer = useRef<number | undefined>(undefined);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [closing, setClosing] = useState(false);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  function dismiss() {
    const node = dialog.current;
    if (!node?.open || lock.current || closeTimer.current !== undefined) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.sdReduced === 'true') {
      node.close();
      return;
    }
    setClosing(true);
    closeTimer.current = window.setTimeout(() => {
      closeTimer.current = undefined;
      node.close();
      setClosing(false);
    }, 165);
  }

  async function confirm() {
    if (lock.current || closeTimer.current !== undefined) return;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      await onExit();
      dialog.current?.close();
    } catch {
      setError('Não foi possível encerrar a sessão. Você ainda está no jogo.');
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return {
    open: () => {
      if (!dialog.current || dialog.current.open) return;
      setError('');
      setClosing(false);
      fromBackdrop.current = false;
      dialog.current.showModal();
    },
    exitDialog: <ExitConfirmationModal
      ref={dialog} busy={busy} closing={closing} error={error}
      onConfirm={() => void confirm()} onDismiss={dismiss}
      onCancel={event => { event.preventDefault(); dismiss(); }}
      onMouseDown={event => { fromBackdrop.current = onBackdrop(event); }}
      onClick={event => {
        if (fromBackdrop.current && onBackdrop(event)) dismiss();
        fromBackdrop.current = false;
      }}/>,
  };
}
