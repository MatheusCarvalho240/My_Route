import React, { PropsWithChildren, createContext, useContext } from 'react';

import { useDeliveryPlanner } from '../hooks/useDeliveryPlanner';
import { useProfileSettings } from '../hooks/useProfileSettings';

type AppContextValue = {
  planner: ReturnType<typeof useDeliveryPlanner>;
  profile: ReturnType<typeof useProfileSettings>;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: PropsWithChildren) {
  const profile = useProfileSettings();
  const planner = useDeliveryPlanner(profile.profile.baseCoordinates);

  const value: AppContextValue = {
    planner,
    profile,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error('useAppContext deve ser usado dentro de AppProvider.');
  }

  return context;
}
