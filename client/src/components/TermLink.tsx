import { useRef, useState, useCallback } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { glossaryMap } from '../data/glossary';
import { useKnowledgeCardContext } from '../contexts/KnowledgeCardContext';
import KnowledgeCard from './KnowledgeCard';

interface TermLinkProps {
  termId: string;
  children?: ReactNode;
}

export default function TermLink({ termId, children }: TermLinkProps) {
  const { i18n } = useTranslation();
  const triggerRef = useRef<HTMLSpanElement>(null);

  // Try to use context (shared state across all TermLinks), fall back to local state
  const contextState = useKnowledgeCardContext();
  const [localActiveTermId, setLocalActiveTermId] = useState<string | null>(null);

  const hasContext = contextState !== null;
  const activeTermId = hasContext ? contextState.activeTermId : localActiveTermId;
  const isThisCardOpen = activeTermId === termId;

  const [anchorRect, setAnchorRect] = useState<DOMRect | null>(null);

  const term = glossaryMap.get(termId);
  const isZh = i18n.language === 'zh';

  const handleClick = useCallback(() => {
    if (isThisCardOpen) {
      if (hasContext) {
        contextState.closeCard();
      } else {
        setLocalActiveTermId(null);
      }
      setAnchorRect(null);
    } else {
      const rect = triggerRef.current?.getBoundingClientRect() ?? null;
      setAnchorRect(rect);
      if (hasContext) {
        contextState.openCard(termId);
      } else {
        setLocalActiveTermId(termId);
      }
    }
  }, [isThisCardOpen, hasContext, contextState, termId]);

  const handleClose = useCallback(() => {
    if (hasContext) {
      contextState.closeCard();
    } else {
      setLocalActiveTermId(null);
    }
    setAnchorRect(null);
  }, [hasContext, contextState]);

  // Display text: use children if provided, otherwise look up the term
  let displayText: ReactNode = children;
  if (!displayText && term) {
    displayText = isZh
      ? `${term.termZh} (${term.termEn})`
      : `${term.termEn} (${term.termZh})`;
  }
  if (!displayText) {
    displayText = termId;
  }

  const cardId = `knowledge-card-${termId}`;

  return (
    <>
      <span
        ref={triggerRef}
        onClick={handleClick}
        className="text-emerald-400 border-b border-dotted border-emerald-400 cursor-pointer hover:text-emerald-300 hover:border-emerald-300 transition-colors"
        role="button"
        tabIndex={0}
        aria-expanded={isThisCardOpen}
        aria-haspopup="dialog"
        aria-controls={isThisCardOpen ? cardId : undefined}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleClick();
          }
        }}
      >
        {displayText}
      </span>
      {isThisCardOpen && anchorRect && (
        <KnowledgeCard
          termId={termId}
          anchorRect={anchorRect}
          onClose={handleClose}
        />
      )}
    </>
  );
}
