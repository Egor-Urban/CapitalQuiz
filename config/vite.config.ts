// ./config/vite.config.ts

import react from '@vitejs/plugin-react';
import tailwindcss from 'tailwindcss';
import autoprefixer from 'autoprefixer';
import { defineConfig } from 'vite';
import { read_build_config, country_update_server } from '../scripts/build_config.mjs';
import { create_countries_api } from '../scripts/countries_api.mjs';

const vite_config = {
  plugins: [react(), countries_plugin()],
  define: { 'import.meta.env.VITE_UPDATE_SERVER': JSON.stringify(country_update_server(read_build_config())) },
  css: { postcss: { plugins: [tailwindcss({ config: './config/tailwind.config.js' }), autoprefixer()] } },
  server: { host: '127.0.0.1', port: 3000 },
  preview: { host: '127.0.0.1' }
};



function countries_plugin() {
  const configure_server = (server) => {
    const api = create_countries_api();


    const handle_request = async (request, response, next) => {
      try {
        if (!(await api(request, response))) {
          next();
        }
      } catch (error) {
        next(error);
      }
    };


    server.middlewares.use(handle_request);
  };

  return {
    name: 'countries-api',
    configureServer: configure_server,
    configurePreviewServer: configure_server
  };
}



export default defineConfig(vite_config);
