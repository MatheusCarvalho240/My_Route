import { useState } from 'react';

import { geocodeAddress } from '../services/addressService';
import { EMPTY_PROFILE, ProfileFormData, ProfileState } from '../models/profile';

export function useProfileSettings() {
  const [profile, setProfile] = useState<ProfileState>(EMPTY_PROFILE);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  async function saveProfile(values: ProfileFormData) {
    setIsSavingProfile(true);

    try {
      const fullAddress = `${values.address}, ${values.neighborhood}, ${values.city} - ${values.stateUf}, Brasil`;
      const coordinates =
        values.address && values.city && values.stateUf
          ? await geocodeAddress(fullAddress)
          : null;

      setProfile({
        ...values,
        baseCoordinates: coordinates,
      });

      return true;
    } finally {
      setIsSavingProfile(false);
    }
  }

  return {
    profile,
    isSavingProfile,
    saveProfile,
  };
}
