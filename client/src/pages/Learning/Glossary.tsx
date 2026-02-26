import { useState, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { glossaryTerms } from '../../data/glossary';
import GlossaryCard from './GlossaryCard';

const categories = ['all', 'basic', 'technical', 'financial', 'trading'] as const;
type CategoryFilter = (typeof categories)[number];

export default function Glossary() {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const filtered = useMemo(() => {
    let terms = glossaryTerms;

    // Category filter
    if (category !== 'all') {
      terms = terms.filter((term) => term.category === category);
    }

    // Search filter - search across both languages
    if (search.trim()) {
      const query = search.trim().toLowerCase();
      terms = terms.filter(
        (term) =>
          term.termEn.toLowerCase().includes(query) ||
          term.termZh.includes(query) ||
          term.definitionEn.toLowerCase().includes(query) ||
          term.definitionZh.includes(query)
      );
    }

    return terms;
  }, [search, category]);

  const handleRelatedClick = (id: string) => {
    // Find which category the related term belongs to
    const relatedTerm = glossaryTerms.find((t) => t.id === id);
    if (!relatedTerm) return;

    // If the current filter hides the related term, switch to 'all'
    if (category !== 'all' && relatedTerm.category !== category) {
      setCategory('all');
    }

    // Clear search to ensure the term is visible
    setSearch('');

    // Scroll to the card after state updates
    setTimeout(() => {
      const el = cardRefs.current[id];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.classList.add('ring-2', 'ring-emerald-400');
        setTimeout(() => {
          el.classList.remove('ring-2', 'ring-emerald-400');
        }, 2000);
      }
    }, 100);
  };

  return (
    <div>
      {/* Search bar */}
      <div className="mb-6">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t('learning.searchPlaceholder')}
          className="w-full md:w-96 px-4 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition-colors"
        />
      </div>

      {/* Category tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              category === cat
                ? 'bg-emerald-500 text-white'
                : 'bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700'
            }`}
          >
            {t(`learning.category.${cat}`)}
          </button>
        ))}
      </div>

      {/* Results count */}
      <p className="text-sm text-gray-500 mb-4">
        {t('learning.termCount', { count: filtered.length })}
      </p>

      {/* Cards grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((term) => (
            <div
              key={term.id}
              ref={(el) => {
                cardRefs.current[term.id] = el;
              }}
              className="transition-all duration-300 rounded-xl"
            >
              <GlossaryCard term={term} onRelatedClick={handleRelatedClick} />
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 text-gray-500">
          {t('learning.noResults')}
        </div>
      )}
    </div>
  );
}
