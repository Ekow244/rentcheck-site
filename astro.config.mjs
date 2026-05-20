import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://rentcheck.ca',
  vite: {
    plugins: [tailwindcss()],
  },
});
