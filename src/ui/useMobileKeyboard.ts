import { useEffect } from 'react';

const compactLayout = '(max-width:900px), (max-height:540px) and (pointer:coarse)';

export function useMobileKeyboard(active: boolean) {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!active || !viewport) return;
    const compact = window.matchMedia(compactLayout);
    const stage = document.querySelector<HTMLElement>('.stage');
    let frame = 0;

    function update() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!viewport || !stage) return;
        const input = document.activeElement;
        const textField = input instanceof HTMLInputElement &&
          /^(text|email|password|tel|search|url|number)$/.test(input.type);
        if (!compact.matches || !textField || !stage.contains(input) || Math.abs(viewport.scale - 1) > .02) {
          stage.style.removeProperty('--keyboard-room');
          return;
        }
        // Browsers that resize only the visual viewport need extra scrollable room.
        // Browsers that already resize the layout viewport need no second inset.
        const covered = document.documentElement.clientHeight - viewport.height;
        stage.style.setProperty('--keyboard-room', covered > 100 ? `${Math.round(covered)}px` : '0px');
        const rect = input.getBoundingClientRect();
        const top = viewport.offsetTop + 12;
        const bottom = viewport.offsetTop + viewport.height - 18;
        if (rect.bottom > bottom || rect.top < top) {
          const fieldCenter = (rect.top + rect.bottom) / 2;
          window.scrollBy({ top: fieldCenter - (top + bottom) / 2, behavior: 'instant' });
        }
      });
    }
    viewport.addEventListener('resize', update);
    document.addEventListener('focusin', update);
    document.addEventListener('focusout', update);
    return () => {
      cancelAnimationFrame(frame);
      viewport.removeEventListener('resize', update);
      document.removeEventListener('focusin', update);
      document.removeEventListener('focusout', update);
      stage?.style.removeProperty('--keyboard-room');
    };
  }, [active]);
}

export const mobileLayoutQuery = compactLayout;
