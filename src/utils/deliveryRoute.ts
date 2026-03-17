import {
  Coordinates,
  Delivery,
  STATUS_ACTIVE,
  STATUS_DONE,
  STATUS_PENDING,
} from '../models/delivery';

function haversineDistance(a: Coordinates, b: Coordinates) {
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
    if (item.status === STATUS_DONE) {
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
  const doneItems = list.filter((delivery) => delivery.status === STATUS_DONE);
  const openItems = list.filter(
    (delivery) =>
      delivery.status !== STATUS_DONE &&
      delivery.latitude !== null &&
      delivery.longitude !== null
  );
  const withoutCoordinates = list.filter(
    (delivery) =>
      delivery.status !== STATUS_DONE &&
      (delivery.latitude === null || delivery.longitude === null)
  );

  if (!origin || openItems.length <= 1) {
    return [...doneItems, ...openItems, ...withoutCoordinates];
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

  return [...doneItems, ...ordered, ...withoutCoordinates];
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
