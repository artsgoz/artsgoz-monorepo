import fs from 'node:fs';
import path from 'node:path';
import type { DefaultTheme, Plugin } from 'vitepress';

const IGNORED_ENTRIES = new Set([
  '.vitepress',
  'public',
  'assets',
  'node_modules',
]);

interface Frontmatter {
  title?: string;
  order?: number;
  sidebar?: boolean;
  collapsed?: boolean;
}

interface SidebarEntry {
  order: number;
  item: DefaultTheme.SidebarItem;
}

function parseFrontmatter(content: string): {
  frontmatter: Frontmatter;
  body: string;
} {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) {
    return { frontmatter: {}, body: content };
  }

  const frontmatter: Frontmatter = {};
  for (const line of match[1].split(/\r?\n/)) {
    const kv = line.match(/^([a-zA-Z0-9_-]+)\s*:\s*(.+?)\s*$/);
    if (!kv) continue;

    const key = kv[1];
    const rawValue = kv[2].replace(/^['"]|['"]$/g, '');

    if (key === 'title') {
      frontmatter.title = rawValue;
    } else if (key === 'order' || key === 'nav_order') {
      const num = Number(rawValue);
      if (!Number.isNaN(num)) frontmatter.order = num;
    } else if (key === 'sidebar') {
      frontmatter.sidebar = rawValue !== 'false';
    } else if (key === 'collapsed') {
      frontmatter.collapsed = rawValue === 'true';
    }
  }

  return { frontmatter, body: content.slice(match[0].length) };
}

function extractFilenameOrder(name: string): number | undefined {
  const match = name.replace(/\.md$/i, '').match(/^(\d+)(?:[-_\s]|$)/);
  return match ? Number(match[1]) : undefined;
}

function formatName(name: string): string {
  const base = name.replace(/\.md$/i, '');
  const withoutPrefix = base.replace(/^\d+[-_\s]+/, '') || base;
  return withoutPrefix
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function extractHeading(body: string): string | undefined {
  const match = body.match(/^#\s+(.+?)\s*#*$/m);
  return match?.[1]?.trim();
}

function readMarkdownMeta(filePath: string, fallbackName: string) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const { frontmatter, body } = parseFrontmatter(content);
  const title =
    frontmatter.title ?? extractHeading(body) ?? formatName(fallbackName);

  return {
    title,
    order: frontmatter.order,
    hidden: frontmatter.sidebar === false,
    collapsed: frontmatter.collapsed,
  };
}

function toLink(docsRoot: string, filePath: string): string {
  const relative = path.relative(docsRoot, filePath).split(path.sep).join('/');

  if (relative === 'index.md') return '/';
  if (relative.endsWith('/index.md')) {
    return `/${relative.slice(0, -'index.md'.length)}`;
  }
  return `/${relative.replace(/\.md$/i, '')}`;
}

function sortEntries(entries: SidebarEntry[]): DefaultTheme.SidebarItem[] {
  return entries
    .sort((a, b) => {
      if (a.order !== b.order) return a.order - b.order;
      return (a.item.text ?? '').localeCompare(b.item.text ?? '', undefined, {
        numeric: true,
      });
    })
    .map((entry) => entry.item);
}

function scanDirectory(
  docsRoot: string,
  dirPath: string,
  isRoot = false,
): DefaultTheme.SidebarItem[] {
  const entries: SidebarEntry[] = [];
  const dirItems = fs.readdirSync(dirPath, { withFileTypes: true });

  for (const dirent of dirItems) {
    if (dirent.name.startsWith('.') || IGNORED_ENTRIES.has(dirent.name)) {
      continue;
    }

    const fullPath = path.join(dirPath, dirent.name);

    if (dirent.isDirectory()) {
      const indexFile = path.join(fullPath, 'index.md');
      const hasIndex = fs.existsSync(indexFile);
      const indexMeta = hasIndex
        ? readMarkdownMeta(indexFile, dirent.name)
        : undefined;

      if (indexMeta?.hidden) continue;

      const children = scanDirectory(docsRoot, fullPath, false);
      if (!hasIndex && children.length === 0) continue;

      const item: DefaultTheme.SidebarItem = {
        text: indexMeta?.title ?? formatName(dirent.name),
        ...(hasIndex ? { link: toLink(docsRoot, indexFile) } : {}),
        ...(children.length > 0
          ? { collapsed: indexMeta?.collapsed ?? false, items: children }
          : {}),
      };

      entries.push({
        order:
          indexMeta?.order ??
          extractFilenameOrder(dirent.name) ??
          Number.POSITIVE_INFINITY,
        item,
      });
    } else if (dirent.isFile() && dirent.name.endsWith('.md')) {
      const isIndex = dirent.name === 'index.md';
      if (isIndex && !isRoot) continue;

      const meta = readMarkdownMeta(fullPath, dirent.name);
      if (meta.hidden) continue;

      entries.push({
        order:
          meta.order ??
          extractFilenameOrder(dirent.name) ??
          (isIndex ? 0 : Number.POSITIVE_INFINITY),
        item: {
          text: meta.title,
          link: toLink(docsRoot, fullPath),
        },
      });
    }
  }

  return sortEntries(entries);
}

export function generateSidebar(docsRoot: string): DefaultTheme.SidebarItem[] {
  return scanDirectory(docsRoot, docsRoot, true);
}

export function autoSidebarReloadPlugin(
  docsRoot: string,
  configPath: string,
): Plugin {
  let lastSidebarJson = JSON.stringify(generateSidebar(docsRoot));

  return {
    name: 'auto-sidebar-reload',
    configureServer(server) {
      const checkAndReload = (file: string) => {
        if (!file.endsWith('.md') || file.includes('.vitepress')) return;

        let nextSidebarJson: string;
        try {
          nextSidebarJson = JSON.stringify(generateSidebar(docsRoot));
        } catch {
          return;
        }

        if (nextSidebarJson === lastSidebarJson) return;
        lastSidebarJson = nextSidebarJson;

        const now = new Date();
        try {
          fs.utimesSync(configPath, now, now);
        } catch {
          // ignore if config file is temporarily unavailable
        }
      };

      server.watcher.on('add', checkAndReload);
      server.watcher.on('unlink', checkAndReload);
      server.watcher.on('change', checkAndReload);
    },
  };
}
