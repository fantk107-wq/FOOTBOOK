import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions, Platform } from 'react-native';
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

interface Terrain {
  id: number;
  name: string;
  location: string;
  type: string;
  status: 'pending' | 'approved' | 'disabled';
  owner_name: string;
}

type FilterType = 'all' | 'pending' | 'approved' | 'disabled';

export default function AdminTerrainsScreen() {
  const { user, token } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === 'web' && width >= 768;

  const [terrains, setTerrains] = useState<Terrain[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');

  useEffect(() => {
    if (!token || user?.role !== 'admin') {
      router.replace('/');
      return;
    }
    loadTerrains();
  }, [token, user]);

  const loadTerrains = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/api/terrains/admin/all`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Erreur de chargement');
      setTerrains(data);
      setError('');
    } catch (err: any) {
      setError(err.message || 'Erreur de chargement.');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: number, status: 'approved' | 'disabled' | 'pending') => {
    try {
      const response = await fetch(`${API_URL}/api/terrains/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      showToast(data.message, 'success');
      loadTerrains();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const filteredTerrains = filter === 'all' ? terrains : terrains.filter(t => t.status === filter);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  const filters: { key: FilterType; label: string }[] = [
    { key: 'all', label: 'Tous' },
    { key: 'pending', label: 'En attente' },
    { key: 'approved', label: 'Approuvés' },
    { key: 'disabled', label: 'Désactivés' },
  ];

  return (
    <View style={styles.container}>
      <View style={[styles.contentWrapper, isDesktop && styles.contentWrapperDesktop]}>
        <Header title="Gestion des terrains" showBackButton={false} />

        <View style={styles.filterContainer}>
          {filters.map((f) => (
            <TouchableOpacity
              key={f.key}
              style={[styles.filterBtn, filter === f.key && styles.filterBtnActive]}
              onPress={() => setFilter(f.key)}
            >
              <Text style={[styles.filterText, filter === f.key && styles.filterTextActive]}>{f.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <FlatList
          data={filteredTerrains}
          keyExtractor={(item) => item.id.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 40 }}
          renderItem={({ item }) => (
            <Card style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.terrainName} numberOfLines={1}>{item.name}</Text>
                <Badge status={item.status} />
              </View>

              <View style={styles.infoRow}>
                <Ionicons name="location-outline" size={14} color={theme.colors.textMuted} />
                <Text style={styles.infoText}>{item.location}</Text>
              </View>

              <View style={styles.infoRow}>
                <Ionicons name="resize-outline" size={14} color={theme.colors.textMuted} />
                <Text style={styles.infoText}>{item.type}</Text>
              </View>

              <View style={styles.infoRow}>
                <Ionicons name="person-outline" size={14} color={theme.colors.textMuted} />
                <Text style={styles.infoText}>{item.owner_name}</Text>
              </View>

              <View style={styles.actions}>
                {item.status !== 'approved' && (
                  <Button title="Approuver" variant="secondary" iconName="checkmark-circle-outline" onPress={() => updateStatus(item.id, 'approved')} style={styles.actionBtn} />
                )}
                {item.status !== 'disabled' && (
                  <Button title="Désactiver" variant="danger" iconName="close-circle-outline" onPress={() => updateStatus(item.id, 'disabled')} style={styles.actionBtn} />
                )}
              </View>
            </Card>
          )}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="football-outline" size={48} color={theme.colors.textLight} />
              <Text style={styles.emptyText}>Aucun terrain dans cette catégorie.</Text>
            </View>
          }
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background, alignItems: 'center' },
  contentWrapper: { flex: 1, width: '100%', paddingTop: 40, paddingHorizontal: theme.spacing.md },
  contentWrapperDesktop: { maxWidth: 800, paddingTop: theme.spacing.lg },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  errorText: { color: theme.colors.danger, marginBottom: theme.spacing.md },
  filterContainer: { flexDirection: 'row', gap: theme.spacing.sm, marginBottom: theme.spacing.md, flexWrap: 'wrap' },
  filterBtn: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: theme.radius.full, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border },
  filterBtnActive: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
  filterText: { fontSize: 13, fontWeight: '600', color: theme.colors.textMuted },
  filterTextActive: { color: '#FFF' },
  card: { padding: theme.spacing.lg, marginBottom: theme.spacing.md },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: theme.spacing.md, paddingBottom: theme.spacing.sm, borderBottomWidth: 1, borderBottomColor: theme.colors.border },
  terrainName: { fontSize: 17, fontWeight: 'bold', color: theme.colors.text, flex: 1, marginRight: 8 },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: theme.spacing.xs },
  infoText: { fontSize: 14, color: theme.colors.textMuted, marginLeft: 8, fontWeight: '500' },
  actions: { flexDirection: 'row', gap: theme.spacing.sm, marginTop: theme.spacing.md },
  actionBtn: { flex: 1, paddingVertical: 10 },
  emptyContainer: { alignItems: 'center', marginTop: 60 },
  emptyText: { textAlign: 'center', color: theme.colors.textMuted, marginTop: theme.spacing.md, fontSize: 16 },
});