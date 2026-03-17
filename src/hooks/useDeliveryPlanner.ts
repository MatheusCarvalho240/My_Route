import { useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';

import {
  Coordinates,
  Delivery,
  DeliveryFormData,
  EMPTY_DELIVERY_FORM,
  STATUS_ACTIVE,
  STATUS_DONE,
} from '../models/delivery';
import {
  buildFullAddress,
  fetchAddressByCep,
  geocodeAddress,
  sanitizeCep,
} from '../services/addressService';
import { requestCurrentLocation } from '../services/locationService';
import {
  buildRoutePolyline,
  markFirstAsActive,
  optimizeRoute,
} from '../utils/deliveryRoute';

export function useDeliveryPlanner() {
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [currentLocation, setCurrentLocation] = useState<Coordinates | null>(null);
  const [loadingCep, setLoadingCep] = useState(false);
  const [loadingAdd, setLoadingAdd] = useState(false);

  useEffect(() => {
    async function loadLocation() {
      try {
        const location = await requestCurrentLocation();

        if (!location) {
          Alert.alert(
            'Permissao negada',
            'A localizacao e necessaria para otimizar a rota.'
          );
          return;
        }

        setCurrentLocation(location);
      } catch (error) {
        console.error('Erro ao obter localizacao:', error);
      }
    }

    loadLocation();
  }, []);

  async function lookupCep(cep: string) {
    const cleanCep = sanitizeCep(cep);

    if (cleanCep.length !== 8) {
      Alert.alert('CEP invalido', 'Digite um CEP com 8 numeros.');
      return null;
    }

    try {
      setLoadingCep(true);
      return await fetchAddressByCep(cleanCep);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Nao foi possivel consultar o CEP.';
      Alert.alert('Erro', message);
      return null;
    } finally {
      setLoadingCep(false);
    }
  }

  async function addDelivery(form: DeliveryFormData) {
    if (!form.cep || !form.number || !form.street || !form.city || !form.stateUf) {
      Alert.alert(
        'Campos obrigatorios',
        'Preencha CEP, numero, rua, cidade e UF.'
      );
      return false;
    }

    try {
      setLoadingAdd(true);

      const fullAddress = buildFullAddress(form);
      const coordinates = await geocodeAddress(fullAddress);

      const newDelivery: Delivery = {
        id: `${Date.now()}`,
        cep: sanitizeCep(form.cep),
        number: form.number,
        street: form.street,
        neighborhood: form.neighborhood,
        city: form.city,
        state: form.stateUf,
        fullAddress,
        latitude: coordinates?.latitude ?? null,
        longitude: coordinates?.longitude ?? null,
        status: deliveries.length === 0 ? STATUS_ACTIVE : 'pending',
      };

      const optimized = optimizeRoute([...deliveries, newDelivery], currentLocation);
      setDeliveries(markFirstAsActive(optimized));
      return true;
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Nao foi possivel adicionar a entrega.');
      return false;
    } finally {
      setLoadingAdd(false);
    }
  }

  function recalculateRouteFromCurrentPosition() {
    const openItems = deliveries.filter((delivery) => delivery.status !== STATUS_DONE);
    const doneItems = deliveries.filter((delivery) => delivery.status === STATUS_DONE);
    const optimizedOpen = optimizeRoute(openItems, currentLocation);

    setDeliveries(markFirstAsActive([...doneItems, ...optimizedOpen]));
  }

  function moveDelivery(deliveryId: string, direction: 'up' | 'down') {
    const doneItems = deliveries.filter((delivery) => delivery.status === STATUS_DONE);
    const openItems = deliveries.filter((delivery) => delivery.status !== STATUS_DONE);
    const currentIndex = openItems.findIndex((delivery) => delivery.id === deliveryId);

    if (currentIndex < 0) {
      return;
    }

    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;

    if (targetIndex < 0 || targetIndex >= openItems.length) {
      return;
    }

    const reordered = [...openItems];
    [reordered[currentIndex], reordered[targetIndex]] = [
      reordered[targetIndex],
      reordered[currentIndex],
    ];

    setDeliveries(markFirstAsActive([...doneItems, ...reordered]));
  }

  function markArrival(deliveryId: string) {
    const updated = deliveries.map((delivery) =>
      delivery.id === deliveryId ? { ...delivery, status: STATUS_DONE } : delivery
    );
    const arrivedDelivery = updated.find((delivery) => delivery.id === deliveryId);
    const nextOrigin =
      arrivedDelivery?.latitude != null && arrivedDelivery.longitude != null
        ? {
            latitude: arrivedDelivery.latitude,
            longitude: arrivedDelivery.longitude,
          }
        : currentLocation;

    const doneItems = updated.filter((delivery) => delivery.status === STATUS_DONE);
    const openItems = updated.filter((delivery) => delivery.status !== STATUS_DONE);
    const optimizedOpen = optimizeRoute(openItems, nextOrigin);

    setDeliveries(markFirstAsActive([...doneItems, ...optimizedOpen]));
  }

  function deleteDelivery(deliveryId: string) {
    const updated = deliveries.filter((delivery) => delivery.id !== deliveryId);
    setDeliveries(markFirstAsActive(updated));
  }

  const activeDelivery = useMemo(
    () => deliveries.find((delivery) => delivery.status === STATUS_ACTIVE) ?? null,
    [deliveries]
  );

  const routeCoordinates = useMemo(
    () => buildRoutePolyline(deliveries, currentLocation),
    [currentLocation, deliveries]
  );

  const stats = useMemo(
    () => ({
      total: deliveries.length,
      pending: deliveries.filter((delivery) => delivery.status === 'pending').length,
      done: deliveries.filter((delivery) => delivery.status === STATUS_DONE).length,
      active: activeDelivery,
    }),
    [activeDelivery, deliveries]
  );

  return {
    activeDelivery,
    addDelivery,
    currentLocation,
    defaultFormValues: EMPTY_DELIVERY_FORM,
    deleteDelivery,
    deliveries,
    loadingAdd,
    loadingCep,
    lookupCep,
    markArrival,
    moveDelivery,
    recalculateRouteFromCurrentPosition,
    routeCoordinates,
    sanitizeCep,
    stats,
  };
}
