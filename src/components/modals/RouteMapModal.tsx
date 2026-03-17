import React from 'react';

import { Coordinates, Delivery } from '../../models/delivery';
import { DeliveryMapCard } from '../delivery/DeliveryMapCard';
import { BottomSheetModal } from '../common/BottomSheetModal';

type Props = {
  visible: boolean;
  deliveries: Delivery[];
  currentLocation: Coordinates | null;
  routeCoordinates: Coordinates[];
  onClose: () => void;
};

export function RouteMapModal({
  currentLocation,
  deliveries,
  onClose,
  routeCoordinates,
  visible,
}: Props) {
  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      title="Mapa da rota"
      subtitle="Visualizacao completa da ordem atual"
      scrollable={false}
    >
      <DeliveryMapCard
        deliveries={deliveries}
        currentLocation={currentLocation}
        routeCoordinates={routeCoordinates}
        embedded={false}
      />
    </BottomSheetModal>
  );
}
