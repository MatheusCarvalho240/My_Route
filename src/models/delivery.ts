export type DeliveryStatus = 'pending' | 'active' | 'done' | 'canceled';

export type CancellationReason =
  | 'cliente_ausente'
  | 'cliente_mudou'
  | 'recusou_entrega'
  | 'endereco_invalido'
  | 'outro';

export type Coordinates = {
  latitude: number;
  longitude: number;
};

export type Delivery = {
  id: string;
  cep: string;
  number: string;
  street: string;
  neighborhood: string;
  city: string;
  state: string;
  fullAddress: string;
  latitude: number | null;
  longitude: number | null;
  status: DeliveryStatus;
  canceledReason?: CancellationReason | null;
  completedAt?: string | null;
  canceledAt?: string | null;
  traveledDistanceKm?: number | null;
};

export type DeliveryFormData = {
  cep: string;
  number: string;
  street: string;
  neighborhood: string;
  city: string;
  stateUf: string;
};

export type RouteMetrics = {
  totalStops: number;
  remainingStops: number;
  completedStops: number;
  estimatedDistanceKm: number;
  estimatedDurationMinutes: number;
};

export type NavigationStep = {
  instruction: string;
  distanceMeters: number;
  staticDurationSeconds: number;
};

export type TrafficCondition = 'normal' | 'slow' | 'jam' | 'unknown';

export type RouteNavigation = {
  source: 'google' | 'local';
  coordinates: Coordinates[];
  distanceKm: number;
  durationMinutes: number;
  staticDurationMinutes: number;
  trafficCondition: TrafficCondition;
  trafficSummary: string;
  warnings: string[];
  steps: NavigationStep[];
};

export type DeliveryAnalytics = {
  completedCount: number;
  canceledCount: number;
  canceledByReason: Array<{
    reason: CancellationReason;
    count: number;
    label: string;
  }>;
  currentRouteKm: number;
  dailyKm: number;
  weeklyKm: number;
  monthlyKm: number;
};

export const STATUS_PENDING: DeliveryStatus = 'pending';
export const STATUS_ACTIVE: DeliveryStatus = 'active';
export const STATUS_DONE: DeliveryStatus = 'done';
export const STATUS_CANCELED: DeliveryStatus = 'canceled';

export const CANCELLATION_REASON_LABELS: Record<CancellationReason, string> = {
  cliente_ausente: 'Cliente ausente',
  cliente_mudou: 'Cliente mudou',
  recusou_entrega: 'Recusou entrega',
  endereco_invalido: 'Endereco invalido',
  outro: 'Outro motivo',
};

export const EMPTY_DELIVERY_FORM: DeliveryFormData = {
  cep: '',
  number: '',
  street: '',
  neighborhood: '',
  city: '',
  stateUf: '',
};

export function toDeliveryFormData(delivery: Delivery): DeliveryFormData {
  return {
    cep: delivery.cep,
    number: delivery.number,
    street: delivery.street,
    neighborhood: delivery.neighborhood,
    city: delivery.city,
    stateUf: delivery.state,
  };
}
