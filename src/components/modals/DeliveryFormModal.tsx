import React, { useEffect, useRef, useState } from 'react';
import { Keyboard, StyleSheet, TextInput } from 'react-native';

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
  title?: string;
  subtitle?: string;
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
  subtitle = 'Preencha os dados e deixe o CEP completar o restante',
  title = 'Nova entrega',
  visible,
}: Props) {
  const [form, setForm] = useState(initialValues);
  const lastLookedUpCep = useRef('');
  const numberInputRef = useRef<TextInput | null>(null);

  useEffect(() => {
    if (visible) {
      setForm(initialValues);
      lastLookedUpCep.current = '';
    }
  }, [initialValues, visible]);

  function updateField<K extends keyof DeliveryFormData>(
    field: K,
    value: DeliveryFormData[K]
  ) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleLookupCep(cepValue = form.cep) {
    const sanitizedCep = sanitizeCep(cepValue);

    if (sanitizedCep.length !== 8 || lastLookedUpCep.current === sanitizedCep) {
      return;
    }

    Keyboard.dismiss();
    lastLookedUpCep.current = sanitizedCep;

    const result = await onLookupCep(sanitizedCep);

    if (!result) {
      lastLookedUpCep.current = '';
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

    requestAnimationFrame(() => {
      numberInputRef.current?.focus();
    });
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
      title={title}
      subtitle={subtitle}
    >
      <TextInput
        placeholder="CEP"
        style={styles.input}
        keyboardType="numeric"
        value={form.cep}
        maxLength={8}
        returnKeyType="done"
        onChangeText={(value) => {
          const sanitizedCep = sanitizeCep(value);
          updateField('cep', sanitizedCep);

          if (sanitizedCep.length === 8) {
            void handleLookupCep(sanitizedCep);
          }
        }}
        onBlur={() => {
          if (form.cep.length === 8) {
            void handleLookupCep(form.cep);
          }
        }}
        onSubmitEditing={() => {
          void handleLookupCep(form.cep);
        }}
      />

      <TextInput
        placeholder="Numero da residencia"
        ref={numberInputRef}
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
