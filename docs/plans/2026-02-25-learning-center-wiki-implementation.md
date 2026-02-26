# Learning Center Wiki Redesign — Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Replace the card-based learning paths with a Markdown-driven Wiki knowledge base featuring tree navigation and glossary term auto-highlighting.

**Architecture:** Markdown files in `client/src/content/` with `_index.json` tree definition. Vite `import.meta.glob` loads `.md` files at build time. `react-markdown` renders articles. Glossary terms auto-highlighted with hover tooltips. Backend learning routes + LearningProgress DB model removed.

**Tech Stack:** React 19, TypeScript, Vite 7, react-markdown, TailwindCSS 4 (dark theme), existing glossary.ts

---

## Task 1: Install dependencies and clean up backend

**Files:**
- Modify: `client/package.json` — add `react-markdown`
- Modify: `server/prisma/schema.prisma` — remove `LearningProgress` model
- Modify: `server/src/index.js` — remove learning routes import
- Delete: `server/src/routes/learning.js` — no longer needed
- Modify: `client/src/services/api.ts` — remove `learningApi`

**Step 1: Install react-markdown**

```bash
cd /Users/vicentezhu/claude-workspace/stock-dashboard/client && npm install react-markdown
```

**Step 2: Remove LearningProgress model from schema.prisma**

In `server/prisma/schema.prisma`, remove the entire `LearningProgress` model (lines 25-37) AND the `learningProgress LearningProgress[]` relation line from the `User` model (line 18).

The `User` model should become:
```prisma
model User {
  id            String   @id @default(uuid())
  email         String   @unique
  passwordHash  String   @map("password_hash")
  displayName   String   @map("display_name")
  languagePref  String   @default("zh") @map("language_pref")
  createdAt     DateTime @default(now()) @map("created_at")

  watchlistGroups  WatchlistGroup[]
  virtualAccounts  VirtualAccount[]

  @@map("users")
}
```

**Step 3: Run Prisma migration**

```bash
cd /Users/vicentezhu/claude-workspace/stock-dashboard/server && npx prisma migrate dev --name remove-learning-progress
```

**Step 4: Remove learning routes from server**

Delete `server/src/routes/learning.js`.

In `server/src/index.js`, remove these two lines:
```js
import learningRoutes from './routes/learning.js';
```
```js
app.use('/api/learning', learningRoutes);
```

**Step 5: Remove learningApi from client**

In `client/src/services/api.ts`, remove lines 12-16:
```ts
export const learningApi = {
  getProgress: () => api.get('/learning/progress').then(r => r.data),
  updateProgress: (chapterId: string, data: { status: string; quizScore?: number }) =>
    api.put(`/learning/progress/${chapterId}`, data).then(r => r.data),
};
```

**Step 6: Verify server starts**

```bash
cd /Users/vicentezhu/claude-workspace/stock-dashboard/server && node src/index.js
```

Expected: Server starts without errors. Kill it after verifying.

**Step 7: Commit**

```bash
git add -A && git commit -m "chore: remove learning progress backend, add react-markdown dependency"
```

---

## Task 2: Create content tree and migrate Markdown files

**Files:**
- Create: `client/src/content/_index.json`
- Create: 15 `.md` files under `client/src/content/`
- Delete: `client/src/data/learningPaths.ts`

**Step 1: Create directory structure**

```bash
mkdir -p /Users/vicentezhu/claude-workspace/stock-dashboard/client/src/content/basics
mkdir -p /Users/vicentezhu/claude-workspace/stock-dashboard/client/src/content/analysis
mkdir -p /Users/vicentezhu/claude-workspace/stock-dashboard/client/src/content/practical
```

**Step 2: Create `_index.json`**

Create file `client/src/content/_index.json`:

