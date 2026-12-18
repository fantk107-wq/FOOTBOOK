import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { API_URL } from '../services/api';
import { theme } from '../theme';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

const LOGO_ICON = require('../../assets/images/logo-icon.png');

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
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === 'web' && width >= 900;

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
      const response = await fetch(
        `${API_URL}/api/reservations/${id}/${action}`,
        {
          method: 'PATCH',
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      alert(data.message);
      loadReservations();
    } catch (err: any) {
      alert(err.message);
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
    <View style={styles.screen}>
      <FlatList
        data={reservations}
        keyExtractor={(item) => item.id.toString()}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
        ListHeaderComponent={
          <>
            {/* ---------- BANNIÈRE PLEINE LARGEUR (owner style) ---------- */}
            <View style={styles.header}>
              <View style={styles.headerGlowTop} pointerEvents="none" />
              <View style={styles.headerGlowBottom} pointerEvents="none" />

              <View style={[styles.headerInner, isDesktop && styles.headerInnerDesktop]}>
                <TouchableOpacity
                  style={styles.brand}
                  onPress={() => router.push('/')}
                  activeOpacity={0.85}
                >
                  <View style={styles.brandLogoBox}>
                    <Image source={LOGO_ICON} style={styles.brandLogo} resizeMode="cover" />
                  </View>
                  <View>
                    <View style={styles.brandNameRow}>
                      <Text style={styles.brandFoot}>FOOT</Text>
                      <Text style={styles.brandBook}>BOOK</Text>
                    </View>
                    <Text style={styles.brandTagline}>TERRAINS DE FOOT</Text>
                  </View>
                </TouchableOpacity>

                <Text style={styles.greeting}>
                  {user ? `Bonjour, ${user.name}` : 'Bonjour'}
                </Text>
                <Text style={styles.headerTitle}>Demandes reçues</Text>

                <View style={styles.headerTagRow}>
                  <Ionicons name="sparkles-outline" size={13} color="#4ADE80" />
                  <Text style={styles.headerTag}>GÉREZ VOS RÉSERVATIONS</Text>
                </View>
              </View>
            </View>

            {/* ---------- CONTENU CENTRÉ ---------- */}
            <View style={[styles.content, isDesktop && styles.contentDesktop]}>
              {error ? <Text style={styles.errorText}>{error}</Text> : null}
            </View>
          </>
        }
        renderItem={({ item }) => (
          <View style={[styles.itemWrapper, isDesktop && styles.itemWrapperDesktop]}>
            <Card style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.terrainName} numberOfLines={1}>
                  {item.terrain_name}
                </Text>
                <Badge status={item.status} />
              </View>

              <View style={styles.infoBlock}>
                <View style={styles.infoRow}>
                  <Ionicons
                    name="person-outline"
                    size={16}
                    color={theme.colors.textMuted}
                  />
                  <Text style={styles.infoText}>{item.client_name}</Text>
                </View>

                <View style={styles.infoRow}>
                  <Ionicons
                    name="call-outline"
                    size={16}
                    color={theme.colors.textMuted}
                  />
                  <Text style={styles.infoText}>{item.client_phone}</Text>
                </View>

                <View style={styles.infoRow}>
                  <Ionicons
                    name="calendar-outline"
                    size={16}
                    color={theme.colors.textMuted}
                  />
                  <Text style={styles.infoText}>{item.date}</Text>
                </View>

                <View style={styles.infoRow}>
                  <Ionicons
                    name="time-outline"
                    size={16}
                    color={theme.colors.textMuted}
                  />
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
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons
              name="calendar-clear-outline"
              size={48}
              color={theme.colors.textLight}
            />
            <Text style={styles.emptyText}>
              Aucune demande de réservation pour le moment.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },

  // ---------- BANNIÈRE (style owner) ----------
  header: {
    backgroundColor: '#0B1120',
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 18,
  },
  headerInner: {
    paddingTop: Platform.OS === 'web' ? 44 : 64,
    paddingBottom: 28,
    paddingHorizontal: theme.spacing.md,
    width: '100%',
  },
  headerInnerDesktop: {
    maxWidth: 900,
    alignSelf: 'center',
    paddingHorizontal: theme.spacing.lg,
  },
  headerGlowTop: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(22, 163, 74, 0.18)',
    top: -120,
    right: -80,
  },
  headerGlowBottom: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(59, 130, 246, 0.12)',
    bottom: -100,
    left: -60,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    alignSelf: 'flex-start',
    marginBottom: 20,
  },
  brandLogoBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    backgroundColor: '#0B1120',
    shadowColor: '#16A34A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
  },
  brandLogo: { width: '100%', height: '100%' },
  brandNameRow: { flexDirection: 'row', alignItems: 'center' },
  brandFoot: {
    fontSize: 18,
    fontFamily: theme.fonts.black,
    color: '#FFFFFF',
    letterSpacing: 1.2,
  },
  brandBook: {
    fontSize: 18,
    fontFamily: theme.fonts.black,
    color: '#4ADE80',
    letterSpacing: 1.2,
  },
  brandTagline: {
    fontSize: 9,
    fontFamily: theme.fonts.semibold,
    color: '#64748B',
    letterSpacing: 1.6,
    marginTop: 2,
  },
  greeting: {
    color: '#CBD5E1',
    fontSize: 14,
    fontFamily: theme.fonts.semibold,
    marginBottom: 6,
  },
  headerTitle: {
    fontSize: 28,
    fontFamily: theme.fonts.bold,
    color: '#FFFFFF',
    marginBottom: 10,
  },
  headerTagRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  headerTag: {
    color: '#94A3B8',
    fontSize: 11,
    fontFamily: theme.fonts.bold,
    letterSpacing: 1.2,
  },

  // ---------- CONTENU ----------
  content: {
    paddingHorizontal: theme.spacing.md,
    marginBottom: 8,
  },
  contentDesktop: {
    maxWidth: 900,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: theme.spacing.lg,
  },
  itemWrapper: {
    paddingHorizontal: theme.spacing.md,
  },
  itemWrapperDesktop: {
    maxWidth: 900,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: theme.spacing.lg,
  },
  errorText: {
    color: theme.colors.danger,
    marginBottom: 12,
  },

  // ---------- CARTE ----------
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
    fontFamily: theme.fonts.bold,
    color: theme.colors.text,
    flex: 1,
    marginRight: 8,
  },
  infoBlock: { gap: theme.spacing.xs },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  infoText: {
    fontSize: 14,
    fontFamily: theme.fonts.medium,
    color: theme.colors.textMuted,
    marginLeft: 8,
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

  // ---------- EMPTY ----------
  emptyContainer: {
    alignItems: 'center',
    marginTop: 60,
    paddingHorizontal: theme.spacing.md,
  },
  emptyText: {
    textAlign: 'center',
    color: theme.colors.textMuted,
    marginTop: theme.spacing.md,
    fontSize: 16,
  },
});