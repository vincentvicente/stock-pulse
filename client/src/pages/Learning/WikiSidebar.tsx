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
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={onClose} />
      )}
      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-gray-900 border-r border-gray-800 z-50 transform transition-transform md:static md:translate-x-0 md:z-auto overflow-y-auto ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-4 border-b border-gray-800 flex items-center justify-between md:hidden">
          <span className="text-sm font-medium text-gray-300">{t('nav.learning')}</span>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-xl">&times;</button>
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