```json
{
  "tree": [
    {
      "id": "basics",
      "titleEn": "Basics",
      "titleZh": "基础知识",
      "children": [
        { "id": "what-are-stocks", "titleEn": "What Are Stocks?", "titleZh": "什么是股票？", "file": "basics/what-are-stocks.md" },
        { "id": "market-structure", "titleEn": "US Market Structure", "titleZh": "美国股市结构", "file": "basics/market-structure.md" },
        { "id": "trading-hours", "titleEn": "Trading Hours & Sessions", "titleZh": "交易时间", "file": "basics/trading-hours.md" },
        { "id": "indices", "titleEn": "Major Indices", "titleZh": "主要指数", "file": "basics/indices.md" },
        { "id": "stock-quotes", "titleEn": "How to Read a Stock Quote", "titleZh": "如何读懂股票行情", "file": "basics/stock-quotes.md" }
      ]
    },
    {
      "id": "analysis",
      "titleEn": "Analysis",
      "titleZh": "分析方法",
      "children": [
        {
          "id": "technical",
          "titleEn": "Technical Analysis",
          "titleZh": "技术分析",
          "children": [
            { "id": "technical-basics", "titleEn": "Technical Analysis Basics", "titleZh": "技术分析基础", "file": "analysis/technical-basics.md" },
            { "id": "chart-patterns", "titleEn": "Chart Patterns", "titleZh": "图表形态", "file": "analysis/chart-patterns.md" }
          ]
        },
        {
          "id": "fundamental",
          "titleEn": "Fundamental Analysis",
          "titleZh": "基本面分析",
          "children": [
            { "id": "financial-statements", "titleEn": "Understanding Financial Statements", "titleZh": "理解财务报表", "file": "analysis/financial-statements.md" },
            { "id": "valuation-metrics", "titleEn": "Key Valuation Metrics", "titleZh": "关键估值指标", "file": "analysis/valuation-metrics.md" },
            { "id": "sector-analysis", "titleEn": "Sector Analysis", "titleZh": "行业分析", "file": "analysis/sector-analysis.md" }
          ]
        }
      ]
    },
    {
      "id": "practical",
      "titleEn": "Practical Skills",
      "titleZh": "实战技巧",
      "children": [
        { "id": "portfolio-building", "titleEn": "Building a Portfolio", "titleZh": "构建投资组合", "file": "practical/portfolio-building.md" },
        { "id": "diversification", "titleEn": "Diversification", "titleZh": "分散投资", "file": "practical/diversification.md" },
        { "id": "risk-management", "titleEn": "Risk Management", "titleZh": "风险管理", "file": "practical/risk-management.md" },
        { "id": "buy-sell-timing", "titleEn": "When to Buy & Sell", "titleZh": "买入与卖出时机", "file": "practical/buy-sell-timing.md" },
        { "id": "performance-measurement", "titleEn": "Performance Measurement", "titleZh": "绩效评估", "file": "practical/performance-measurement.md" }
      ]
    }
  ]
}
```

**Step 3: Migrate content from learningPaths.ts to Markdown files**

Read `client/src/data/learningPaths.ts` and convert each chapter to a `.md` file. The format for each file is:

```markdown
# English Title

English content paragraphs here...

---

# 中文标题

中文内容段落...
```

Use `#` (h1) as the language separator. The English section comes first, then `---`, then Chinese. This makes the markdown renderable on its own AND easy to split by language.

Create all 15 `.md` files by extracting `contentEn` and `contentZh` from each chapter in `learningPaths.ts`. The file names match the `id` field in `_index.json`.

**Step 4: Delete learningPaths.ts**

Delete `client/src/data/learningPaths.ts`.

**Step 5: Commit**

```bash
git add -A && git commit -m "feat: create markdown content tree with 15 articles migrated from learningPaths.ts"
```

---

## Task 3: Create content loading hook

**Files:**
- Create: `client/src/hooks/useContentTree.ts`

**Context:** This hook loads `_index.json` and all `.md` files using Vite's `import.meta.glob`. It provides the tree structure and a function to get article content by file path, split by language.

**Step 1: Create the hook**

Create `client/src/hooks/useContentTree.ts`:

```typescript
import { useMemo } from 'react';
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
```

**Step 2: Verify TypeScript compiles**

```bash
cd /Users/vicentezhu/claude-workspace/stock-dashboard/client && npx tsc --noEmit
```

Fix any type errors. You may need to add a `declare module '*.md'` or configure the glob import type.

**Step 3: Commit**

```bash
git add -A && git commit -m "feat: add useContentTree hook for markdown content loading"
```

---

## Task 4: Create WikiSidebar component

**Files:**
- Create: `client/src/pages/Learning/WikiSidebar.tsx`

