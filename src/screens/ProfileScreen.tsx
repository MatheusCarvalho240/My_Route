import React, { useMemo, useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { AppHeader } from '../components/common/AppHeader';
import { ActionButton } from '../components/common/ActionButton';
import { SectionCard } from '../components/common/SectionCard';
import { useAppContext } from '../context/AppContext';
import { ProfileFormData, VEHICLE_LABELS, VehicleType } from '../models/profile';
import { theme } from '../styles/theme';
import { evaluateRodizioStatus } from '../utils/rodizio';

export function ProfileScreen() {
  const { planner, profile } = useAppContext();
  const [form, setForm] = useState<ProfileFormData>(profile.profile);
  const rodizio = useMemo(
    () =>
      evaluateRodizioStatus(
        { ...profile.profile, ...form, baseCoordinates: profile.profile.baseCoordinates },
        planner.currentLocation ?? profile.profile.baseCoordinates
      ),
    [form, planner.currentLocation, profile.profile]
  );

  function updateField<K extends keyof ProfileFormData>(field: K, value: ProfileFormData[K]) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  return (
    <>
      <AppHeader title="Perfil" subtitle="Dados do entregador, veiculo e base operacional" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <SectionCard title="Identificacao" subtitle="Campos basicos do perfil">
          <View style={styles.avatarRow}>
            {form.photoUrl ? (
              <Image source={{ uri: form.photoUrl }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarFallback}>
                <Text style={styles.avatarInitial}>
                  {(form.name || 'E').slice(0, 1).toUpperCase()}
                </Text>
              </View>
            )}
            <View style={styles.avatarForm}>
              <Field
                placeholder="URL da foto de perfil"
                value={form.photoUrl}
                onChangeText={(value) => updateField('photoUrl', value)}
              />
            </View>
          </View>

          <Field
            placeholder="Nome"
            value={form.name}
            onChangeText={(value) => updateField('name', value)}
          />
          <Field
            placeholder="Email"
            value={form.email}
            keyboardType="email-address"
            onChangeText={(value) => updateField('email', value)}
          />
          <Field
            placeholder="Telefone"
            value={form.phone}
            keyboardType="phone-pad"
            onChangeText={(value) => updateField('phone', value)}
          />
        </SectionCard>

        <SectionCard title="Veiculo" subtitle="Tipo e final da placa para o alerta de rodizio">
          <View style={styles.vehicleRow}>
            {(Object.keys(VEHICLE_LABELS) as VehicleType[]).map((vehicleType) => (
              <TouchableOpacity
                key={vehicleType}
                style={[
                  styles.vehicleChip,
                  form.vehicleType === vehicleType && styles.vehicleChipActive,
                ]}
                onPress={() => updateField('vehicleType', vehicleType)}
              >
                <Text
                  style={[
                    styles.vehicleChipText,
                    form.vehicleType === vehicleType && styles.vehicleChipTextActive,
                  ]}
                >
                  {VEHICLE_LABELS[vehicleType]}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {form.vehicleType !== 'bike' ? (
            <Field
              placeholder="Final da placa"
              value={form.plateEnding}
              maxLength={1}
              onChangeText={(value) => updateField('plateEnding', value.replace(/\D/g, ''))}
            />
          ) : null}

          <View
            style={[
              styles.rodizioAlert,
              rodizio.isRestrictedNow ? styles.rodizioAlertDanger : styles.rodizioAlertInfo,
            ]}
          >
            <Text style={styles.rodizioTitle}>Rodizio</Text>
            <Text style={styles.rodizioText}>{rodizio.message}</Text>
            <Text style={styles.rodizioSubtext}>{rodizio.areaMessage}</Text>
          </View>
        </SectionCard>

        <SectionCard title="Base operacional" subtitle="Endereco usado como origem alternativa">
          <Field
            placeholder="Endereco"
            value={form.address}
            onChangeText={(value) => updateField('address', value)}
          />
          <Field
            placeholder="Bairro"
            value={form.neighborhood}
            onChangeText={(value) => updateField('neighborhood', value)}
          />
          <Field
            placeholder="Cidade"
            value={form.city}
            onChangeText={(value) => updateField('city', value)}
          />
          <Field
            placeholder="UF"
            value={form.stateUf}
            maxLength={2}
            onChangeText={(value) => updateField('stateUf', value.toUpperCase())}
          />

          <ActionButton
            label={profile.isSavingProfile ? 'Salvando...' : 'Salvar perfil'}
            onPress={() => {
              void profile.saveProfile(form);
            }}
            disabled={profile.isSavingProfile}
          />
        </SectionCard>
      </ScrollView>
    </>
  );
}

function Field(props: React.ComponentProps<typeof TextInput>) {
  return <TextInput placeholderTextColor="#7A869A" style={styles.input} {...props} />;
}

const styles = StyleSheet.create({
  content: {
    padding: theme.spacing.md,
    paddingBottom: 40,
  },
  avatarRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    alignItems: 'center',
  },
  avatarForm: {
    flex: 1,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#E8EDF5',
  },
  avatarFallback: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.text,
  },
  avatarInitial: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '800',
  },
  input: {
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: theme.radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: theme.spacing.sm,
  },
  vehicleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.xs,
    marginBottom: theme.spacing.sm,
  },
  vehicleChip: {
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  vehicleChipActive: {
    backgroundColor: theme.colors.text,
  },
  vehicleChipText: {
    color: theme.colors.text,
    fontWeight: '700',
  },
  vehicleChipTextActive: {
    color: '#FFFFFF',
  },
  rodizioAlert: {
    borderRadius: theme.radius.sm,
    padding: theme.spacing.sm,
  },
  rodizioAlertDanger: {
    backgroundColor: '#FDECEA',
  },
  rodizioAlertInfo: {
    backgroundColor: '#E8F1FB',
  },
  rodizioTitle: {
    color: theme.colors.text,
    fontWeight: '800',
    marginBottom: 4,
  },
  rodizioText: {
    color: theme.colors.text,
    lineHeight: 18,
  },
  rodizioSubtext: {
    color: theme.colors.textMuted,
    marginTop: 6,
  },
});
