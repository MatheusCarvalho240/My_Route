export type DeliveryStatus = 'pending' | 'active' | 'done';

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
};

export type DeliveryFormData = {
  cep: string;
  number: string;
  street: string;
  neighborhood: string;
  city: string;
  stateUf: string;
};

export const STATUS_PENDING: DeliveryStatus = 'pending';
export const STATUS_ACTIVE: DeliveryStatus = 'active';
export const STATUS_DONE: DeliveryStatus = 'done';

export const EMPTY_DELIVERY_FORM: DeliveryFormData = {
  cep: '',
  number: '',
  street: '',
  neighborhood: '',
  city: '',
  stateUf: '',
};
