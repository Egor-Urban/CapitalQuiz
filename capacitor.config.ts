// ./capacitor.config.ts

import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'ru.ezr.capquiz',
  appName: 'CapitalQuiz',
  webDir: 'dist',
  android: { path: 'native/android' },
  server: {
    androidScheme: 'https'
  },
  plugins: {
    StatusBar: {
      overlaysWebView: true
    }
  }
};



export default config;
