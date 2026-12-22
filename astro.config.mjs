import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import node from '@astrojs/node';
import tailwindcss from '@tailwindcss/vite';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

export default defineConfig({
  site: 'https://cromorph.com',
  output: 'static',
  adapter: node({ mode: 'standalone' }),
  integrations: [react()],
  markdown: {
    // Blog posts: $…$ and $$…$$ maths via KaTeX; Lean 4 and other code via Shiki.
    remarkPlugins: [remarkMath],
    rehypePlugins: [[rehypeKatex, { strict: 'ignore', output: 'htmlAndMathml' }]],
    shikiConfig: { theme: 'github-dark-dimmed', wrap: false },
  },
  vite: { plugins: [tailwindcss()], build: { assetsInlineLimit: 0 } },
});
