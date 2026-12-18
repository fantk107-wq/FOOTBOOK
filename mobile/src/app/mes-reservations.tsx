import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { theme } from '../theme';
import { Header } from '../components/ui/Header';
import { Badge } from '../components/ui/Badge';
import { SkeletonBox } from '../components/ui/Skeleton';

type ReservationStatus =
  | 'pending'
  | 'confirmed'
  | 'rejected'
  | 'cancelled'
  | 'completed';

interface Reservation {
  id: number;
  terrain_id: number;
  terrain_name: string;
  terrain_location: string;
  date: string;
  start_time: string;
  end_time: string;
  status: ReservationStatus;
}

type FilterKey = 'all' | 'pending' | 'confirmed' | 'history';

const STATUS_META: Record<ReservationStatus, { accent: string }> = {
  pending: { accent: '#F59E0B' },
  confirmed: { accent: '#16A34A' },
  rejected: { accent: '#DC2626' },
  cancelled: { accent: '#64748B' },
  completed: { accent: '#2563EB' },
};

const MONTHS_FR = [
  'janv', 'févr', 'mars', 'avr', 'mai', 'juin',
  'juil', 'août', 'sept', 'oct', 'nov', 'déc',
];

function parseDateParts(dateStr: string) {
  const [y, m, d] = (dateStr || '').split('-').map(Number);
  if (!y || !m || !d) return { day: '--', month: '', weekday: '' };
  const dt = new Date(y, m - 1, d);
  return {
    day: String(d).padStart(2, '0'),
    month: MONTHS_FR[m - 1] || '',
    weekday: dt.toLocaleDateString('fr-FR', { weekday: 'short' }).replace('.', ''),
  };
}

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'Toutes' },
  { key: 'pending', label: 'En attente' },
  { key: 'confirmed', label: 'Confirmées' },
  { key: 'history', label: 'Historique' },
];

const isHistory = (s: ReservationStatus) =>
  s === 'rejected' || s === 'cancelled' || s === 'completed';

