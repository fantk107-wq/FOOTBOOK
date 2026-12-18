import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Platform,
  ScrollView,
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
import { Button } from '../components/ui/Button';

const LOGO_ICON = require('../../assets/images/logo-icon.png');

interface Stats {
  terrainsCount: number;
  totalReservations: number;
  pendingReservations: number;
  confirmedReservations: number;
}

export default function OwnerDashboardScreen() {
  const { user, token } = useAuth();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === 'web' && width >= 900;

  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token || user?.role !== 'owner') {
      router.replace('/');
      return;
    }
    loadStats();
  }, [token, user]);

  const loadStats = async () => {
    try {
      const response = await fetch(`${API_URL}/api/stats/owner`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (response.ok) setStats(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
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
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 48 }}
      >
        {/* ---------- BANNIÈRE PLEINE LARGEUR ---------- */}
        <View style={styles.header}>
          <View style={styles.headerGlowTop} pointerEvents="none" />
          <View style={styles.headerGlowBottom} pointerEvents="none" />

          <View style={[styles.headerInner, isDesktop && styles.headerInnerDesktop]}>
            {/* Marque */}
            <TouchableOpacity
              style={styles.brand}
              onPress={() => router.push('/')}
              activeOpacity={0.85}
            >
              <View style={styles.brandLogoBox}>
                <Image
                  source={LOGO_ICON}
                  style={styles.brandLogo}
                  resizeMode="cover"
                />
              </View>
              <View>
                <View style={styles.brandNameRow}>
                  <Text style={styles.brandFoot}>FOOT</Text>
                  <Text style={styles.brandBook}>BOOK</Text>
                </View>
                <Text style={styles.brandTagline}>TERRAINS DE FOOT</Text>
              </View>
            </TouchableOpacity>

            {/* Salutation */}
            <Text style={styles.greeting}>
              {user ? `Bonjour, ${user.name}` : 'Bonjour'}
            </Text>

            {/* Titre */}
            <Text style={styles.headerTitle}>Tableau de bord</Text>

            {/* Tag */}
            <View style={styles.headerTagRow}>
              <Ionicons name="sparkles-outline" size={13} color="#4ADE80" />
              <Text style={styles.headerTag}>VOTRE ACTIVITÉ EN UN COUP D'ŒIL</Text>
            </View>
          </View>
        </View>

        {/* ---------- CONTENU CENTRÉ ---------- */}
        <View style={[styles.content, isDesktop && styles.contentDesktop]}>
          {/* Statistiques */}
          <Text style={styles.sectionTitle}>Statistiques</Text>
          <View style={styles.statsGrid}>
            <Card style={styles.statCard}>
              <View
                style={[
                  styles.iconCircle,
                  { backgroundColor: theme.colors.secondaryLight },
                ]}
              >
                <Ionicons name="football" size={24} color={theme.colors.secondary} />
              </View>
              <Text style={styles.statNumber}>{stats?.terrainsCount ?? 0}</Text>
              <Text style={styles.statLabel}>Terrains</Text>
            </Card>

            <Card style={styles.statCard}>
              <View style={[styles.iconCircle, { backgroundColor: '#FEF3C7' }]}>
                <Ionicons name="time" size={24} color="#D97706" />
              </View>
              <Text style={styles.statNumber}>{stats?.pendingReservations ?? 0}</Text>
              <Text style={styles.statLabel}>En attente</Text>
            </Card>

            <Card style={styles.statCard}>
              <View
                style={[
                  styles.iconCircle,
                  { backgroundColor: theme.colors.secondaryLight },
                ]}
              >
                <Ionicons
                  name="checkmark-circle"
                  size={24}
                  color={theme.colors.secondary}
                />
              </View>
              <Text style={styles.statNumber}>
                {stats?.confirmedReservations ?? 0}
              </Text>
              <Text style={styles.statLabel}>Confirmées</Text>
            </Card>

            <Card style={styles.statCard}>
              <View style={[styles.iconCircle, { backgroundColor: '#DBEAFE' }]}>
                <Ionicons name="calendar" size={24} color="#2563EB" />
              </View>
              <Text style={styles.statNumber}>{stats?.totalReservations ?? 0}</Text>
              <Text style={styles.statLabel}>Total</Text>
            </Card>
          </View>

          {/* Actions rapides */}
          <Text style={styles.sectionTitle}>Actions rapides</Text>
          <View style={styles.actions}>
            <Button
              title="Ajouter un terrain"
              iconName="add-circle-outline"
              onPress={() => router.push('/add-terrain')}
            />
            <Button
              title="Voir mes terrains"
              variant="outline"
              iconName="football-outline"
              onPress={() => router.push('/my-terrains')}
            />
            <Button
              title="Demandes de réservation"
              variant="outline"
              iconName="list-outline"
              onPress={() => router.push('/owner-reservations')}
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },

  // ---------- BANNIÈRE ----------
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
  },
  contentDesktop: {
    maxWidth: 900,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: theme.fonts.bold,
    color: theme.colors.text,
    marginBottom: 10,
    marginTop: 4,
  },

  // ---------- STATS ----------
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  statCard: {
    width: '48%',
    alignItems: 'center',
    paddingVertical: theme.spacing.lg,
    marginBottom: theme.spacing.sm,
  },
  iconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  statNumber: {
    fontSize: 28,
    fontFamily: theme.fonts.bold,
    color: theme.colors.text,
  },
  statLabel: {
    fontSize: 13,
    fontFamily: theme.fonts.medium,
    color: theme.colors.textMuted,
    marginTop: 4,
  },

  // ---------- ACTIONS ----------
  actions: {
    gap: 10,
  },
});