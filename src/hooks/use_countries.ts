// ./src/hooks/use_countries.ts

import bundled_countries from '../data/countries.json';
import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Country } from '../types';
import { read_country_cache, update_countries } from '../utils/countries_update';

const UPDATE_SERVER = import.meta.env.VITE_UPDATE_SERVER || '';



export function useCountries() {
  const [countries, set_countries] = useState(bundled_countries as Country[]);


  const sync_countries = () => {
    const controller = new AbortController();


    const stop_update = () => controller.abort();


    const timer = window.setTimeout(stop_update, 8000);


    async function load_countries() {
      let current = bundled_countries as Country[];
      let storage = null;
      try {
        storage = localStorage;
      } catch {}
      try {
        current = await read_country_cache(current, storage);
        if (controller.signal.aborted) {
          return;
        }
        set_countries(current);
        let server_url = window.location.origin;
        if (Capacitor.isNativePlatform()) {
          if (!UPDATE_SERVER) {
            return;
          }
          server_url = UPDATE_SERVER;
        }
        const options = { server_url, signal: controller.signal, storage };
        const result = await update_countries(current, options);
        if (!controller.signal.aborted) {
          set_countries(result.countries);
        }
      } catch {
        if (!controller.signal.aborted) {
          set_countries(current);
        }
      } finally {
        window.clearTimeout(timer);
      }
    }


    void load_countries();

    return () => {
      stop_update();
      window.clearTimeout(timer);
    };
  };


  useEffect(sync_countries, []);

  return countries;
}
