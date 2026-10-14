import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { enhancedImages } from '@sveltejs/enhanced-img';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    enhancedImages(),
    sveltekit({
      // Pinned so builds are reproducible: the default (Date.now()) is baked
      // into a client chunk and every prerendered page, rewriting the whole
      // site each build. A constant is safe while nothing uses version-based
      // update detection (`updated` from $app/state, service worker). Polling
      // is off since a pinned version never changes; SvelteKit still fetches
      // version.json when the tab regains focus, which is harmless here.
      version: { name: '1', pollInterval: 0 },

      adapter: adapter({
        // default options are shown. On some platforms
        // these options are set automatically — see below
        pages: 'build',
        assets: 'build',
        fallback: undefined,
        precompress: false,
        strict: true
      })
    })
  ]
});
