import React from 'react';
import { StyleSheet, View } from 'react-native';

import { theme } from '../../styles/theme';
import { ActionButton } from '../common/ActionButton';
import { SectionCard } from '../common/SectionCard';

type Props = {
  onRecalculateRoute: () => void;
  hasLocation: boolean;
};

export function RouteActionsCard({
  hasLocation,
  onRecalculateRoute,
}: Props) {
  return (
    <SectionCard
      title="Ajustes de rota"
      subtitle="Use esta acao quando mudar sua posicao ou quiser refazer a ordem"
    >
      <View style={styles.actions}>
        <ActionButton
          label="Recalcular rota"
          onPress={onRecalculateRoute}
          variant="secondary"
          disabled={!hasLocation}
        />
      </View>
    </SectionCard>
  );
}

const styles = StyleSheet.create({
  actions: {
    gap: theme.spacing.sm,
  },
});
