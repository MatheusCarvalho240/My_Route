import {
  CANCELLATION_REASON_LABELS,
  CancellationReason,
  Coordinates,
  Delivery,
  DeliveryAnalytics,
  NavigationStep,
  RouteNavigation,
  RouteMetrics,
  STATUS_ACTIVE,
  STATUS_CANCELED,
  STATUS_DONE,
  STATUS_PENDING,
} from '../models/delivery';

export function haversineDistance(a: Coordinates, b: Coordinates) {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const radius = 6371;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);

  const x =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);

  return 2 * radius * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

export function markFirstAsActive(list: Delivery[]) {
  let activeAssigned = false;

  return list.map((item) => {
    if (item.status === STATUS_DONE || item.status === STATUS_CANCELED) {
      return item;
    }

    if (!activeAssigned) {
      activeAssigned = true;
      return { ...item, status: STATUS_ACTIVE };
    }

    return { ...item, status: STATUS_PENDING };
  });
}

export function optimizeRoute(list: Delivery[], origin: Coordinates | null) {
  const closedItems = list.filter(
    (delivery) =>
      delivery.status === STATUS_DONE || delivery.status === STATUS_CANCELED
  );
  const openItems = list.filter(
    (delivery) =>
      delivery.status !== STATUS_DONE &&
      delivery.status !== STATUS_CANCELED &&
      delivery.latitude !== null &&
      delivery.longitude !== null
  );
  const withoutCoordinates = list.filter(
    (delivery) =>
      delivery.status !== STATUS_DONE &&
      delivery.status !== STATUS_CANCELED &&
      (delivery.latitude === null || delivery.longitude === null)
  );

  if (!origin || openItems.length <= 1) {
    return [...closedItems, ...openItems, ...withoutCoordinates];
  }

  const remaining = [...openItems];
  const ordered: Delivery[] = [];
  let currentPoint = { ...origin };

  while (remaining.length > 0) {
    let bestIndex = 0;
    let bestDistance = Number.MAX_SAFE_INTEGER;

    for (let index = 0; index < remaining.length; index += 1) {
      const item = remaining[index];
      const distance = haversineDistance(currentPoint, {
        latitude: item.latitude!,
        longitude: item.longitude!,
      });

      if (distance < bestDistance) {
        bestDistance = distance;
        bestIndex = index;
      }
    }

    const next = remaining.splice(bestIndex, 1)[0];
    ordered.push(next);
    currentPoint = {
      latitude: next.latitude!,
      longitude: next.longitude!,
    };
  }

  return [...closedItems, ...ordered, ...withoutCoordinates];
}

export function buildRoutePolyline(
  deliveries: Delivery[],
  currentLocation: Coordinates | null
) {
  const routePoints: Coordinates[] = [];

  if (currentLocation) {
    routePoints.push(currentLocation);
  }

  deliveries
    .filter(
      (delivery) =>
        delivery.status !== STATUS_DONE &&
        delivery.status !== STATUS_CANCELED &&
        delivery.latitude !== null &&
        delivery.longitude !== null
    )
    .forEach((delivery) => {
      routePoints.push({
        latitude: delivery.latitude!,
        longitude: delivery.longitude!,
      });
    });

  return routePoints;
}

export function calculateRouteMetrics(
  deliveries: Delivery[],
  currentLocation: Coordinates | null
): RouteMetrics {
  const remainingDeliveries = deliveries.filter(
    (delivery) =>
      delivery.status !== STATUS_DONE && delivery.status !== STATUS_CANCELED
  );
  const completedStops = deliveries.length - remainingDeliveries.length;
  const routePoints = buildRoutePolyline(deliveries, currentLocation);

  let estimatedDistanceKm = 0;

  for (let index = 0; index < routePoints.length - 1; index += 1) {
    estimatedDistanceKm += haversineDistance(routePoints[index], routePoints[index + 1]);
  }

  const averageCitySpeedKmH = 28;
  const estimatedDurationMinutes =
    estimatedDistanceKm > 0 ? Math.round((estimatedDistanceKm / averageCitySpeedKmH) * 60) : 0;

  return {
    totalStops: deliveries.length,
    remainingStops: remainingDeliveries.length,
    completedStops,
    estimatedDistanceKm: Number(estimatedDistanceKm.toFixed(1)),
    estimatedDurationMinutes,
  };
}

export function buildLocalRouteNavigation(
  deliveries: Delivery[],
  currentLocation: Coordinates | null
): RouteNavigation {
  const metrics = calculateRouteMetrics(deliveries, currentLocation);
  const coordinates = buildRoutePolyline(deliveries, currentLocation);
  const openDeliveries = deliveries.filter((delivery) => delivery.status !== STATUS_DONE);
  const openSteps = openDeliveries.filter(
    (delivery) => delivery.status !== STATUS_CANCELED
  );
  const steps: NavigationStep[] = openSteps.slice(0, 8).map((delivery, index) => ({
    instruction:
      index === 0
        ? `Siga para ${delivery.street}, ${delivery.number}`
        : `Depois, continue para ${delivery.street}, ${delivery.number}`,
    distanceMeters: 0,
    staticDurationSeconds: 0,
  }));

  return {
    source: 'local',
    coordinates,
    distanceKm: metrics.estimatedDistanceKm,
    durationMinutes: metrics.estimatedDurationMinutes,
    staticDurationMinutes: metrics.estimatedDurationMinutes,
    trafficCondition: 'unknown',
    trafficSummary: 'Estimativa local sem dados de transito em tempo real.',
    warnings: [],
    steps,
  };
}

export function calculateDeliveryAnalytics(
  deliveries: Delivery[],
  currentRouteKm: number,
  now = new Date()
): DeliveryAnalytics {
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekStart = new Date(todayStart);
  weekStart.setDate(todayStart.getDate() - todayStart.getDay());
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const completedDeliveries = deliveries.filter((delivery) => delivery.status === STATUS_DONE);
  const canceledDeliveries = deliveries.filter(
    (delivery) => delivery.status === STATUS_CANCELED
  );

  const dailyKm = sumKmByDate(deliveries, todayStart);
  const weeklyKm = sumKmByDate(deliveries, weekStart);
  const monthlyKm = sumKmByDate(deliveries, monthStart);

  const reasonCounts = canceledDeliveries.reduce<Record<CancellationReason, number>>(
    (accumulator, delivery) => {
      const reason = delivery.canceledReason ?? 'outro';
      accumulator[reason] = (accumulator[reason] ?? 0) + 1;
      return accumulator;
    },
    {
      cliente_ausente: 0,
      cliente_mudou: 0,
      recusou_entrega: 0,
      endereco_invalido: 0,
      outro: 0,
    }
  );

  return {
    completedCount: completedDeliveries.length,
    canceledCount: canceledDeliveries.length,
    canceledByReason: Object.keys(reasonCounts).map((reason) => ({
      reason: reason as CancellationReason,
      count: reasonCounts[reason as CancellationReason],
      label: CANCELLATION_REASON_LABELS[reason as CancellationReason],
    })) as DeliveryAnalytics['canceledByReason'],
    currentRouteKm,
    dailyKm,
    weeklyKm,
    monthlyKm,
  };
}

function sumKmByDate(deliveries: Delivery[], threshold: Date) {
  return Number(
    deliveries
      .filter((delivery) => {
        const reference = delivery.completedAt ?? delivery.canceledAt;

        if (!reference || delivery.traveledDistanceKm == null) {
          return false;
        }

        return new Date(reference) >= threshold;
      })
      .reduce((total, delivery) => total + (delivery.traveledDistanceKm ?? 0), 0)
      .toFixed(1)
  );
}
