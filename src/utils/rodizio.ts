import { Coordinates } from '../models/delivery';
import { ProfileState, RodizioAlert } from '../models/profile';

const RODIZIO_SCHEDULE: Record<number, string[]> = {
  1: ['1', '2'],
  2: ['3', '4'],
  3: ['5', '6'],
  4: ['7', '8'],
  5: ['9', '0'],
};

const WEEKDAY_LABELS: Record<number, string> = {
  1: 'segunda-feira',
  2: 'terca-feira',
  3: 'quarta-feira',
  4: 'quinta-feira',
  5: 'sexta-feira',
};

export function evaluateRodizioStatus(
  profile: ProfileState,
  currentLocation: Coordinates | null,
  now = new Date()
): RodizioAlert {
  if (profile.vehicleType === 'bike') {
    return {
      isRestrictedToday: false,
      isRestrictedNow: false,
      restrictedWeekdayLabel: null,
      message: 'Bike sem rodizio municipal por final de placa.',
      areaMessage: 'Nao se aplica para bike.',
    };
  }

  if (!profile.plateEnding) {
    return {
      isRestrictedToday: false,
      isRestrictedNow: false,
      restrictedWeekdayLabel: null,
      message: 'Informe o final da placa para verificar o rodizio.',
      areaMessage: 'Sem placa suficiente para avaliar restricao.',
    };
  }

  const weekday = now.getDay();
  const normalizedWeekday = weekday === 0 ? 7 : weekday;
  const restrictedDigits = RODIZIO_SCHEDULE[normalizedWeekday] ?? [];
  const restrictedWeekdayLabel = Object.entries(RODIZIO_SCHEDULE).find(([, digits]) =>
    digits.includes(profile.plateEnding)
  )?.[0];
  const isRestrictedToday = restrictedDigits.includes(profile.plateEnding);
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const isRestrictedTime =
    (currentMinutes >= 7 * 60 && currentMinutes <= 10 * 60) ||
    (currentMinutes >= 17 * 60 && currentMinutes <= 20 * 60);
  const isInsideExpandedCenter = isWithinExpandedCenter(
    currentLocation ?? profile.baseCoordinates
  );
  const isRestrictedNow = isRestrictedToday && isRestrictedTime && isInsideExpandedCenter;
  const restrictionDayLabel = restrictedWeekdayLabel
    ? WEEKDAY_LABELS[Number(restrictedWeekdayLabel)]
    : null;

  return {
    isRestrictedToday,
    isRestrictedNow,
    restrictedWeekdayLabel: restrictionDayLabel,
    message: isRestrictedNow
      ? `Alerta: rodizio ativo agora para final ${profile.plateEnding}.`
      : restrictionDayLabel
      ? `Final ${profile.plateEnding} restrito na ${restrictionDayLabel}, das 07h as 10h e das 17h as 20h.`
      : 'Final de placa fora da tabela padrao de rodizio.',
    areaMessage: isInsideExpandedCenter
      ? 'Posicao atual/base dentro de area monitorada do Centro Expandido.'
      : 'Posicao atual/base fora da area monitorada do Centro Expandido.',
  };
}

function isWithinExpandedCenter(point: Coordinates | null) {
  if (!point) {
    return false;
  }

  return (
    point.latitude >= -23.6205 &&
    point.latitude <= -23.5205 &&
    point.longitude >= -46.735 &&
    point.longitude <= -46.6005
  );
}