**Context:** A collapsible tree directory. Each folder node toggles open/close. Each leaf node (article) calls `onSelect(nodeId)`. The currently selected node is highlighted with emerald accent. Mobile: receives `isOpen` prop to show/hide as overlay.

**Step 1: Create WikiSidebar.tsx**

Create `client/src/pages/Learning/WikiSidebar.tsx`:

```tsx
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { type TreeNode, useContentTree } from '../../hooks/useContentTree';

interface WikiSidebarProps {
  selectedId: string | null;
  onSelect: (id: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

function TreeItem({
  node,
  depth,
  selectedId,
  onSelect,
}: {
  node: TreeNode;
  depth: number;
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const { getTitle } = useContentTree();
  const [expanded, setExpanded] = useState(true);
  const isFolder = !!node.children;
  const isSelected = node.id === selectedId;

  if (isFolder) {
    return (
      <div>
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1 w-full text-left px-2 py-1.5 text-sm text-gray-300 hover:text-white hover:bg-gray-800 rounded transition-colors"
          style={{ paddingLeft: `${depth * 16 + 8}px` }}
        >
          <span className="text-xs w-4 text-center">{expanded ? '▾' : '▸'}</span>
          <span className="font-medium">{getTitle(node)}</span>
        </button>
        {expanded && node.children && (
          <div>
            {node.children.map((child) => (
              <TreeItem
                key={child.id}
                node={child}
                depth={depth + 1}
                selectedId={selectedId}
                onSelect={onSelect}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <button
      onClick={() => onSelect(node.id)}
      className={`block w-full text-left px-2 py-1.5 text-sm rounded transition-colors ${
        isSelected
          ? 'bg-emerald-500/20 text-emerald-400'
          : 'text-gray-400 hover:text-white hover:bg-gray-800'
      }`}
      style={{ paddingLeft: `${depth * 16 + 24}px` }}
    >
      {getTitle(node)}
    </button>
  );
}

export default function WikiSidebar({ selectedId, onSelect, isOpen, onClose }: WikiSidebarProps) {
  const { tree } = useContentTree();
  const { t } = useTranslation();

  return (
    <>
      {/* Mobile overlay backdrop */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={onClose} />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-gray-900 border-r border-gray-800 z-50 transform transition-transform md:static md:translate-x-0 md:z-auto overflow-y-auto ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-4 border-b border-gray-800 flex items-center justify-between md:hidden">
          <span className="text-sm font-medium text-gray-300">{t('nav.learning')}</span>
          <button onClick={onClose} className="text-gray-400 hover:text-white">&times;</button>
        </div>
        <nav className="p-2">
          {tree.map((node) => (
            <TreeItem
              key={node.id}
              node={node}
              depth={0}
              selectedId={selectedId}
              onSelect={(id) => { onSelect(id); onClose(); }}
            />
          ))}
        </nav>
      </aside>
    </>
  );
}
```

**Step 2: Verify TypeScript compiles**

```bash
cd /Users/vicentezhu/claude-workspace/stock-dashboard/client && npx tsc --noEmit
```

**Step 3: Commit**

```bash
git add -A && git commit -m "feat: add WikiSidebar tree navigation component"
```

---

## Task 5: Create GlossaryTooltip and WikiArticle components

**Files:**
- Create: `client/src/pages/Learning/GlossaryTooltip.tsx`
- Create: `client/src/pages/Learning/WikiArticle.tsx`

**Context:** `WikiArticle` renders Markdown with `react-markdown`. It uses a custom text renderer that scans for glossary terms and wraps them with `GlossaryTooltip`. The tooltip shows on hover with term definition.

**Step 1: Create GlossaryTooltip.tsx**

Create `client/src/pages/Learning/GlossaryTooltip.tsx`:

```tsx
import { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { GlossaryTerm } from '../../data/glossary';

interface GlossaryTooltipProps {
  term: GlossaryTerm;
  children: React.ReactNode;
}

export default function GlossaryTooltip({ term, children }: GlossaryTooltipProps) {
  const [show, setShow] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(null);
  const { i18n } = useTranslation();
  const isZh = i18n.language === 'zh';

  const handleEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setShow(true);
  };

  const handleLeave = () => {
    timeoutRef.current = setTimeout(() => setShow(false), 200);
  };

  return (
    <span
      className="relative inline"
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    >
      <span className="border-b border-dotted border-emerald-400/60 text-emerald-300 cursor-help">
        {children}
      </span>
      {show && (
        <span
          className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-72 p-3 bg-gray-800 border border-gray-700 rounded-lg shadow-xl z-50 text-left"
          onMouseEnter={handleEnter}
          onMouseLeave={handleLeave}
        >
          <span className="block text-sm font-bold text-emerald-400 mb-1">
            {isZh ? term.termZh : term.termEn}
          </span>
          <span className="block text-xs text-gray-300 leading-relaxed">
            {isZh ? term.definitionZh : term.definitionEn}
          </span>
        </span>
      )}
    </span>
  );
}
```

