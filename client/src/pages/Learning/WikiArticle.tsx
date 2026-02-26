import { useMemo } from 'react';
import Markdown from 'react-markdown';
import { useTranslation } from 'react-i18next';
import { glossaryTerms } from '../../data/glossary';
import GlossaryTooltip from './GlossaryTooltip';
import { useContentTree, type TreeNode } from '../../hooks/useContentTree';

interface WikiArticleProps {
  node: TreeNode;
  onOpenSidebar: () => void;
}

function buildTermRegex(lang: string): { regex: RegExp; termMap: Map<string, typeof glossaryTerms[0]> } {
  const termMap = new Map<string, typeof glossaryTerms[0]>();
  const patterns: string[] = [];
  for (const term of glossaryTerms) {
    const text = lang === 'zh' ? term.termZh : term.termEn;
    termMap.set(text.toLowerCase(), term);
    patterns.push(text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  }
  patterns.sort((a, b) => b.length - a.length);
  const regex = new RegExp(`(${patterns.join('|')})`, 'gi');
  return { regex, termMap };
}

function highlightTerms(text: string, lang: string): React.ReactNode[] {
  const { regex, termMap } = buildTermRegex(lang);
  const parts = text.split(regex);
  return parts.map((part, i) => {
    const term = termMap.get(part.toLowerCase());
    if (term) {
      return <GlossaryTooltip key={`${term.id}-${i}`} term={term}>{part}</GlossaryTooltip>;
    }
    return part;
  });
}

function processChildren(
  children: React.ReactNode,
  highlighter: (text: string) => React.ReactNode[]
): React.ReactNode {
  if (!children) return children;
  if (typeof children === 'string') return highlighter(children);
  if (Array.isArray(children)) {
    return children.map((child, i) => {
      if (typeof child === 'string') return <span key={i}>{highlighter(child)}</span>;
      return child;
    });
  }
  return children;
}

export default function WikiArticle({ node, onOpenSidebar }: WikiArticleProps) {
  const { getContent, getTitle, getBreadcrumb, lang } = useContentTree();
  const { t } = useTranslation();
  const content = node.file ? getContent(node.file) : null;
  const breadcrumb = getBreadcrumb(node.id);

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
      <button
        onClick={onOpenSidebar}
        className="mb-4 px-3 py-1.5 text-sm bg-gray-800 rounded hover:bg-gray-700 md:hidden"
      >
        ☰ {t('learning.tableOfContents')}
      </button>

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

      <div className="wiki-article text-gray-300 leading-relaxed">
        <Markdown
          components={{
            h1: ({ children }) => <h1 className="text-2xl font-bold text-white mb-4 mt-6 first:mt-0">{children}</h1>,
            h2: ({ children }) => <h2 className="text-xl font-semibold text-white mb-3 mt-5">{children}</h2>,
            h3: ({ children }) => <h3 className="text-lg font-semibold text-white mb-2 mt-4">{children}</h3>,
            p: ({ children }) => {
              const processed = processChildren(children, termHighlighter);
              return <p className="mb-4 text-gray-300 leading-relaxed">{processed}</p>;
            },
            li: ({ children }) => {
              const processed = processChildren(children, termHighlighter);
              return <li className="mb-1 text-gray-300">{processed}</li>;
            },
            ul: ({ children }) => <ul className="list-disc pl-6 mb-4">{children}</ul>,
            ol: ({ children }) => <ol className="list-decimal pl-6 mb-4">{children}</ol>,
            strong: ({ children }) => <strong className="text-white font-semibold">{children}</strong>,
            hr: () => <hr className="border-gray-700 my-6" />,
            blockquote: ({ children }) => <blockquote className="border-l-4 border-emerald-400/40 pl-4 italic text-gray-400 my-4">{children}</blockquote>,
          }}
        >
          {content}
        </Markdown>
      </div>
    </article>
  );
}
