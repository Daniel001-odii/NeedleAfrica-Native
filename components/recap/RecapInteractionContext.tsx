import React, { createContext, useContext } from 'react';

interface RecapInteractionContextValue {
  notifyInteraction: () => void;
  goToSummary: () => void;
}

const RecapInteractionContext = createContext<RecapInteractionContextValue>({
  notifyInteraction: () => {},
  goToSummary: () => {},
});

export const RecapInteractionProvider = RecapInteractionContext.Provider;

export function useRecapInteraction() {
  return useContext(RecapInteractionContext);
}
