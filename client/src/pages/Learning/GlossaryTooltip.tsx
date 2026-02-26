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
