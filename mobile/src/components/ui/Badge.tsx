import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../../theme';

type Status =
  | 'pending'
  | 'confirmed'
  | 'rejected'
  | 'cancelled'
  | 'completed'
  | 'approved'
  | 'disabled';

interface BadgeProps {
  status: Status;
}

export function Badge({ status }: BadgeProps) {
  const getBadgeStyle = () => {
    switch (status) {
      case 'pending': return { bg: '#FEF3C7', text: '#D97706' };
      case 'confirmed':
      case 'approved': return { bg: '#DCFCE7', text: '#16A34A' };
      case 'rejected':
      case 'disabled': return { bg: '#FEE2E2', text: '#DC2626' };
      case 'cancelled': return { bg: '#F1F5F9', text: '#64748B' };
      case 'completed': return { bg: '#DBEAFE', text: '#2563EB' };
      default: return { bg: '#F1F5F9', text: '#64748B' };
    }
  };

  const getLabel = () => {
    switch (status) {
      case 'pending': return 'En attente';
      case 'confirmed': return 'Confirmée';
      case 'approved': return 'Approuvé';
      case 'rejected': return 'Refusée';
      case 'disabled': return 'Désactivé';
      case 'cancelled': return 'Annulée';
      case 'completed': return 'Terminée';
      default: return status;
    }
  };

  const colors = getBadgeStyle();

  return (
    <View style={[styles.badge, { backgroundColor: colors.bg }]}>
      <Text style={[styles.text, { color: colors.text }]}>{getLabel()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: theme.radius.full,
    alignSelf: 'flex-start',
  },
  text: {
    fontFamily: theme.fonts.semibold,
    fontSize: 12,
    fontWeight: 'bold',
  },
});