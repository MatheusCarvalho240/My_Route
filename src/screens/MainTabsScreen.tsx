import React, { useState } from 'react';
import { SafeAreaView, StyleSheet, View } from 'react-native';

import { TabBar, AppTab } from '../components/common/TabBar';
import { theme } from '../styles/theme';
import { DashboardScreen } from './DashboardScreen';
import { DeliveriesScreen } from './DeliveriesScreen';
import { HomeTabScreen } from './HomeTabScreen';
import { ProfileScreen } from './ProfileScreen';

export function MainTabsScreen() {
  const [activeTab, setActiveTab] = useState<AppTab>('home');

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {activeTab === 'home' ? <HomeTabScreen onNavigate={setActiveTab} /> : null}
        {activeTab === 'deliveries' ? <DeliveriesScreen /> : null}
        {activeTab === 'dashboard' ? <DashboardScreen /> : null}
        {activeTab === 'profile' ? <ProfileScreen /> : null}
      </View>
      <TabBar activeTab={activeTab} onChange={setActiveTab} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    flex: 1,
  },
});
