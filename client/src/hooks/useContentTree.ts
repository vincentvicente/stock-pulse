import { useTranslation } from 'react-i18next';
import indexData from '../content/_index.json';

// Vite glob import: loads all .md files as raw strings at build time
const mdModules = import.meta.glob('/src/content/**/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

export interface TreeNode {
  id: string;
  titleEn: string;
  titleZh: string;
  file?: string;
  children?: TreeNode[];
}

export interface ContentTree {
  tree: TreeNode[];
}

/**
 * Split a markdown file into English and Chinese sections.
 * Convention: English section first, then "---" separator, then Chinese section.
 */
function splitContent(raw: string): { en: string; zh: string } {
  // Split on horizontal rule that separates the two language sections
  const parts = raw.split(/\n---\n/);
  if (parts.length >= 2) {
    return { en: parts[0].trim(), zh: parts.slice(1).join('\n---\n').trim() };
  }
  // Fallback: return the entire content for both
  return { en: raw.trim(), zh: raw.trim() };
}

export function useContentTree() {
  const { i18n } = useTranslation();
  const lang = i18n.language === 'zh' ? 'zh' : 'en';
  const tree: TreeNode[] = indexData.tree as TreeNode[];

  /** Get the localized title of a tree node */
  function getTitle(node: TreeNode): string {
    return lang === 'zh' ? node.titleZh : node.titleEn;
  }

  /** Get the rendered markdown content for a given file path (e.g. "basics/what-are-stocks.md") */
  function getContent(filePath: string): string | null {
    const key = `/src/content/${filePath}`;
    const raw = mdModules[key];
    if (!raw) return null;
    const { en, zh } = splitContent(raw);
    return lang === 'zh' ? zh : en;
  }

  /** Find a tree node by id (recursive search) */
  function findNode(id: string, nodes: TreeNode[] = tree): TreeNode | null {
    for (const node of nodes) {
      if (node.id === id) return node;
      if (node.children) {
        const found = findNode(id, node.children);
        if (found) return found;
      }
    }
    return null;
  }

  /** Get the first leaf node (article) in the tree */
  function getFirstArticle(nodes: TreeNode[] = tree): TreeNode | null {
    for (const node of nodes) {
      if (node.file) return node;
      if (node.children) {
        const found = getFirstArticle(node.children);
        if (found) return found;
      }
    }
    return null;
  }

  /** Build breadcrumb path to a node by id */
  function getBreadcrumb(targetId: string, nodes: TreeNode[] = tree, path: TreeNode[] = []): TreeNode[] | null {
    for (const node of nodes) {
      const currentPath = [...path, node];
      if (node.id === targetId) return currentPath;
      if (node.children) {
        const found = getBreadcrumb(targetId, node.children, currentPath);
        if (found) return found;
      }
    }
    return null;
  }

  return { tree, lang, getTitle, getContent, findNode, getFirstArticle, getBreadcrumb };
}
