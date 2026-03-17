import { Coordinates } from './delivery';

export type VehicleType = 'bike' | 'moto' | 'carro' | 'van' | 'caminhao';

export type ProfileFormData = {
  name: string;
  email: string;
  phone: string;
  photoUrl: string;
  vehicleType: VehicleType;
  plateEnding: string;
  address: string;
  neighborhood: string;
  city: string;
  stateUf: string;
};

export type RodizioAlert = {
  isRestrictedToday: boolean;
  isRestrictedNow: boolean;
  restrictedWeekdayLabel: string | null;
  message: string;
  areaMessage: string;
};

export type ProfileState = ProfileFormData & {
  baseCoordinates: Coordinates | null;
};

export const VEHICLE_LABELS: Record<VehicleType, string> = {
  bike: 'Bike',
  moto: 'Moto',
  carro: 'Carro',
  van: 'Van',
  caminhao: 'Caminhao',
};

export const EMPTY_PROFILE: ProfileState = {
  name: '',
  email: '',
  phone: '',
  photoUrl: '',
  vehicleType: 'bike',
  plateEnding: '',
  address: '',
  neighborhood: '',
  city: '',
  stateUf: '',
  baseCoordinates: null,
};
