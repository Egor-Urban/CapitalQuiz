// ./src/hooks/use_theme.ts

import { useEffect } from 'react';
import { set_native_status_bar } from '../utils/status_bar';



export function useTheme() {
  const apply_theme = () => {
    document.documentElement.classList.add('dark');
    set_native_status_bar(true);
  };


  useEffect(apply_theme, []);

  return { is_dark: true };
}
