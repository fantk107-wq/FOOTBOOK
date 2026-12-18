import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';
import { API_URL } from '../services/api';
import { theme } from '../theme';
import { Header } from '../components/ui/Header';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Ionicons } from '@expo/vector-icons';
import { useToast } from '../contexts/ToastContext';

interface Reservation {
  id: number;
  terrain_name: string;
  client_name: string;
  client_phone: string;
  date: string;
  start_time: string;
  end_time: string;
  status: 'pending' | 'confirmed' | 'rejected' | 'cancelled' | 'completed';
}

export default function OwnerReservationsScreen() {
  const { user, token } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === 'web' && width >= 768;

  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token || user?.role !== 'owner') {
      router.replace('/');
      return;
    }
    loadReservations();
  }, [token, user]);

  const loadReservations = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/api/reservations/owner`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Erreur de chargement');
      setReservations(data);
      setError('');
    } catch (err: any) {
      setError(err.message || 'Erreur de chargement.');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: number, action: 'confirm' | 'reject') => {
    try {
      const response = await fetch(`${API_URL}/api/reservations/${id}/${action}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      showToast(data.message, 'success');
      loadReservations();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={[styles.contentWrapper, isDesktop && styles.contentWrapperDesktop]}>
        <Header title="Demandes reçues" showBackButton={false} />

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <FlatList
          data={reservations}
          keyExtractor={(item) => item.id.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 40 }}
          renderItem={({ item }) => (
            <Card style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.terrainName} numberOfLines={1}>
                  {item.terrain_name}
                </Text>
                <Badge status={item.status} />
              </View>

              <View style={styles.infoBlock}>
                <View style={styles.infoRow}>
                  <Ionicons name="person-outline" size={16} color={theme.colors.textMuted} />
                  <Text style={styles.infoText}>{item.client_name}</Text>
                </View>

                <View style={styles.infoRow}>
                  <Ionicons name="call-outline" size={16} color={theme.colors.textMuted} />
                  <Text style={styles.infoText}>{item.client_phone}</Text>
                </View>

                <View style={styles.infoRow}>
                  <Ionicons name="calendar-outline" size={16} color={theme.colors.textMuted} />
                  <Text style={styles.infoText}>{item.date}</Text>
                </View>

                <View style={styles.infoRow}>
                  <Ionicons name="time-outline" size={16} color={theme.colors.textMuted} />
                  <Text style={styles.infoText}>
                    {item.start_time} - {item.end_time}
                  </Text>
                </View>
              </View>

              {item.status === 'pending' && (
                <View style={styles.actions}>
                  <Button
                    title="Confirmer"
                    variant="secondary"
                    iconName="checkmark-circle-outline"
                    onPress={() => updateStatus(item.id, 'confirm')}
                    style={styles.actionBtn}
                  />
                  <Button
                    title="Refuser"
                    variant="danger"
                    iconName="close-circle-outline"
                    onPress={() => updateStatus(item.id, 'reject')}
                    style={styles.actionBtn}
                  />
                </View>
              )}
            </Card>
          )}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="calendar-clear-outline" size={48} color={theme.colors.textLight} />
              <Text style={styles.emptyText}>
                Aucune demande de réservation pour le moment.
              </Text>
            </View>
          }
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
  },
  contentWrapper: {
    flex: 1,
    width: '100%',
    paddingTop: 40,
    paddingHorizontal: theme.spacing.md,
  },
  contentWrapperDesktop: {
    maxWidth: 800,
    paddingTop: theme.spacing.lg,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
  errorText: {
    color: theme.colors.danger,
    marginBottom: theme.spacing.md,
  },
  card: {
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
    paddingBottom: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  terrainName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: theme.colors.text,
    flex: 1,
    marginRight: 8,
  },
  infoBlock: {
    gap: theme.spacing.xs,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  infoText: {
    fontSize: 14,
    color: theme.colors.textMuted,
    marginLeft: 8,
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.md,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 10,
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 60,
  },
  emptyText: {
    textAlign: 'center',
    color: theme.colors.textMuted,
    marginTop: theme.spacing.md,
    fontSize: 16,
  },
});