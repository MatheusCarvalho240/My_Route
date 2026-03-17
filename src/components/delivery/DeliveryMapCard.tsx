import React from 'react';
import { StyleSheet } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';

import {
  Coordinates,
  Delivery,
  STATUS_ACTIVE,
  STATUS_DONE,
} from '../../models/delivery';
import { theme } from '../../styles/theme';
import { SectionCard } from '../common/SectionCard';

type Props = {
  deliveries: Delivery[];
  currentLocation: Coordinates | null;
  routeCoordinates: Coordinates[];
  embedded?: boolean;
};

export function DeliveryMapCard({
  currentLocation,
  deliveries,
  routeCoordinates,
  embedded = true,
}: Props) {
  const content = (
    <>
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: currentLocation?.latitude ?? -23.55052,
          longitude: currentLocation?.longitude ?? -46.633308,
          latitudeDelta: 0.15,
          longitudeDelta: 0.15,
        }}
      >
        {currentLocation ? (
          <Marker
            coordinate={currentLocation}
            title="Minha localizacao"
            pinColor={theme.colors.location}
          />
        ) : null}

        {deliveries.map((delivery, index) => {
          if (delivery.latitude === null || delivery.longitude === null) {
            return null;
          }

          return (
            <Marker
              key={delivery.id}
              coordinate={{
                latitude: delivery.latitude,
                longitude: delivery.longitude,
              }}
              title={`${index + 1} - ${delivery.status.toUpperCase()}`}
              description={delivery.fullAddress}
              pinColor={getPinColor(delivery.status)}
            />
          );
        })}

        {routeCoordinates.length > 1 ? (
          <Polyline coordinates={routeCoordinates} strokeWidth={4} />
        ) : null}
      </MapView>
    </>
  );

  if (!embedded) {
    return content;
  }

  return (
    <SectionCard title="Mapa da rota" subtitle="Visualizacao da sequencia atual">
      {content}
    </SectionCard>
  );
}

function getPinColor(status: Delivery['status']) {
  if (status === STATUS_DONE) {
    return theme.colors.done;
  }

  if (status === STATUS_ACTIVE) {
    return theme.colors.active;
  }

  return theme.colors.pending;
}

const styles = StyleSheet.create({
  map: {
    width: '100%',
    height: 320,
    borderRadius: theme.radius.md,
  },
});
