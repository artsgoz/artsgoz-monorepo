import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitepress';
import { autoSidebarReloadPlugin, generateSidebar } from './sidebar';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const docsRoot = path.resolve(__dirname, '..');
const configPath = path.resolve(__dirname, 'config.mts');

export default defineConfig({
  title: 'Artsgoz Docs',
  description: 'Documentation for Artsgoz Monorepo',
  markdown: {
    config(md) {
      const defaultFence = md.renderer.rules.fence?.bind(md.renderer.rules);
      md.renderer.rules.fence = (tokens, idx, options, env, self) => {
        const token = tokens[idx];
        if (token.info.trim().toLowerCase() === 'mermaid') {
          const encoded = encodeURIComponent(token.content);
          return `<Mermaid code="${encoded}" />`;
        }
        return defaultFence
          ? defaultFence(tokens, idx, options, env, self)
          : self.renderToken(tokens, idx, options);
      };
    },
  },
  vite: {
    css: {
      postcss: {
        plugins: [],
      },
    },
    plugins: [autoSidebarReloadPlugin(docsRoot, configPath)],
  },
  themeConfig: {
    nav: [
      {
        text: 'GitHub Project',
        link: 'https://github.com/orgs/artsgoz/projects/3',
      },
    ],

    sidebar: generateSidebar(docsRoot),

    socialLinks: [
      { icon: 'github', link: 'https://github.com/artsgoz/artsgoz-monorepo' },
    ],

    search: {
      provider: 'local',
    },
  },
});
