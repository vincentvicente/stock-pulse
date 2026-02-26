import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import { useKnowledgeCard } from '../hooks/useKnowledgeCard';
import type { KnowledgeCardState } from '../hooks/useKnowledgeCard';

const KnowledgeCardContext = createContext<KnowledgeCardState | null>(null);

export function useKnowledgeCardContext(): KnowledgeCardState | null {
  return useContext(KnowledgeCardContext);
}

interface KnowledgeCardProviderProps {
  children: ReactNode;
}

export function KnowledgeCardProvider({ children }: KnowledgeCardProviderProps) {
  const cardState = useKnowledgeCard();

  return (
    <KnowledgeCardContext.Provider value={cardState}>
      {children}
    </KnowledgeCardContext.Provider>
  );
}
