// ./src/utils/status_bar.ts

import { useLayoutEffect } from 'react';
import { StatusBar, Style } from '@capacitor/status-bar';

let current_is_dark = false;
let active_modals_count = 0;



const update_meta_theme_color = (color: string) => {
  try {
    let meta = document.querySelector('meta[name="theme-color"]:not([media])') as HTMLMetaElement | null;
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      document.head.appendChild(meta);
    }
    for (const item of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
      item.content = color;
    }
  } catch {}
};


const apply_status_bar = (is_dark: boolean, is_dimmed: boolean) => {
  const target_hex = is_dimmed ? (is_dark ? '#000000' : '#666666') : is_dark ? '#000000' : '#FFFFFF';
  const style = is_dimmed || is_dark ? Style.Dark : Style.Light;
  update_meta_theme_color(target_hex);
  try {
    StatusBar.setStyle({ style }).catch(() => {});
    StatusBar.setBackgroundColor({ color: target_hex }).catch(() => {});
  } catch {}
};


export const set_native_status_bar = (is_dark: boolean) => {
  current_is_dark = is_dark;
  apply_status_bar(current_is_dark, active_modals_count > 0);
};


export const set_modal_active = (is_open: boolean) => {
  if (is_open) {
    active_modals_count++;
    apply_status_bar(current_is_dark, true);
  } else {
    active_modals_count = Math.max(0, active_modals_count - 1);
    if (active_modals_count === 0) {
      apply_status_bar(current_is_dark, false);
    }
  }
};


export function useModalStatusBar(is_open: boolean) {
  const sync_modal_bar = () => {
    if (is_open) {
      set_modal_active(true);

      return () => {
        set_modal_active(false);
      };
    }
  };


  useLayoutEffect(sync_modal_bar, [is_open]);
}