**Step 2: Create WikiArticle.tsx**

Create `client/src/pages/Learning/WikiArticle.tsx`:

```tsx
import { useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import { useTranslation } from 'react-i18next';
import { glossaryTerms } from '../../data/glossary';
import GlossaryTooltip from './GlossaryTooltip';
import { useContentTree, type TreeNode } from '../../hooks/useContentTree';

interface WikiArticleProps {
  node: TreeNode;
  onOpenSidebar: () => void;
}

/**
 * Build a regex that matches any glossary term (en or zh).
 * Sorted by length descending so longer terms match first.
 */
function buildTermRegex(lang: string): { regex: RegExp; termMap: Map<string, typeof glossaryTerms[0]> } {
  const termMap = new Map<string, typeof glossaryTerms[0]>();

  const patterns: string[] = [];
  for (const term of glossaryTerms) {
    const text = lang === 'zh' ? term.termZh : term.termEn;
    termMap.set(text.toLowerCase(), term);
    patterns.push(text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  }

  // Sort by length descending so longer matches take priority
  patterns.sort((a, b) => b.length - a.length);

  const regex = new RegExp(`(${patterns.join('|')})`, 'gi');
  return { regex, termMap };
}

/**
 * Split text into segments, wrapping glossary terms with tooltips.
 */
function highlightTerms(text: string, lang: string): React.ReactNode[] {
  const { regex, termMap } = buildTermRegex(lang);
  const parts = text.split(regex);

  return parts.map((part, i) => {
    const term = termMap.get(part.toLowerCase());
    if (term) {
      return (
        <GlossaryTooltip key={`${term.id}-${i}`} term={term}>
          {part}
        </GlossaryTooltip>
      );
    }
    return part;
  });
}

export default function WikiArticle({ node, onOpenSidebar }: WikiArticleProps) {
  const { getContent, getTitle, getBreadcrumb, lang } = useContentTree();
  const { t } = useTranslation();

  const content = node.file ? getContent(node.file) : null;
  const breadcrumb = getBreadcrumb(node.id);

  // Memoize the regex building
  const termHighlighter = useMemo(() => {
    return (text: string) => highlightTerms(text, lang);
  }, [lang]);

  if (!content) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-500">
        {t('learning.selectArticle')}
      </div>
    );
  }

  return (
    <article className="flex-1 overflow-y-auto p-6 max-w-3xl">
      {/* Mobile sidebar toggle */}
      <button
        onClick={onOpenSidebar}
        className="mb-4 px-3 py-1.5 text-sm bg-gray-800 rounded hover:bg-gray-700 md:hidden"
      >
        ☰ {t('learning.tableOfContents')}
      </button>

      {/* Breadcrumb */}
      {breadcrumb && (
        <div className="text-sm text-gray-500 mb-4">
          {breadcrumb.map((n, i) => (
            <span key={n.id}>
              {i > 0 && <span className="mx-1">/</span>}
              <span className={i === breadcrumb.length - 1 ? 'text-gray-300' : ''}>
                {getTitle(n)}
              </span>
            </span>
          ))}
        </div>
      )}

      {/* Article title */}
      <h1 className="text-2xl font-bold mb-6">{getTitle(node)}</h1>

      {/* Markdown content with term highlighting */}
      <div className="prose prose-invert prose-emerald max-w-none
        prose-headings:text-white prose-p:text-gray-300 prose-p:leading-relaxed
        prose-strong:text-white prose-li:text-gray-300
        prose-hr:border-gray-700">
        <ReactMarkdown
          components={{
            // Custom text renderer: highlight glossary terms in paragraph text
            p: ({ children }) => {
              const processed = processChildren(children, termHighlighter);
              return <p>{processed}</p>;
            },
            li: ({ children }) => {
              const processed = processChildren(children, termHighlighter);
              return <li>{processed}</li>;
            },
          }}
        >
          {content}
        </ReactMarkdown>
      </div>
    </article>
  );
}

/**
 * Process React children: if a child is a string, run term highlighting on it.
 * Otherwise pass it through unchanged.
 */
function processChildren(
  children: React.ReactNode,
  highlighter: (text: string) => React.ReactNode[]
): React.ReactNode {
  if (!children) return children;
  if (typeof children === 'string') return highlighter(children);
  if (Array.isArray(children)) {
    return children.map((child, i) => {
      if (typeof child === 'string') {
        return <span key={i}>{highlighter(child)}</span>;
      }
      return child;
    });
  }
  return children;
}
```

