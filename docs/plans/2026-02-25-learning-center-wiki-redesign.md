# Learning Center Wiki Redesign

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Replace the card-based learning paths with a Wiki/knowledge-base style learning center driven by Markdown files with tree navigation and glossary term auto-highlighting.

**Architecture:** Markdown files in `client/src/content/` with a `_index.json` tree definition. Vite loads all `.md` files at build time via `import.meta.glob`. React-markdown renders articles. Glossary terms from existing `glossary.ts` are auto-highlighted in article text with hover tooltips.

**Tech Stack:** React 19, TypeScript, Vite 7, react-markdown, gray-matter (frontmatter parsing), existing glossary.ts data

---

## Design Decisions

### Content Source: Markdown Files (Option A)
- `.md` files in `client/src/content/` directory
- Tree structure defined in `_index.json`
- Adding content = new `.md` file + one line in `_index.json`
- No backend changes needed
- Vite dev mode provides hot-reload on file changes

### UI: Left sidebar tree + right article pane
- Left: collapsible tree directory, current item highlighted
- Right: full Markdown article, scrollable long-form reading
- Mobile: sidebar collapses into a top button/overlay
- Glossary tab preserved alongside the Wiki tab

### Features
- **Tree navigation** — multi-level collapsible directory
- **Glossary term auto-highlight** — terms from glossary.ts matched in article text, hover shows definition tooltip
- **Bilingual** — each `.md` file contains both Chinese and English content separated by `## ` headers; frontmatter has `titleEn` and `titleZh`
- **No quizzes** — pure knowledge base reading experience
- **No progress tracking** — removed LearningProgress model and routes

---

## Content Structure

```
client/src/content/
├── _index.json              ← tree definition
├── basics/
│   ├── what-are-stocks.md
│   ├── market-structure.md
│   ├── trading-hours.md
│   ├── indices.md
│   └── stock-quotes.md
├── analysis/
│   ├── financial-statements.md
│   ├── valuation-metrics.md
│   ├── technical-basics.md
│   ├── chart-patterns.md
│   └── sector-analysis.md
└── practical/
    ├── portfolio-building.md
    ├── diversification.md
    ├── risk-management.md
    ├── buy-sell-timing.md
    └── performance-measurement.md
```

### Markdown File Format

```markdown
---
titleEn: "What Are Stocks?"
titleZh: "什么是股票？"
---

## 什么是股票？

股票代表一家公司的所有权份额...

## What Are Stocks?

A stock represents a share of ownership...
```

### _index.json Format

```json
{
  "tree": [
    {
      "id": "basics",
      "titleEn": "Basics",
      "titleZh": "基础知识",
      "children": [
        { "id": "what-are-stocks", "file": "basics/what-are-stocks.md" },
        { "id": "market-structure", "file": "basics/market-structure.md" },
        { "id": "trading-hours", "file": "basics/trading-hours.md" },
        { "id": "indices", "file": "basics/indices.md" },
        { "id": "stock-quotes", "file": "basics/stock-quotes.md" }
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
            { "id": "technical-basics", "file": "analysis/technical-basics.md" },
            { "id": "chart-patterns", "file": "analysis/chart-patterns.md" }
          ]
        },
        {
          "id": "fundamental",
          "titleEn": "Fundamental Analysis",
          "titleZh": "基本面分析",
          "children": [
            { "id": "financial-statements", "file": "analysis/financial-statements.md" },
            { "id": "valuation-metrics", "file": "analysis/valuation-metrics.md" },
            { "id": "sector-analysis", "file": "analysis/sector-analysis.md" }
          ]
        }
      ]
    },
    {
      "id": "practical",
      "titleEn": "Practical Skills",
      "titleZh": "实战技巧",
      "children": [
        { "id": "portfolio-building", "file": "practical/portfolio-building.md" },
        { "id": "diversification", "file": "practical/diversification.md" },
        { "id": "risk-management", "file": "practical/risk-management.md" },
        { "id": "buy-sell-timing", "file": "practical/buy-sell-timing.md" },
        { "id": "performance-measurement", "file": "practical/performance-measurement.md" }
      ]
    }
  ]
}
```

---

## UI Layout

### Desktop (md+)

```
┌──────────────────────────────────────────────────┐
│  [Wiki]  [Glossary]                               │
├──────────┬───────────────────────────────────────┤
│ Tree     │  Article content rendered from .md     │
│ sidebar  │  with glossary term highlighting       │
│ (250px)  │                                        │
│          │  Terms like "股票" or "ETF" appear      │
│          │  with dotted underline; hover shows     │
│          │  tooltip with definition               │
├──────────┴───────────────────────────────────────┤
```

### Mobile (<md)

- Sidebar hidden by default
- Toggle button at top to show sidebar as overlay
- Article takes full width

### Glossary Tooltip

When a glossary term is detected in article text:
- Rendered with `border-bottom: dotted` underline
- On hover: shows a floating card with term name + short definition (both languages)
- Click: navigates to the Glossary tab with that term highlighted

---

## Files to Create/Modify/Delete

### New Files
| File | Purpose |
|------|---------|
| `client/src/content/_index.json` | Tree structure definition |
| `client/src/content/**/*.md` (15 files) | Article content migrated from learningPaths.ts |
| `client/src/pages/Learning/WikiSidebar.tsx` | Collapsible tree directory component |
| `client/src/pages/Learning/WikiArticle.tsx` | Markdown renderer with term highlighting |
| `client/src/pages/Learning/GlossaryTooltip.tsx` | Hover tooltip for glossary terms |
| `client/src/hooks/useContentTree.ts` | Hook to load _index.json + resolve .md files |

### Modified Files
| File | Change |
|------|--------|
| `client/src/pages/Learning/index.tsx` | Replace LearningPaths tab with Wiki layout (sidebar + article) |
| `client/src/i18n/en.json` | Add wiki-related i18n keys, remove learning path keys |
| `client/src/i18n/zh.json` | Same |
| `server/src/routes/learning.js` | Remove progress update route (keep empty or remove entirely) |
| `server/src/index.js` | Remove learning routes if fully empty |

### Deleted Files
| File | Reason |
|------|--------|
| `client/src/pages/Learning/LearningPaths.tsx` | Replaced by Wiki |
| `client/src/pages/Learning/ChapterView.tsx` | Replaced by WikiArticle |
| `client/src/pages/Learning/Quiz.tsx` | Feature removed |
| `client/src/data/learningPaths.ts` | Content migrated to .md files |

### Kept Files (unchanged)
| File | Reason |
|------|--------|
| `client/src/pages/Learning/Glossary.tsx` | Glossary tab preserved |
| `client/src/pages/Learning/GlossaryCard.tsx` | Glossary cards preserved |
| `client/src/data/glossary.ts` | Used by Glossary page AND term highlighting |

---

## New Dependencies

- `react-markdown` — Render Markdown as React components
- `gray-matter` (optional) — Parse frontmatter from .md files; alternatively, keep all metadata in `_index.json` and skip this dependency

---

## Database Changes

- Remove `LearningProgress` model from `schema.prisma`
- Run migration to drop `learning_progress` table

---

## Removed Backend

- Remove `PUT /api/learning/progress/:chapterId`
- Remove `GET /api/learning/progress`
- Remove or simplify `server/src/routes/learning.js`
- Remove `learningApi` from `client/src/services/api.ts`
