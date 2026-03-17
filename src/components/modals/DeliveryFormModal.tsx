import React, { useEffect, useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';

import { DeliveryFormData } from '../../models/delivery';
import { theme } from '../../styles/theme';
import { ActionButton } from '../common/ActionButton';
import { BottomSheetModal } from '../common/BottomSheetModal';

type LookupResult = Partial<DeliveryFormData> | null;

type Props = {
  visible: boolean;
  initialValues: DeliveryFormData;
  loadingCep: boolean;
  loadingAdd: boolean;
  sanitizeCep: (value: string) => string;
  onClose: () => void;
  onLookupCep: (cep: string) => Promise<LookupResult>;
  onSubmit: (values: DeliveryFormData) => Promise<boolean>;
};

export function DeliveryFormModal({
  initialValues,
  loadingAdd,
  loadingCep,
  onClose,
  onLookupCep,
  onSubmit,
  sanitizeCep,
  visible,
}: Props) {
  const [form, setForm] = useState(initialValues);

  useEffect(() => {
    if (visible) {
      setForm(initialValues);
    }
  }, [initialValues, visible]);

  function updateField<K extends keyof DeliveryFormData>(
    field: K,
    value: DeliveryFormData[K]
  ) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleLookupCep() {
    const result = await onLookupCep(form.cep);

    if (!result) {
      return;
    }

    setForm((current) => ({
      ...current,
      cep: result.cep ?? current.cep,
      street: result.street ?? current.street,
      neighborhood: result.neighborhood ?? current.neighborhood,
      city: result.city ?? current.city,
      stateUf: result.stateUf ?? current.stateUf,
    }));
  }

  async function handleSubmit() {
    const saved = await onSubmit(form);

    if (saved) {
      onClose();
      setForm(initialValues);
    }
  }

  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      title="Nova entrega"
      subtitle="Preencha os dados e deixe o CEP completar o restante"
    >
      <TextInput
        placeholder="CEP"
        style={styles.input}
        keyboardType="numeric"
        value={form.cep}
        onChangeText={(value) => updateField('cep', sanitizeCep(value))}
        onBlur={() => {
          if (form.cep.length === 8) {
            handleLookupCep();
          }
        }}
      />

      <TextInput
        placeholder="Numero da residencia"
        style={styles.input}
        keyboardType="numeric"
        value={form.number}
        onChangeText={(value) => updateField('number', value)}
      />

      <ActionButton
        label={loadingCep ? 'Buscando CEP...' : 'Buscar endereco pelo CEP'}
        onPress={handleLookupCep}
        variant="secondary"
        disabled={loadingCep}
      />

      <TextInput
        placeholder="Rua"
        style={styles.input}
        value={form.street}
        onChangeText={(value) => updateField('street', value)}
      />

      <TextInput
        placeholder="Bairro"
        style={styles.input}
        value={form.neighborhood}
        onChangeText={(value) => updateField('neighborhood', value)}
      />

      <TextInput
        placeholder="Cidade"
        style={styles.input}
        value={form.city}
        onChangeText={(value) => updateField('city', value)}
      />

      <TextInput
        placeholder="UF"
        style={styles.input}
        value={form.stateUf}
        maxLength={2}
        autoCapitalize="characters"
        onChangeText={(value) => updateField('stateUf', value.toUpperCase())}
      />

      <ActionButton
        label={loadingAdd ? 'Adicionando...' : 'Adicionar entrega'}
        onPress={handleSubmit}
        disabled={loadingAdd}
      />
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: theme.radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: theme.spacing.sm,
  },
});