**Step 3: Verify TypeScript compiles**

```bash
cd /Users/vicentezhu/claude-workspace/stock-dashboard/client && npx tsc --noEmit
```

**Step 4: Commit**

```bash
git add -A && git commit -m "feat: add WikiArticle with markdown rendering and glossary term highlighting"
```

---

## Task 6: Update Learning page and i18n, delete old components

**Files:**
- Modify: `client/src/pages/Learning/index.tsx` — full rewrite
- Modify: `client/src/i18n/en.json` — update learning keys
- Modify: `client/src/i18n/zh.json` — update learning keys
- Delete: `client/src/pages/Learning/LearningPaths.tsx`
- Delete: `client/src/pages/Learning/ChapterView.tsx`
- Delete: `client/src/pages/Learning/Quiz.tsx`
- Delete: `client/src/data/learningPaths.ts` (if not already deleted in Task 2)

**Step 1: Update i18n keys**

In `client/src/i18n/en.json`, replace the `"learning"` section with:

```json
"learning": {
  "glossary": "Glossary",
  "wiki": "Knowledge Base",
  "searchPlaceholder": "Search terms (English and Chinese)...",
  "definition": "Definition",
  "example": "Example",
  "relatedTerms": "Related Terms",
  "termCount": "{{count}} terms",
  "noResults": "No matching terms found",
  "selectArticle": "Select an article from the sidebar",
  "tableOfContents": "Table of Contents",
  "viewInGlossary": "View in Glossary",
  "category": {
    "all": "All",
    "basic": "Basic",
    "technical": "Technical",
    "financial": "Financial",
    "trading": "Trading"
  }
}
```

In `client/src/i18n/zh.json`, replace the `"learning"` section with:

```json
"learning": {
  "glossary": "术语词典",
  "wiki": "知识库",
  "searchPlaceholder": "搜索术语（支持中英文）...",
  "definition": "定义",
  "example": "示例",
  "relatedTerms": "相关术语",
  "termCount": "共 {{count}} 个术语",
  "noResults": "未找到匹配的术语",
  "selectArticle": "请从左侧目录选择文章",
  "tableOfContents": "目录",
  "viewInGlossary": "在术语词典中查看",
  "category": {
    "all": "全部",
    "basic": "基础",
    "technical": "技术分析",
    "financial": "财务指标",
    "trading": "交易策略"
  }
}
```

**Step 2: Rewrite Learning/index.tsx**

Replace `client/src/pages/Learning/index.tsx` with:

```tsx
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Glossary from './Glossary';
import WikiSidebar from './WikiSidebar';
import WikiArticle from './WikiArticle';
import { useContentTree } from '../../hooks/useContentTree';

type Tab = 'wiki' | 'glossary';

export default function Learning() {
  const { t } = useTranslation();
  const { findNode, getFirstArticle } = useContentTree();
  const [activeTab, setActiveTab] = useState<Tab>('wiki');
  const [selectedId, setSelectedId] = useState<string | null>(() => {
    const first = getFirstArticle();
    return first ? first.id : null;
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const selectedNode = selectedId ? findNode(selectedId) : null;

  return (
    <div className="h-full flex flex-col">
      <h1 className="text-2xl font-bold mb-4">{t('nav.learning')}</h1>

      {/* Tabs */}
      <div className="flex gap-1 mb-4 border-b border-gray-800">
        <button
          onClick={() => setActiveTab('wiki')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'wiki'
              ? 'border-emerald-400 text-emerald-400'
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          {t('learning.wiki')}
        </button>
        <button
          onClick={() => setActiveTab('glossary')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'glossary'
              ? 'border-emerald-400 text-emerald-400'
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          {t('learning.glossary')}
        </button>
      </div>

      {/* Tab content */}
      {activeTab === 'glossary' && <Glossary />}
      {activeTab === 'wiki' && (
        <div className="flex flex-1 min-h-0">
          <WikiSidebar
            selectedId={selectedId}
            onSelect={setSelectedId}
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
          />
          {selectedNode ? (
            <WikiArticle node={selectedNode} onOpenSidebar={() => setSidebarOpen(true)} />
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500">
              {t('learning.selectArticle')}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
```

