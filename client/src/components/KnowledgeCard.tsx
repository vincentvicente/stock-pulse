import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { glossaryMap } from '../data/glossary';
import type { GlossaryTerm } from '../data/glossary';

const categoryColors: Record<GlossaryTerm['category'], string> = {
  basic: 'bg-blue-500/20 text-blue-400',
  technical: 'bg-purple-500/20 text-purple-400',
  financial: 'bg-green-500/20 text-green-400',
  trading: 'bg-orange-500/20 text-orange-400',
};

interface KnowledgeCardProps {
  termId: string;
  anchorRect: DOMRect;
  onClose: () => void;
}

export default function KnowledgeCard({ termId, anchorRect, onClose }: KnowledgeCardProps) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const cardRef = useRef<HTMLDivElement>(null);

  const term = glossaryMap.get(termId);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (cardRef.current && !cardRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    // Delay adding the listener so the opening click doesn't immediately close the card
    const timer = setTimeout(() => {
      document.addEventListener('mousedown', handleClickOutside);
    }, 0);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [onClose]);

  // Close on scroll (anchorRect becomes stale)
  useEffect(() => {
    const handleScroll = () => onClose();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [onClose]);

  if (!term) {
    return null;
  }

  const isZh = i18n.language === 'zh';
  const definition = isZh ? term.definitionZh : term.definitionEn;
  const badgeColor = categoryColors[term.category];

  // Position: anchorRect is viewport-relative (from getBoundingClientRect),
  // and position:fixed is also viewport-relative, so no scroll offset needed.
  const cardWidth = 360;
  const cardEstimatedHeight = 240;
  const gap = 8;

  const spaceBelow = window.innerHeight - anchorRect.bottom;
  const showAbove = spaceBelow < cardEstimatedHeight + gap && anchorRect.top > cardEstimatedHeight + gap;

  const top = showAbove
    ? anchorRect.top - cardEstimatedHeight - gap
    : anchorRect.bottom + gap;

  let left = anchorRect.left + anchorRect.width / 2 - cardWidth / 2;
  left = Math.max(8, Math.min(left, window.innerWidth - cardWidth - 8));

  const handleViewInGlossary = () => {
    onClose();
    navigate(`/learning?term=${term.id}`);
  };

  const cardId = `knowledge-card-${termId}`;

  const card = (
    <div
      ref={cardRef}
      id={cardId}
      role="dialog"
      aria-label={`${term.termEn} - ${term.termZh}`}
      className="fixed z-50"
      style={{
        top: `${top}px`,
        left: `${left}px`,
        width: `${cardWidth}px`,
      }}
    >
      <div className="bg-gray-800 border border-gray-700 rounded-lg shadow-xl p-4">
        {/* Header: term name + category badge */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-semibold text-white text-sm">
            {term.termEn}{' '}
            <span className="text-gray-400">{term.termZh}</span>
          </h3>
          <span className={`text-xs px-2 py-0.5 rounded-full whitespace-nowrap ${badgeColor}`}>
            {t(`learning.category.${term.category}`)}
          </span>
        </div>

        {/* Definition — CSS line-clamp for consistent bilingual truncation */}
        <p className="text-sm text-gray-300 leading-relaxed mb-3 line-clamp-4">
          {definition}
        </p>

        {/* View in Glossary link */}
        <button
          onClick={handleViewInGlossary}
          className="text-xs text-emerald-400 hover:text-emerald-300 transition-colors"
        >
          {t('learning.viewInGlossary')} &rarr;
        </button>
      </div>
    </div>
  );

  return createPortal(card, document.body);
}
