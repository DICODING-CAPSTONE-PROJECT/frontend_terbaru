import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';
import { kaleroseBILocal } from './src/pages/admin/plugins/kalerose-bi-local';
import { kaleroseCatalogLocal } from './src/pages/admin/plugins/kalerose-catalog-local';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const source = process.env.VITE_DATA_SOURCE ?? env.VITE_DATA_SOURCE;
  const localPlugins =
    source === undefined || source === 'local'
      ? [kaleroseBILocal(), kaleroseCatalogLocal()]
      : [];

  return {
    plugins: [...localPlugins, react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src/pages/admin'),
      },
    },
  };
});