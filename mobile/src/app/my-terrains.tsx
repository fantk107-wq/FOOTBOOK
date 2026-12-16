import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
  Image,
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

interface Terrain {
  id: number;
  name: string;
  location: string;
  type: string;
  price_per_slot: number;
  status: 'pending' | 'approved' | 'disabled';
  images?: string[];
}

export default function MyTerrainsScreen() {
  const { user, token } = useAuth();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === 'web' && width >= 768;

  const [terrains, setTerrains] = useState<Terrain[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token || user?.role !== 'owner') {
      router.replace('/');
      return;
    }
    loadTerrains();
  }, [token, user]);

  const loadTerrains = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/api/terrains/owner/my`, {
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
        <Header title="Mes terrains" showBackButton={false} />

        <Button
          title="Ajouter un terrain"
          iconName="add-circle-outline"
          onPress={() => router.push('/add-terrain')}
          style={{ marginBottom: theme.spacing.md }}
        />

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <FlatList
          data={terrains}
          keyExtractor={(item) => item.id.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 40 }}
          renderItem={({ item }) => (
            <Card style={styles.card}>
              <View style={styles.row}>
                {/* Image miniature */}
                {item.images && item.images.length > 0 ? (
                  <Image
                    source={{ uri: `${API_URL}${item.images[0]}` }}
                    style={styles.thumbnail}
                  />
                ) : (
                  <View style={styles.thumbnailPlaceholder}>
                    <Ionicons name="football-outline" size={28} color={theme.colors.textLight} />
                  </View>
                )}

                {/* Contenu */}
                <View style={styles.content}>
                  <View style={styles.titleRow}>
                    <Text style={styles.terrainName} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <Badge status={item.status} />
                  </View>

                  <View style={styles.infoRow}>
                    <Ionicons name="location-outline" size={14} color={theme.colors.textMuted} />
                    <Text style={styles.infoText} numberOfLines={1}>
                      {item.location}
                    </Text>
                  </View>

                  <View style={styles.infoRow}>
                    <Ionicons name="resize-outline" size={14} color={theme.colors.textMuted} />
                    <Text style={styles.infoText}>{item.type}</Text>
                  </View>

                  <View style={styles.footerRow}>
                    <Text style={styles.price}>
                      {item.price_per_slot} Ar <Text style={styles.priceUnit}>/ 2h</Text>
                    </Text>
                    <Button
                      title="Horaires"
                      variant="outline"
                      iconName="time-outline"
                      onPress={() =>
                        router.push({
                          pathname: '/manage-schedules',
                          params: { id: item.id, name: item.name },
                        })
                      }
                      style={styles.scheduleButton}
                    />
                  </View>
                </View>
              </View>
            </Card>
          )}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="football-outline" size={48} color={theme.colors.textLight} />
              <Text style={styles.emptyText}>
                Vous n'avez aucun terrain pour le moment.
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
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  row: {
    flexDirection: 'row',
  },
  thumbnail: {
    width: 100,
    height: 100,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.border,
  },
  thumbnailPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  content: {
    flex: 1,
    marginLeft: theme.spacing.md,
    justifyContent: 'space-between',
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  terrainName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
    flex: 1,
    marginRight: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  infoText: {
    fontSize: 13,
    color: theme.colors.textMuted,
    marginLeft: 4,
    flex: 1,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: theme.spacing.sm,
  },
  price: {
    fontSize: 15,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  priceUnit: {
    fontSize: 11,
    fontWeight: 'normal',
    color: theme.colors.textMuted,
  },
  scheduleButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: theme.radius.sm,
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