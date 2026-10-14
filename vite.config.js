import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { enhancedImages } from '@sveltejs/enhanced-img';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    enhancedImages(),
    sveltekit({
      // Pinned for reproducible builds (the default timestamp changes every page);
      // nothing uses update detection, so polling is off
      version: { name: '1', pollInterval: 0 },

      adapter: adapter()
    })
  ]
});
