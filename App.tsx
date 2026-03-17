import React from 'react';

import { AppProvider } from './src/context/AppContext';
import { MainTabsScreen } from './src/screens/MainTabsScreen';

export default function App() {
  return (
    <AppProvider>
      <MainTabsScreen />
    </AppProvider>
  );
}