**Step 3: Delete old learning components**

Delete these files:
- `client/src/pages/Learning/LearningPaths.tsx`
- `client/src/pages/Learning/ChapterView.tsx`
- `client/src/pages/Learning/Quiz.tsx`

If `client/src/data/learningPaths.ts` still exists, delete it too.

**Step 4: Install @tailwindcss/typography for prose classes (if needed)**

The `WikiArticle` uses `prose prose-invert` classes from Tailwind Typography. Check if the project uses Tailwind v4 (it does — `tailwindcss ^4.2.1`). In Tailwind v4, the typography plugin may work differently. If `prose` classes don't apply, add a manual styling approach instead. Try building first:

```bash
cd /Users/vicentezhu/claude-workspace/stock-dashboard/client && npx vite build
```

If build succeeds and prose styles work, no extra dependency needed. If prose classes are missing, add `@tailwindcss/typography`:

```bash
npm install @tailwindcss/typography
```

And import it in the CSS (Tailwind v4 uses CSS-based config):
```css
@import "tailwindcss";
@plugin "@tailwindcss/typography";
```

**Step 5: Verify the full build passes**

```bash
cd /Users/vicentezhu/claude-workspace/stock-dashboard/client && npx tsc --noEmit && npx vite build
```

**Step 6: Commit**

```bash
git add -A && git commit -m "feat: replace card-based learning with wiki knowledge base"
```

---

## Task 7: Visual testing and final polish

**Files:**
- Possibly adjust: `WikiArticle.tsx`, `WikiSidebar.tsx`, `GlossaryTooltip.tsx`, `index.tsx`

**Step 1: Start the dev servers**

```bash
cd /Users/vicentezhu/claude-workspace/stock-dashboard/server && node src/index.js &
cd /Users/vicentezhu/claude-workspace/stock-dashboard/client && npx vite --port 5173
```

**Step 2: Manual verification checklist**

Open `http://localhost:5173` and navigate to Learning:

1. Wiki tab shows by default with sidebar + article
2. Sidebar tree is fully expanded, all 15 articles accessible
3. Clicking an article loads it in the right pane
4. Breadcrumb shows correct path (e.g. Basics / What Are Stocks?)
5. Glossary terms in article text have dotted underline
6. Hovering glossary terms shows tooltip with definition
7. Switch to Glossary tab — works as before
8. Switch language (en/zh) — sidebar titles and article content change
9. On mobile width: sidebar hidden, "Table of Contents" button shows it as overlay

**Step 3: Fix any issues found during testing**

Common things to check:
- If `prose` classes don't render markdown nicely, switch to manual CSS or install `@tailwindcss/typography`
- If `import.meta.glob` path is wrong, adjust the path pattern in `useContentTree.ts`
- If tooltip position is off-screen, add boundary detection logic

**Step 4: Final commit**

```bash
git add -A && git commit -m "fix: polish wiki layout and styling"
```

---

## Summary

| Task | What | Files |
|------|------|-------|
| 1 | Install deps, clean backend | package.json, schema.prisma, index.js, learning.js, api.ts |
| 2 | Content tree + 15 markdown files | _index.json, 15 .md files, delete learningPaths.ts |
| 3 | Content loading hook | useContentTree.ts |
| 4 | Wiki sidebar component | WikiSidebar.tsx |
| 5 | Article renderer + glossary tooltip | WikiArticle.tsx, GlossaryTooltip.tsx |
| 6 | Wire everything together, delete old code | index.tsx, i18n files, delete old components |
| 7 | Visual testing + polish | Various adjustments |
