import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '../components/common/AppHeader';
import { SectionCard } from '../components/common/SectionCard';
import { HomeOverviewCard } from '../components/delivery/HomeOverviewCard';
import { useAppContext } from '../context/AppContext';
import { AppTab } from '../components/common/TabBar';
import { evaluateRodizioStatus } from '../utils/rodizio';
import { theme } from '../styles/theme';

type Props = {
  onNavigate: (tab: AppTab) => void;
};

export function HomeTabScreen({ onNavigate }: Props) {
  const { planner, profile } = useAppContext();
  const rodizio = evaluateRodizioStatus(
    profile.profile,
    planner.currentLocation ?? profile.profile.baseCoordinates
  );

  return (
    <>
      <AppHeader title="Inicio" subtitle="Resumo rapido do dia e alertas operacionais" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <HomeOverviewCard
          activeDelivery={planner.activeDelivery}
          total={planner.stats.total}
          pending={planner.stats.pending}
          done={planner.stats.done}
          onOpenAddModal={() => onNavigate('deliveries')}
          onStartRoute={() => onNavigate('deliveries')}
          canStartRoute={planner.deliveries.length > 0}
          isRouteStarted={planner.stats.done + planner.stats.pending > 0}
        />

        <SectionCard title="Rodizio" subtitle="Baseado no perfil e na posicao atual/base">
          <View
            style={[styles.alertBox, rodizio.isRestrictedNow ? styles.alertDanger : styles.alertInfo]}
          >
            <Text style={styles.alertTitle}>
              {rodizio.isRestrictedNow ? 'Restricao ativa agora' : 'Status do rodizio'}
            </Text>
            <Text style={styles.alertText}>{rodizio.message}</Text>
            <Text style={styles.alertSubtext}>{rodizio.areaMessage}</Text>
          </View>
        </SectionCard>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: theme.spacing.md,
    paddingBottom: 40,
  },
  alertBox: {
    borderRadius: theme.radius.sm,
    padding: theme.spacing.sm,
  },
  alertDanger: {
    backgroundColor: '#FDECEA',
  },
  alertInfo: {
    backgroundColor: '#E8F1FB',
  },
  alertTitle: {
    color: theme.colors.text,
    fontWeight: '800',
    marginBottom: 4,
  },
  alertText: {
    color: theme.colors.text,
    lineHeight: 18,
  },
  alertSubtext: {
    color: theme.colors.textMuted,
    marginTop: 6,
  },
});
