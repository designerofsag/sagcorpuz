import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://sagcorp.uz',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  devToolbar: { enabled: false },
});
