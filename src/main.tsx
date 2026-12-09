// ./src/main.tsx

/*
Version: 2.1.0
Project: CapitalQuiz
License: Not specified
Developer: Egor Urban
*/

import './index.css';
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './app';
import { Capacitor } from '@capacitor/core';
import { MotionConfig } from 'framer-motion';

const app_view = (
  <React.StrictMode>
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </React.StrictMode>
);



function report_offline_error() {
  console.warn('Offline mode is not ready');
}


function register_offline() {
  navigator.serviceWorker.register('/sw.js').catch(report_offline_error);
}


function main() {
  if (Capacitor.getPlatform() === 'android' || /Android/i.test(navigator.userAgent)) {
    document.documentElement.classList.add('is-android');
  }
  if ('serviceWorker' in navigator && import.meta.env.PROD && !Capacitor.isNativePlatform()) {
    window.addEventListener('load', register_offline);
  }
  const root = document.getElementById('root');
  if (!root) {
    throw new Error('App root is missing');
  }
  ReactDOM.createRoot(root).render(app_view);
}



main();
