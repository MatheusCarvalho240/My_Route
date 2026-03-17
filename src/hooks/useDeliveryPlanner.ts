import { useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';

import {
  CancellationReason,
  Coordinates,
  Delivery,
  DeliveryFormData,
  EMPTY_DELIVERY_FORM,
  STATUS_ACTIVE,
  STATUS_CANCELED,
  STATUS_DONE,
  toDeliveryFormData,
} from '../models/delivery';
import {
  buildFullAddress,
  fetchAddressByCep,
  geocodeAddress,
  sanitizeCep,
} from '../services/addressService';
import { requestCurrentLocation } from '../services/locationService';
import {
  fetchGoogleRoute,
  hasGoogleRoutesApiKey,
} from '../services/routesService';
import {
  buildRoutePolyline,
  buildLocalRouteNavigation,
  calculateRouteMetrics,
  calculateDeliveryAnalytics,
  haversineDistance,
  markFirstAsActive,
  optimizeRoute,
} from '../utils/deliveryRoute';

export function useDeliveryPlanner(baseOrigin: Coordinates | null = null) {
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [currentLocation, setCurrentLocation] = useState<Coordinates | null>(null);
  const [loadingCep, setLoadingCep] = useState(false);
  const [loadingAdd, setLoadingAdd] = useState(false);
  const [isLoadingNavigation, setIsLoadingNavigation] = useState(false);
  const [navigationError, setNavigationError] = useState<string | null>(null);
  const [navigationOverride, setNavigationOverride] = useState<Coordinates[] | null>(null);
  const [liveNavigation, setLiveNavigation] = useState(
    buildLocalRouteNavigation([], null)
  );
  const effectiveOrigin = currentLocation ?? baseOrigin;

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
    return saveDelivery(form);
  }

  async function updateDelivery(deliveryId: string, form: DeliveryFormData) {
    return saveDelivery(form, deliveryId);
  }

  async function saveDelivery(form: DeliveryFormData, deliveryId?: string) {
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

      if (deliveryId) {
        const updated = deliveries.map((delivery) =>
          delivery.id === deliveryId
            ? {
                ...delivery,
                cep: sanitizeCep(form.cep),
                number: form.number,
                street: form.street,
                neighborhood: form.neighborhood,
                city: form.city,
                state: form.stateUf,
                fullAddress,
                latitude: coordinates?.latitude ?? null,
                longitude: coordinates?.longitude ?? null,
              }
            : delivery
        );

        setDeliveries(markFirstAsActive(updated));
      } else {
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

        const optimized = optimizeRoute([...deliveries, newDelivery], effectiveOrigin);
        setDeliveries(markFirstAsActive(optimized));
      }

      return true;
    } catch (error) {
      console.error(error);
      Alert.alert(
        'Erro',
        deliveryId
          ? 'Nao foi possivel atualizar a entrega.'
          : 'Nao foi possivel adicionar a entrega.'
      );
      return false;
    } finally {
      setLoadingAdd(false);
    }
  }

  function recalculateRouteFromCurrentPosition() {
    const openItems = deliveries.filter(
      (delivery) =>
        delivery.status !== STATUS_DONE && delivery.status !== STATUS_CANCELED
    );
    const closedItems = deliveries.filter(
      (delivery) =>
        delivery.status === STATUS_DONE || delivery.status === STATUS_CANCELED
    );
    const optimizedOpen = optimizeRoute(openItems, effectiveOrigin);

    setDeliveries(markFirstAsActive([...closedItems, ...optimizedOpen]));
  }

  function moveDelivery(deliveryId: string, direction: 'up' | 'down') {
    const closedItems = deliveries.filter(
      (delivery) =>
        delivery.status === STATUS_DONE || delivery.status === STATUS_CANCELED
    );
    const openItems = deliveries.filter(
      (delivery) =>
        delivery.status !== STATUS_DONE && delivery.status !== STATUS_CANCELED
    );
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

    setDeliveries(markFirstAsActive([...closedItems, ...reordered]));
  }

  function markArrival(deliveryId: string) {
    const currentActive = deliveries.find((delivery) => delivery.id === deliveryId);
    const traveledDistanceKm = calculateTravelDistance(currentActive);
    const updated = deliveries.map((delivery) =>
      delivery.id === deliveryId
        ? {
            ...delivery,
            status: STATUS_DONE,
            completedAt: new Date().toISOString(),
            traveledDistanceKm,
          }
        : delivery
    );
    const arrivedDelivery = updated.find((delivery) => delivery.id === deliveryId);
    const nextOrigin =
      arrivedDelivery?.latitude != null && arrivedDelivery.longitude != null
        ? {
            latitude: arrivedDelivery.latitude,
            longitude: arrivedDelivery.longitude,
          }
        : effectiveOrigin;

    const closedItems = updated.filter(
      (delivery) =>
        delivery.status === STATUS_DONE || delivery.status === STATUS_CANCELED
    );
    const openItems = updated.filter(
      (delivery) =>
        delivery.status !== STATUS_DONE && delivery.status !== STATUS_CANCELED
    );
    const optimizedOpen = optimizeRoute(openItems, nextOrigin);

    setDeliveries(markFirstAsActive([...closedItems, ...optimizedOpen]));
  }

  function cancelDelivery(deliveryId: string, reason: CancellationReason) {
    const targetDelivery = deliveries.find((delivery) => delivery.id === deliveryId);
    const traveledDistanceKm = calculateTravelDistance(targetDelivery);
    const updated = deliveries.map((delivery) =>
      delivery.id === deliveryId
        ? {
            ...delivery,
            status: STATUS_CANCELED,
            canceledReason: reason,
            canceledAt: new Date().toISOString(),
            traveledDistanceKm,
          }
        : delivery
    );
    const nextOrigin =
      targetDelivery?.latitude != null && targetDelivery.longitude != null
        ? {
            latitude: targetDelivery.latitude,
            longitude: targetDelivery.longitude,
          }
        : effectiveOrigin;
    const closedItems = updated.filter(
      (delivery) =>
        delivery.status === STATUS_DONE || delivery.status === STATUS_CANCELED
    );
    const openItems = updated.filter(
      (delivery) =>
        delivery.status !== STATUS_DONE && delivery.status !== STATUS_CANCELED
    );

    setDeliveries(markFirstAsActive([...closedItems, ...optimizeRoute(openItems, nextOrigin)]));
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
    () => navigationOverride ?? buildRoutePolyline(deliveries, effectiveOrigin),
    [deliveries, effectiveOrigin, navigationOverride]
  );

  const routeMetrics = useMemo(
    () => calculateRouteMetrics(deliveries, effectiveOrigin),
    [deliveries, effectiveOrigin]
  );

  useEffect(() => {
    const fallbackNavigation = buildLocalRouteNavigation(deliveries, effectiveOrigin);
    const openStops = deliveries
      .filter(
        (delivery) =>
          delivery.status !== STATUS_DONE &&
          delivery.latitude !== null &&
          delivery.longitude !== null
      )
      .map((delivery) => ({
        latitude: delivery.latitude!,
        longitude: delivery.longitude!,
      }));

    setLiveNavigation(fallbackNavigation);
    setNavigationOverride(null);

    if (!effectiveOrigin || openStops.length === 0 || !hasGoogleRoutesApiKey()) {
      setIsLoadingNavigation(false);
      setNavigationError(null);
      return;
    }

    const origin = effectiveOrigin;
    let cancelled = false;

    async function loadNavigation() {
      try {
        setIsLoadingNavigation(true);
        setNavigationError(null);
        const googleNavigation = await fetchGoogleRoute(origin, openStops);

        if (!googleNavigation || cancelled) {
          return;
        }

        setLiveNavigation(googleNavigation);
        setNavigationOverride(googleNavigation.coordinates);
      } catch (error) {
        if (!cancelled) {
          console.error('Erro ao buscar rota externa:', error);
          setNavigationError(
            'Nao foi possivel carregar navegacao em tempo real. Usando estimativa local.'
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoadingNavigation(false);
        }
      }
    }

    loadNavigation();

    return () => {
      cancelled = true;
    };
  }, [deliveries, effectiveOrigin]);

  const stats = useMemo(
    () => ({
      total: deliveries.length,
      pending: deliveries.filter((delivery) => delivery.status === 'pending').length,
      done: deliveries.filter((delivery) => delivery.status === STATUS_DONE).length,
      canceled: deliveries.filter((delivery) => delivery.status === STATUS_CANCELED).length,
      active: activeDelivery,
    }),
    [activeDelivery, deliveries]
  );

  const analytics = useMemo(
    () => calculateDeliveryAnalytics(deliveries, liveNavigation.distanceKm),
    [deliveries, liveNavigation.distanceKm]
  );

  function calculateTravelDistance(targetDelivery?: Delivery | null) {
    if (
      !targetDelivery ||
      !effectiveOrigin ||
      targetDelivery.latitude == null ||
      targetDelivery.longitude == null
    ) {
      return null;
    }

    return Number(
      haversineDistance(effectiveOrigin, {
        latitude: targetDelivery.latitude,
        longitude: targetDelivery.longitude,
      }).toFixed(1)
    );
  }

  return {
    activeDelivery,
    addDelivery,
    analytics,
    cancelDelivery,
    currentLocation,
    defaultFormValues: EMPTY_DELIVERY_FORM,
    deleteDelivery,
    deliveries,
    getDeliveryFormValues: (delivery: Delivery) => toDeliveryFormData(delivery),
    hasLiveNavigation: hasGoogleRoutesApiKey(),
    isLoadingNavigation,
    loadingAdd,
    loadingCep,
    lookupCep,
    markArrival,
    moveDelivery,
    navigationError,
    recalculateRouteFromCurrentPosition,
    routeCoordinates,
    routeMetrics,
    sanitizeCep,
    stats,
    updateDelivery,
    liveNavigation,
  };
}
