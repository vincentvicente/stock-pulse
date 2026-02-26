import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { GlossaryTerm } from '../../data/glossary';
import { glossaryTerms } from '../../data/glossary';

const categoryColors: Record<GlossaryTerm['category'], { badge: string; border: string }> = {
  basic: { badge: 'bg-blue-500/20 text-blue-400', border: 'border-blue-500/30' },
  technical: { badge: 'bg-purple-500/20 text-purple-400', border: 'border-purple-500/30' },
  financial: { badge: 'bg-green-500/20 text-green-400', border: 'border-green-500/30' },
  trading: { badge: 'bg-orange-500/20 text-orange-400', border: 'border-orange-500/30' },
};

interface GlossaryCardProps {
  term: GlossaryTerm;
  onRelatedClick: (id: string) => void;
}

export default function GlossaryCard({ term, onRelatedClick }: GlossaryCardProps) {
  const { t, i18n } = useTranslation();
  const [expanded, setExpanded] = useState(false);

  const isZh = i18n.language === 'zh';
  const definition = isZh ? term.definitionZh : term.definitionEn;
  const example = isZh ? term.exampleZh : term.exampleEn;
  const shortDef = definition.length > 100 ? definition.slice(0, 100) + '...' : definition;
  const colors = categoryColors[term.category];

  return (
    <div
      className={`rounded-xl border ${colors.border} bg-gray-900 p-5 cursor-pointer transition-all duration-200 hover:bg-gray-800/80`}
      onClick={() => setExpanded(!expanded)}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="font-semibold text-white">
          {term.termEn}{' '}
          <span className="text-gray-400">{term.termZh}</span>
        </h3>
        <span className={`text-xs px-2 py-0.5 rounded-full whitespace-nowrap ${colors.badge}`}>
          {t(`learning.category.${term.category}`)}
        </span>
      </div>

      {/* Short definition */}
      {!expanded && (
        <p className="text-sm text-gray-400 leading-relaxed">{shortDef}</p>
      )}

      {/* Expanded content */}
      {expanded && (
        <div className="space-y-4 mt-2">
          {/* Full definition */}
          <div>
            <h4 className="text-xs font-medium text-gray-500 uppercase mb-1">
              {t('learning.definition')}
            </h4>
            <p className="text-sm text-gray-300 leading-relaxed">{definition}</p>
          </div>

          {/* Example */}
          <div>
            <h4 className="text-xs font-medium text-gray-500 uppercase mb-1">
              {t('learning.example')}
            </h4>
            <p className="text-sm text-gray-400 leading-relaxed italic">{example}</p>
          </div>

          {/* Related terms */}
          {term.relatedTerms.length > 0 && (
            <div>
              <h4 className="text-xs font-medium text-gray-500 uppercase mb-2">
                {t('learning.relatedTerms')}
              </h4>
              <div className="flex flex-wrap gap-2">
                {term.relatedTerms.map((relId) => {
                  const related = glossaryTerms.find((g) => g.id === relId);
                  if (!related) return null;
                  return (
                    <button
                      key={relId}
                      onClick={(e) => {
                        e.stopPropagation();
                        onRelatedClick(relId);
                      }}
                      className="text-xs px-2 py-1 rounded-md bg-gray-800 text-emerald-400 hover:bg-gray-700 transition-colors"
                    >
                      {isZh ? related.termZh : related.termEn}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
