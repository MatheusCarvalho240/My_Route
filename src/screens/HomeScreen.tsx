import React, { useState } from 'react';
import {
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { HomeOverviewCard } from '../components/delivery/HomeOverviewCard';
import { QuickAccessCard } from '../components/delivery/QuickAccessCard';
import { RouteActionsCard } from '../components/delivery/RouteActionsCard';
import { RouteSummaryCard } from '../components/delivery/RouteSummaryCard';
import { ActiveDeliveryModal } from '../components/modals/ActiveDeliveryModal';
import { DeliveryListModal } from '../components/modals/DeliveryListModal';
import { DeliveryFormModal } from '../components/modals/DeliveryFormModal';
import { RouteMapModal } from '../components/modals/RouteMapModal';
import { useDeliveryPlanner } from '../hooks/useDeliveryPlanner';
import { theme } from '../styles/theme';

export function HomeScreen() {
  const planner = useDeliveryPlanner();
  const [isFormModalVisible, setFormModalVisible] = useState(false);
  const [isActiveModalVisible, setActiveModalVisible] = useState(false);
  const [isMapModalVisible, setMapModalVisible] = useState(false);
  const [isListModalVisible, setListModalVisible] = useState(false);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>Painel do entregador</Text>
          <Text style={styles.title}>Roteirizador</Text>
          <Text style={styles.subtitle}>
            O topo fica fixo. O restante rola com foco no que importa agora.
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <HomeOverviewCard
          activeDelivery={planner.activeDelivery}
          total={planner.stats.total}
          pending={planner.stats.pending}
          done={planner.stats.done}
          onOpenAddModal={() => setFormModalVisible(true)}
          onOpenActiveModal={() => setActiveModalVisible(true)}
        />

        <RouteSummaryCard
          total={planner.stats.total}
          pending={planner.stats.pending}
          done={planner.stats.done}
          activeDelivery={planner.activeDelivery}
          hasLocation={Boolean(planner.currentLocation)}
        />

        <RouteActionsCard
          onRecalculateRoute={planner.recalculateRouteFromCurrentPosition}
          hasLocation={Boolean(planner.currentLocation)}
        />

        <QuickAccessCard
          items={[
            {
              title: 'Mapa da rota',
              description: 'Abra o mapa completo quando precisar validar a sequencia.',
              badge: String(planner.routeCoordinates.length),
              onPress: () => setMapModalVisible(true),
            },
            {
              title: 'Lista de entregas',
              description: 'Reordene, revise e remova entregas em uma tela dedicada.',
              badge: String(planner.deliveries.length),
              onPress: () => setListModalVisible(true),
            },
          ]}
        />
      </ScrollView>

      <DeliveryFormModal
        visible={isFormModalVisible}
        initialValues={planner.defaultFormValues}
        loadingCep={planner.loadingCep}
        loadingAdd={planner.loadingAdd}
        sanitizeCep={planner.sanitizeCep}
        onClose={() => setFormModalVisible(false)}
        onLookupCep={planner.lookupCep}
        onSubmit={planner.addDelivery}
      />

      <ActiveDeliveryModal
        visible={isActiveModalVisible}
        delivery={planner.activeDelivery}
        onClose={() => setActiveModalVisible(false)}
        onConfirmArrival={planner.markArrival}
      />

      <RouteMapModal
        visible={isMapModalVisible}
        deliveries={planner.deliveries}
        currentLocation={planner.currentLocation}
        routeCoordinates={planner.routeCoordinates}
        onClose={() => setMapModalVisible(false)}
      />

      <DeliveryListModal
        visible={isListModalVisible}
        deliveries={planner.deliveries}
        onMove={planner.moveDelivery}
        onDelete={planner.deleteDelivery}
        onClose={() => setListModalVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    paddingHorizontal: theme.spacing.md,
    paddingTop:
      Platform.OS === 'android'
        ? (StatusBar.currentHeight ?? 0) + theme.spacing.sm
        : theme.spacing.sm,
    paddingBottom: theme.spacing.md,
    backgroundColor: theme.colors.background,
    borderBottomWidth: 1,
    borderBottomColor: '#E5EAF2',
  },
  content: {
    padding: theme.spacing.md,
    paddingBottom: 40,
  },
  eyebrow: {
    color: theme.colors.primary,
    fontWeight: '800',
    textTransform: 'uppercase',
    fontSize: 12,
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  title: {
    color: theme.colors.text,
    fontSize: 30,
    fontWeight: '800',
    marginBottom: 4,
  },
  subtitle: {
    color: theme.colors.textMuted,
    lineHeight: 20,
  },
});
