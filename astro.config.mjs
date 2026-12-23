import { defineConfig } from 'astro/config';

// Every page is rendered to plain HTML at build time, so `dist/` can be
// hosted anywhere. Set `site` to the live address once there is one.
export default defineConfig({
  output: 'static',
  devToolbar: { enabled: false },
});
