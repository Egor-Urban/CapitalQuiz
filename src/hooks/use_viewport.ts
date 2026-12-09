// ./src/hooks/use_viewport.ts

import { useLayoutEffect } from 'react';
import { Capacitor } from '@capacitor/core';



export function useViewport() {
  const watch_viewport = () => {
    const root = document.documentElement;
    const viewport = window.visualViewport;
    const display = window.matchMedia('(display-mode: standalone)');
    let frame = 0;


    function update_size() {
      const safari = navigator as Navigator & { standalone?: boolean };
      let mode = 'browser';
      if (Capacitor.isNativePlatform()) {
        mode = 'native';
      } else if (display.matches || safari.standalone) {
        mode = 'standalone';
      }
      root.dataset.displayMode = mode;
      if (!viewport || viewport.scale === 1) {
        const height = Math.min(viewport?.height ?? window.innerHeight, window.innerHeight);
        let top = viewport?.offsetTop ?? 0;
        if (mode === 'browser') {
          top = 0;
        }
        root.style.setProperty('--app-height', `${Math.round(height)}px`);
        root.style.setProperty('--app-top', `${Math.round(top)}px`);
        const focused = document.activeElement;
        if (focused && (focused.tagName === 'INPUT' || focused.tagName === 'TEXTAREA')) {
          const controls = focused.closest('.quiz-controls') ?? focused;
          controls.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
        }
      }
    }


    function queue_size() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update_size);
    }


    update_size();
    window.addEventListener('resize', queue_size);
    window.addEventListener('orientationchange', queue_size);
    viewport?.addEventListener('resize', queue_size);
    viewport?.addEventListener('scroll', queue_size);
    display.addEventListener('change', queue_size);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', queue_size);
      window.removeEventListener('orientationchange', queue_size);
      viewport?.removeEventListener('resize', queue_size);
      viewport?.removeEventListener('scroll', queue_size);
      display.removeEventListener('change', queue_size);
    };
  };


  useLayoutEffect(watch_viewport, []);
}
