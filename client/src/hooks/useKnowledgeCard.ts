import { useState, useCallback, useMemo } from 'react';

export interface KnowledgeCardState {
  activeTermId: string | null;
  openCard: (termId: string) => void;
  closeCard: () => void;
}

export function useKnowledgeCard(): KnowledgeCardState {
  const [activeTermId, setActiveTermId] = useState<string | null>(null);

  const openCard = useCallback((termId: string) => {
    setActiveTermId(termId);
  }, []);

  const closeCard = useCallback(() => {
    setActiveTermId(null);
  }, []);

  return useMemo(() => ({
    activeTermId,
    openCard,
    closeCard,
  }), [activeTermId, openCard, closeCard]);
}
