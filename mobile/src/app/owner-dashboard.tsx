import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View, useWindowDimensions, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';
import { API_URL } from '../services/api';
import { theme } from '../theme';
import { Header } from '../components/ui/Header';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Ionicons } from '@expo/vector-icons';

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
  const isDesktop = Platform.OS === 'web' && width >= 768;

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
        headers: { 'Authorization': `Bearer ${token}` },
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
    <View style={styles.container}>
      <View style={[styles.contentWrapper, isDesktop && styles.contentWrapperDesktop]}>
        <Header title="Tableau de bord" showBackButton={false} />

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
          <Text style={styles.welcome}>Bonjour, {user?.name}</Text>
          <Text style={styles.subtitle}>Voici un aperçu de votre activité</Text>

          {/* Grille de statistiques */}
          <View style={styles.statsGrid}>
            <Card style={styles.statCard}>
              <View style={[styles.iconCircle, { backgroundColor: theme.colors.secondaryLight }]}>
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
              <View style={[styles.iconCircle, { backgroundColor: theme.colors.secondaryLight }]}>
                <Ionicons name="checkmark-circle" size={24} color={theme.colors.secondary} />
              </View>
              <Text style={styles.statNumber}>{stats?.confirmedReservations ?? 0}</Text>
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

          <Button
            title="Ajouter un terrain"
            iconName="add-circle-outline"
            onPress={() => router.push('/add-terrain')}
            style={{ marginBottom: theme.spacing.sm }}
          />
          <Button
            title="Voir mes terrains"
            variant="outline"
            iconName="football-outline"
            onPress={() => router.push('/my-terrains')}
            style={{ marginBottom: theme.spacing.sm }}
          />
          <Button
            title="Demandes de réservation"
            variant="outline"
            iconName="list-outline"
            onPress={() => router.push('/owner-reservations')}
          />
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background, alignItems: 'center' },
  contentWrapper: { flex: 1, width: '100%', paddingTop: 40, paddingHorizontal: theme.spacing.md },
  contentWrapperDesktop: { maxWidth: 800, paddingTop: theme.spacing.lg },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  welcome: { fontSize: 24, fontWeight: 'bold', color: theme.colors.text },
  subtitle: { fontSize: 15, color: theme.colors.textMuted, marginBottom: theme.spacing.lg },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    alignItems: 'center',
    paddingVertical: theme.spacing.lg,
    marginBottom: theme.spacing.sm,
  },
  iconCircle: {
    width: 50, height: 50, borderRadius: 25,
    justifyContent: 'center', alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  statNumber: { fontSize: 28, fontWeight: 'bold', color: theme.colors.text },
  statLabel: { fontSize: 13, color: theme.colors.textMuted, marginTop: 4 },
  sectionTitle: {
    fontSize: 18, fontWeight: 'bold', color: theme.colors.text,
    marginTop: theme.spacing.xl, marginBottom: theme.spacing.md,
  },
});