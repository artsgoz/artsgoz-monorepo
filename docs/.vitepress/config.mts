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
