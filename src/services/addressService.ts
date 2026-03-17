import * as Location from 'expo-location';

import { Coordinates, DeliveryFormData } from '../models/delivery';

type ViaCepResponse = {
  erro?: boolean;
  logradouro?: string;
  bairro?: string;
  localidade?: string;
  uf?: string;
};

export function sanitizeCep(value: string) {
  return value.replace(/\D/g, '').slice(0, 8);
}

export async function fetchAddressByCep(cep: string) {
  const cleanCep = sanitizeCep(cep);

  if (cleanCep.length !== 8) {
    throw new Error('Digite um CEP com 8 numeros.');
  }

  const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
  const data: ViaCepResponse = await response.json();

  if (data.erro) {
    throw new Error('CEP nao encontrado.');
  }

  return {
    cep: cleanCep,
    street: data.logradouro ?? '',
    neighborhood: data.bairro ?? '',
    city: data.localidade ?? '',
    stateUf: data.uf ?? '',
  };
}

export async function geocodeAddress(address: string): Promise<Coordinates | null> {
  try {
    const results = await Location.geocodeAsync(address);

    if (!results.length) {
      return null;
    }

    return {
      latitude: results[0].latitude,
      longitude: results[0].longitude,
    };
  } catch (error) {
    console.error('Erro no geocode:', error);
    return null;
  }
}

export function buildFullAddress(form: DeliveryFormData) {
  return `${form.street}, ${form.number}, ${form.neighborhood}, ${form.city} - ${form.stateUf}, Brasil`;
}
