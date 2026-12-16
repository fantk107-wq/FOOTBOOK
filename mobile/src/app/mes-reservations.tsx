import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions, Platform, Alert } from 'react-native';
import { API_URL } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { useRouter } from 'expo-router';
import { theme } from '../theme';
import { Header } from '../components/ui/Header';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Ionicons } from '@expo/vector-icons';

interface Reservation {
  id: number;
  terrain_name: string;
  terrain_location: string;
  date: string;
  start_time: string;
  end_time: string;
  status: 'pending' | 'confirmed' | 'rejected' | 'cancelled' | 'completed';
}

export default function MesReservationsScreen() {
  const { token } = useAuth();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === 'web' && width >= 768;

  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) {
      router.replace('/login');
      return;
    }
    loadReservations();
  }, [token]);

  const loadReservations = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/api/reservations/my`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setReservations(data);
    } catch (err: any) {
      setError(err.message || 'Erreur de chargement.');
    } finally {
      setLoading(false);
    }
  };

  const annulerReservation = async (id: number) => {
    // Demander confirmation avant d'annuler
    if (Platform.OS === 'web') {
      const confirmed = window.confirm('Voulez-vous vraiment annuler cette réservation ?');
      if (!confirmed) return;
    } else {
      // Sur mobile, on utilise Alert.alert
      // (Mais Alert.alert ne supporte pas les boutons sur le web, d'où la condition)
      Alert.alert(
        'Annulation',
        'Voulez-vous vraiment annuler cette réservation ?',
        [
          { text: 'Non', style: 'cancel' },
          { text: 'Oui', style: 'destructive', onPress: () => performCancel(id) },
        ]
      );
      return;
    }
    performCancel(id);
  };

  const performCancel = async (id: number) => {
    try {
      const response = await fetch(`${API_URL}/api/reservations/${id}/cancel`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      alert(data.message || 'Réservation annulée.');
      loadReservations(); // Recharger la liste
    } catch (err: any) {
      alert(err.message || 'Erreur lors de l\'annulation.');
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
        
        <Header title="Mes réservations" showBackButton={false} />

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <FlatList
          data={reservations}
          keyExtractor={(item) => item.id.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 40 }}
          renderItem={({ item }) => (
            <Card style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.terrainName}>{item.terrain_name}</Text>
                <Badge status={item.status} />
              </View>

              <View style={styles.infoRow}>
                <Ionicons name="location-outline" size={16} color={theme.colors.textMuted} />
                <Text style={styles.infoText}>{item.terrain_location}</Text>
              </View>

              <View style={styles.infoRow}>
                <Ionicons name="calendar-outline" size={16} color={theme.colors.textMuted} />
                <Text style={styles.infoText}>{item.date}</Text>
              </View>

              <View style={styles.infoRow}>
                <Ionicons name="time-outline" size={16} color={theme.colors.textMuted} />
                <Text style={styles.infoText}>{item.start_time} - {item.end_time}</Text>
              </View>

              {/* Bouton Annuler si le statut le permet */}
              {(item.status === 'pending' || item.status === 'confirmed') && (
                <TouchableOpacity 
                  style={styles.cancelBtn} 
                  onPress={() => annulerReservation(item.id)}
                >
                  <Ionicons name="close-circle-outline" size={18} color={theme.colors.danger} />
                  <Text style={styles.cancelText}>Annuler la réservation</Text>
                </TouchableOpacity>
              )}
            </Card>
          )}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="calendar-clear-outline" size={48} color={theme.colors.textLight} />
              <Text style={styles.emptyText}>Vous n'avez aucune réservation pour le moment.</Text>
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
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
    paddingBottom: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  terrainName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    flex: 1,
    marginRight: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  infoText: {
    fontSize: 15,
    color: theme.colors.textMuted,
    marginLeft: 8,
    fontWeight: '500',
  },
  cancelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: theme.spacing.md,
    paddingVertical: 10,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.danger,
    backgroundColor: '#FEF2F2', // Rouge très clair
  },
  cancelText: {
    color: theme.colors.danger,
    fontWeight: '600',
    fontSize: 14,
    marginLeft: 6,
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