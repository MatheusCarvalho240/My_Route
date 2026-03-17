import React, { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { AppHeader } from '../components/common/AppHeader';
import { QuickAccessCard } from '../components/delivery/QuickAccessCard';
import { RouteActionsCard } from '../components/delivery/RouteActionsCard';
import { DeliveryListModal } from '../components/modals/DeliveryListModal';
import { DeliveryFormModal } from '../components/modals/DeliveryFormModal';
import { RouteExecutionModal } from '../components/modals/RouteExecutionModal';
import { RouteMapModal } from '../components/modals/RouteMapModal';
import { useAppContext } from '../context/AppContext';
import { Delivery } from '../models/delivery';
import { theme } from '../styles/theme';

export function DeliveriesScreen() {
  const { planner } = useAppContext();
  const [isFormModalVisible, setFormModalVisible] = useState(false);
  const [isRouteExecutionVisible, setRouteExecutionVisible] = useState(false);
  const [isMapModalVisible, setMapModalVisible] = useState(false);
  const [isListModalVisible, setListModalVisible] = useState(false);
  const [editingDelivery, setEditingDelivery] = useState<Delivery | null>(null);
  const [hasRouteStarted, setHasRouteStarted] = useState(false);

  const formInitialValues = editingDelivery
    ? planner.getDeliveryFormValues(editingDelivery)
    : planner.defaultFormValues;

  async function handleSubmitDelivery(values: typeof formInitialValues) {
    if (editingDelivery) {
      const updated = await planner.updateDelivery(editingDelivery.id, values);

      if (updated) {
        setEditingDelivery(null);
      }

      return updated;
    }

    return planner.addDelivery(values);
  }

  return (
    <>
      <AppHeader title="Entregas" subtitle="Execucao, mapa e fila da rota" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <RouteActionsCard
          onRecalculateRoute={planner.recalculateRouteFromCurrentPosition}
          hasLocation={Boolean(planner.currentLocation || planner.analytics.currentRouteKm >= 0)}
        />

        <QuickAccessCard
          items={[
            {
              title: hasRouteStarted ? 'Continuar rota' : 'Iniciar rota',
              description: 'Abra o mapa detalhado, instrucoes e a fila da execucao.',
              badge: String(planner.analytics.currentRouteKm),
              onPress: () => {
                setHasRouteStarted(true);
                setRouteExecutionVisible(true);
              },
            },
            {
              title: 'Nova entrega',
              description: 'Cadastre mais um destino ou ajuste um endereco existente.',
              badge: String(planner.deliveries.length),
              onPress: () => setFormModalVisible(true),
            },
            {
              title: 'Mapa completo',
              description: 'Veja a polilinha e os pontos em tela dedicada.',
              badge: String(planner.routeCoordinates.length),
              onPress: () => setMapModalVisible(true),
            },
            {
              title: 'Fila da rota',
              description: 'Reordene e remova entregas fora da execucao.',
              badge: String(planner.deliveries.length),
              onPress: () => setListModalVisible(true),
            },
          ]}
        />
      </ScrollView>

      <DeliveryFormModal
        visible={isFormModalVisible}
        initialValues={formInitialValues}
        loadingCep={planner.loadingCep}
        loadingAdd={planner.loadingAdd}
        sanitizeCep={planner.sanitizeCep}
        title={editingDelivery ? 'Editar entrega' : 'Nova entrega'}
        subtitle={
          editingDelivery
            ? 'Atualize o endereco e mantenha a fila da rota sob controle'
            : 'Preencha os dados e deixe o CEP completar o restante'
        }
        onClose={() => {
          setFormModalVisible(false);
          setEditingDelivery(null);
        }}
        onLookupCep={planner.lookupCep}
        onSubmit={handleSubmitDelivery}
      />

      <RouteMapModal
        visible={isMapModalVisible}
        deliveries={planner.deliveries}
        currentLocation={planner.currentLocation ?? null}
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

      <RouteExecutionModal
        visible={isRouteExecutionVisible}
        deliveries={planner.deliveries}
        currentLocation={planner.currentLocation}
        routeCoordinates={planner.routeCoordinates}
        routeMetrics={planner.routeMetrics}
        liveNavigation={planner.liveNavigation}
        isLoadingNavigation={planner.isLoadingNavigation}
        navigationError={planner.navigationError}
        onMove={planner.moveDelivery}
        onEdit={(delivery) => {
          setRouteExecutionVisible(false);
          setEditingDelivery(delivery);
          setFormModalVisible(true);
        }}
        onCancel={planner.cancelDelivery}
        onConfirm={planner.markArrival}
        onClose={() => setRouteExecutionVisible(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: theme.spacing.md,
    paddingBottom: 40,
    gap: theme.spacing.md,
  },
});