export default function MesReservationsScreen() {
  const { token } = useAuth();
  const router = useRouter();
  const { showToast } = useToast();
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === 'web' && width >= 900;

  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<FilterKey>('all');
  const [cancellingId, setCancellingId] = useState<number | null>(null);

  useEffect(() => {
    if (!token) {
      router.replace('/login');
      return;
    }
    loadReservations();
  }, [token]);

  const loadReservations = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      const response = await fetch(`${API_URL}/api/reservations/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Erreur de chargement.');
      setReservations(data);
      setError('');
    } catch (err: any) {
      setError(err.message || 'Erreur de chargement.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const stats = useMemo(() => {
    return {
      total: reservations.length,
      pending: reservations.filter((r) => r.status === 'pending').length,
      confirmed: reservations.filter((r) => r.status === 'confirmed').length,
      history: reservations.filter((r) => isHistory(r.status)).length,
    };
  }, [reservations]);

  const filtered = useMemo(() => {
    if (filter === 'all') return reservations;
    if (filter === 'history') return reservations.filter((r) => isHistory(r.status));
    return reservations.filter((r) => r.status === filter);
  }, [reservations, filter]);

  const performCancel = async (id: number) => {
    try {
      setCancellingId(id);
      const response = await fetch(`${API_URL}/api/reservations/${id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Erreur lors de l'annulation.");
      showToast(data.message || 'Réservation annulée.', 'success');
      loadReservations();
    } catch (err: any) {
      showToast(err.message || "Erreur lors de l'annulation.", 'error');
    } finally {
      setCancellingId(null);
    }
  };

  const requestCancel = (r: Reservation) => {
    const message = `Annuler la réservation « ${r.terrain_name} » du ${r.date} (${r.start_time} - ${r.end_time}) ?`;
    if (Platform.OS === 'web') {
      const ok = window.confirm(message);
      if (ok) performCancel(r.id);
    } else {
      Alert.alert('Annuler la réservation', message, [
        { text: 'Non', style: 'cancel' },
        { text: 'Oui, annuler', style: 'destructive', onPress: () => performCancel(r.id) },
      ]);
    }
  };

  // -------- LOADING (skeletons) --------
  if (loading) {
    return (
      <View style={styles.screen}>
        <View style={[styles.container, isDesktop && styles.containerDesktop]}>
          <Header title="Mes réservations" showBackButton={false} />
          {[1, 2, 3].map((i) => (
            <View key={i} style={styles.skeletonCard}>
              <SkeletonBox width={74} height={74} borderRadius={12} />
              <View style={{ flex: 1, marginLeft: 14, justifyContent: 'space-between' }}>
                <SkeletonBox width="70%" height={16} />
                <SkeletonBox width="45%" height={13} />
                <SkeletonBox width="35%" height={13} />
              </View>
            </View>
          ))}
        </View>
      </View>
    );
  }

  // -------- CARTE --------
  const renderItem = ({ item }: { item: Reservation }) => {
    const parts = parseDateParts(item.date);
    const meta = STATUS_META[item.status] || { accent: '#64748B' };
    const canCancel = item.status === 'pending' || item.status === 'confirmed';
    const isCancelling = cancellingId === item.id;

    return (
      <View style={styles.card}>
        <View style={[styles.accentBar, { backgroundColor: meta.accent }]} />

        <View style={styles.dateBlock}>
          <Text style={styles.dateDay}>{parts.day}</Text>
          <Text style={styles.dateMonth}>{parts.month}</Text>
          <Text style={styles.dateWeekday}>{parts.weekday}</Text>
        </View>

        <View style={styles.cardBody}>
          <View style={styles.cardTop}>
            <View style={{ flex: 1 }}>
              <Text style={styles.terrainName} numberOfLines={1}>
                {item.terrain_name}
              </Text>
              <View style={styles.locationRow}>
                <Ionicons name="location-outline" size={13} color={theme.colors.textMuted} />
                <Text style={styles.locationText} numberOfLines={1}>
                  {item.terrain_location}
                </Text>
              </View>
            </View>
            <Badge status={item.status} />
          </View>

          <View style={styles.timeRow}>
            <Ionicons name="time-outline" size={14} color={theme.colors.text} />
            <Text style={styles.timeText}>
              {item.start_time} - {item.end_time}
            </Text>
            <Text style={styles.timeDuration}>· 2h</Text>
          </View>

          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={styles.secondaryBtn}
              activeOpacity={0.75}
              onPress={() =>
                router.push({
                  pathname: '/terrain/[id]',
                  params: { id: item.terrain_id },
                })
              }
            >
              <Ionicons name="eye-outline" size={15} color={theme.colors.primary} />
              <Text style={styles.secondaryBtnText}>Voir le terrain</Text>
            </TouchableOpacity>

            {canCancel && (
              <TouchableOpacity
                style={styles.cancelBtn}
                activeOpacity={0.75}
                disabled={isCancelling}
                onPress={() => requestCancel(item)}
              >
                {isCancelling ? (
                  <ActivityIndicator size="small" color={theme.colors.danger} />
                ) : (
                  <>
                    <Ionicons
                      name="close-circle-outline"
                      size={15}
                      color={theme.colors.danger}
                    />
                    <Text style={styles.cancelBtnText}>Annuler</Text>
                  </>
                )}
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    );
  };

  // -------- HEADER DE LISTE : stats + filtres --------
  const ListHeader = (
    <>
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Total</Text>
          <Text style={styles.statValue}>{stats.total}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>En attente</Text>
          <Text style={styles.statValue}>{stats.pending}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Confirmées</Text>
          <Text style={[styles.statValue, styles.statValueAccent]}>{stats.confirmed}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Historique</Text>
          <Text style={styles.statValue}>{stats.history}</Text>
        </View>
      </View>

      <View style={styles.filtersRow}>
        {FILTERS.map((f) => {
          const active = filter === f.key;
          return (
            <TouchableOpacity
              key={f.key}
              style={[styles.filterChip, active && styles.filterChipActive]}
              activeOpacity={0.75}
              onPress={() => setFilter(f.key)}
            >
              <Text
                style={[styles.filterChipText, active && styles.filterChipTextActive]}
                numberOfLines={1}
              >
                {f.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </>
  );

  // -------- EMPTY STATE --------
  const ListEmpty = (
    <View style={styles.emptyContainer}>
      <Ionicons name="calendar-clear-outline" size={56} color={theme.colors.textLight} />
      <Text style={styles.emptyTitle}>
        {filter === 'all'
          ? 'Aucune réservation pour le moment'
          : 'Rien dans cette catégorie'}
      </Text>
      <Text style={styles.emptyText}>
        {filter === 'all'
          ? 'Découvrez les terrains disponibles et réservez votre prochain match.'
          : 'Changez de filtre ou explorez les terrains disponibles.'}
      </Text>
      <TouchableOpacity
        style={styles.emptyBtn}
        onPress={() => router.push('/')}
        activeOpacity={0.85}
      >
        <Ionicons name="search-outline" size={17} color="#FFFFFF" />
        <Text style={styles.emptyBtnText}>Découvrir les terrains</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.screen}>
      <View style={[styles.container, isDesktop && styles.containerDesktop]}>
        <Header title="Mes réservations" showBackButton={false} />

        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          ListHeaderComponent={ListHeader}
          ListEmptyComponent={ListEmpty}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadReservations(true)}
              colors={[theme.colors.primary]}
              tintColor={theme.colors.primary}
            />
          }
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  container: {
    flex: 1,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: theme.spacing.md,
    paddingTop: Platform.OS === 'web' ? 20 : 40,
  },
  containerDesktop: {
    maxWidth: 900,
    paddingHorizontal: theme.spacing.lg,
  },
  listContent: {
    paddingBottom: 48,
  },
  errorText: {
    color: theme.colors.danger,
    fontFamily: theme.fonts.medium,
    marginBottom: 12,
    fontSize: 13,
  },

  // -------- STATS --------
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
  },
  statCard: {
    width: '48%',
    backgroundColor: theme.colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 14,
    marginBottom: 10,
  },
  statLabel: {
    fontSize: 12,
    fontFamily: theme.fonts.medium,
    color: theme.colors.textMuted,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 22,
    fontFamily: theme.fonts.black,
    color: theme.colors.text,
  },
  statValueAccent: {
    color: theme.colors.secondary,
  },

  // -------- FILTRES --------
  filtersRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: theme.spacing.md,
  },
  filterChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterChipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  filterChipText: {
    fontSize: 12,
    fontFamily: theme.fonts.semibold,
    color: theme.colors.textMuted,
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },

  // -------- CARTE RÉSERVATION --------
  card: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
    overflow: 'hidden',
    marginBottom: theme.spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  accentBar: {
    width: 4,
    alignSelf: 'stretch',
  },
  dateBlock: {
    width: 74,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRightWidth: 1,
    borderRightColor: theme.colors.border,
  },
  dateDay: {
    fontSize: 24,
    fontFamily: theme.fonts.black,
    color: theme.colors.text,
    lineHeight: 26,
  },
  dateMonth: {
    fontSize: 11,
    fontFamily: theme.fonts.bold,
    color: theme.colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  dateWeekday: {
    fontSize: 10,
    fontFamily: theme.fonts.medium,
    color: theme.colors.textLight,
    marginTop: 2,
    textTransform: 'capitalize',
  },
  cardBody: {
    flex: 1,
    padding: 14,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 8,
  },
  terrainName: {
    fontSize: 16,
    fontFamily: theme.fonts.bold,
    color: theme.colors.text,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
  },
  locationText: {
    fontSize: 12,
    fontFamily: theme.fonts.regular,
    color: theme.colors.textMuted,
    marginLeft: 4,
    flex: 1,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: theme.colors.background,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  timeText: {
    fontSize: 13,
    fontFamily: theme.fonts.semibold,
    color: theme.colors.text,
  },
  timeDuration: {
    fontSize: 12,
    fontFamily: theme.fonts.regular,
    color: theme.colors.textMuted,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
    flexWrap: 'wrap',
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  secondaryBtnText: {
    fontSize: 12,
    fontFamily: theme.fonts.semibold,
    color: theme.colors.primary,
  },
  cancelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.4)',
    backgroundColor: '#FEF2F2',
  },
  cancelBtnText: {
    fontSize: 12,
    fontFamily: theme.fonts.semibold,
    color: theme.colors.danger,
  },

  // -------- SKELETON --------
  skeletonCard: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 14,
    marginBottom: 12,
  },

  // -------- EMPTY --------
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 64,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: theme.fonts.bold,
    color: theme.colors.text,
    marginTop: 12,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 14,
    fontFamily: theme.fonts.regular,
    color: theme.colors.textMuted,
    marginTop: 6,
    textAlign: 'center',
    maxWidth: 320,
  },
  emptyBtn: {
    marginTop: 16,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: theme.colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  emptyBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: theme.fonts.bold,
  },
});