import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.kylepetzinger.com',
  trailingSlash: 'ignore',
  // The whole stylesheet is a few KB, so ship it in the page instead of as a blocking request.
  build: { inlineStylesheets: 'always' },
});
