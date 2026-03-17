import React from 'react';
import { Alert } from 'react-native';

import {
  CancellationReason,
  Coordinates,
  Delivery,
  RouteMetrics,
  RouteNavigation,
} from '../../models/delivery';
import { DeliveryMapCard } from '../delivery/DeliveryMapCard';
import {
  cancellationReasonEntries,
  RouteExecutionCard,
} from '../delivery/RouteExecutionCard';
import { BottomSheetModal } from '../common/BottomSheetModal';

type Props = {
  visible: boolean;
  deliveries: Delivery[];
  currentLocation: Coordinates | null;
  routeCoordinates: Coordinates[];
  routeMetrics: RouteMetrics;
  liveNavigation: RouteNavigation;
  isLoadingNavigation: boolean;
  navigationError: string | null;
  onMove: (deliveryId: string, direction: 'up' | 'down') => void;
  onEdit: (delivery: Delivery) => void;
  onCancel: (deliveryId: string, reason: CancellationReason) => void;
  onConfirm: (deliveryId: string) => void;
  onClose: () => void;
};

export function RouteExecutionModal({
  currentLocation,
  deliveries,
  isLoadingNavigation,
  liveNavigation,
  navigationError,
  onClose,
  onConfirm,
  onCancel,
  onEdit,
  onMove,
  routeCoordinates,
  routeMetrics,
  visible,
}: Props) {
  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      title="Rota em andamento"
      subtitle="Revise a ordem, ajuste a fila e confirme cada entrega"
    >
      <DeliveryMapCard
        deliveries={deliveries}
        currentLocation={currentLocation}
        routeCoordinates={routeCoordinates}
      />
      <RouteExecutionCard
        deliveries={deliveries}
        navigation={liveNavigation}
        isLoadingNavigation={isLoadingNavigation}
        metrics={routeMetrics}
        navigationError={navigationError}
        onMove={onMove}
        onEdit={(delivery) => {
          onClose();
          onEdit(delivery);
        }}
        onCancel={(deliveryId) => {
          Alert.alert('Cancelar entrega', 'Selecione o motivo do cancelamento.', [
            ...cancellationReasonEntries.map(([reason, label]) => ({
              text: label,
              onPress: () => onCancel(deliveryId, reason),
            })),
            { text: 'Voltar', style: 'cancel' as const },
          ]);
        }}
        onConfirm={(deliveryId) => {
          onConfirm(deliveryId);
        }}
      />
    </BottomSheetModal>
  );
}
