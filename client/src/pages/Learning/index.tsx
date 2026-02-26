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
