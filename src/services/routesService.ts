import { Coordinates, NavigationStep, RouteNavigation, TrafficCondition } from '../models/delivery';
import { decodePolyline } from '../utils/polyline';

const GOOGLE_ROUTES_API_URL = 'https://routes.googleapis.com/directions/v2:computeRoutes';
const GOOGLE_MAPS_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;

type ComputeRoutesResponse = {
  routes?: Array<{
    distanceMeters?: number;
    duration?: string;
    staticDuration?: string;
    polyline?: {
      encodedPolyline?: string;
    };
    warnings?: string[];
    travelAdvisory?: {
      speedReadingIntervals?: Array<{
        speed?: 'NORMAL' | 'SLOW' | 'TRAFFIC_JAM';
      }>;
    };
    legs?: Array<{
      steps?: Array<{
        navigationInstruction?: {
          instructions?: string;
        };
        staticDuration?: string;
        distanceMeters?: number;
      }>;
    }>;
  }>;
};

export function hasGoogleRoutesApiKey() {
  return Boolean(GOOGLE_MAPS_API_KEY);
}

export async function fetchGoogleRoute(
  origin: Coordinates,
  stops: Coordinates[]
): Promise<RouteNavigation | null> {
  if (!GOOGLE_MAPS_API_KEY || stops.length === 0) {
    return null;
  }

  const destination = stops[stops.length - 1];
  const intermediates = stops.slice(0, -1);

  const response = await fetch(GOOGLE_ROUTES_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': GOOGLE_MAPS_API_KEY,
      'X-Goog-FieldMask':
        'routes.distanceMeters,routes.duration,routes.staticDuration,routes.polyline.encodedPolyline,routes.warnings,routes.travelAdvisory.speedReadingIntervals,routes.legs.steps.navigationInstruction.instructions,routes.legs.steps.distanceMeters,routes.legs.steps.staticDuration',
    },
    body: JSON.stringify({
      origin: { location: { latLng: origin } },
      destination: { location: { latLng: destination } },
      intermediates: intermediates.map((stop) => ({
        location: { latLng: stop },
      })),
      travelMode: 'DRIVE',
      routingPreference: 'TRAFFIC_AWARE',
      polylineQuality: 'HIGH_QUALITY',
      polylineEncoding: 'ENCODED_POLYLINE',
      languageCode: 'pt-BR',
      units: 'METRIC',
    }),
  });

  if (!response.ok) {
    throw new Error(`Routes API ${response.status}`);
  }

  const data: ComputeRoutesResponse = await response.json();
  const route = data.routes?.[0];

  if (!route?.polyline?.encodedPolyline) {
    return null;
  }

  const coordinates = decodePolyline(route.polyline.encodedPolyline);
  const distanceKm = Number(((route.distanceMeters ?? 0) / 1000).toFixed(1));
  const durationMinutes = parseDurationToMinutes(route.duration);
  const staticDurationMinutes = parseDurationToMinutes(route.staticDuration);
  const steps = (route.legs ?? [])
    .flatMap((leg) => leg.steps ?? [])
    .map<NavigationStep>((step) => ({
      instruction: step.navigationInstruction?.instructions ?? 'Siga em frente',
      distanceMeters: step.distanceMeters ?? 0,
      staticDurationSeconds: parseDurationToSeconds(step.staticDuration),
    }))
    .filter((step) => step.instruction.trim().length > 0)
    .slice(0, 8);

  const trafficCondition = getTrafficCondition(route.travelAdvisory?.speedReadingIntervals);

  return {
    source: 'google',
    coordinates,
    distanceKm,
    durationMinutes,
    staticDurationMinutes,
    trafficCondition,
    trafficSummary: getTrafficSummary(trafficCondition),
    warnings: route.warnings ?? [],
    steps,
  };
}

function parseDurationToSeconds(value?: string) {
  if (!value) {
    return 0;
  }

  return Math.round(Number(value.replace('s', '')));
}

function parseDurationToMinutes(value?: string) {
  return Math.round(parseDurationToSeconds(value) / 60);
}

function getTrafficCondition(
  intervals?: Array<{
    speed?: 'NORMAL' | 'SLOW' | 'TRAFFIC_JAM';
  }>
): TrafficCondition {
  if (!intervals?.length) {
    return 'unknown';
  }

  if (intervals.some((interval) => interval.speed === 'TRAFFIC_JAM')) {
    return 'jam';
  }

  if (intervals.some((interval) => interval.speed === 'SLOW')) {
    return 'slow';
  }

  if (intervals.some((interval) => interval.speed === 'NORMAL')) {
    return 'normal';
  }

  return 'unknown';
}

function getTrafficSummary(condition: TrafficCondition) {
  if (condition === 'jam') {
    return 'Trechos com congestionamento forte no percurso.';
  }

  if (condition === 'slow') {
    return 'Transito lento em parte da rota.';
  }

  if (condition === 'normal') {
    return 'Fluxo normal na maior parte da rota.';
  }

  return 'Sem dados de transito em tempo real.';
}
