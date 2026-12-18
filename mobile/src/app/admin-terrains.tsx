import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { Image } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { API_URL } from '../services/api';
import { theme } from '../theme';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

const LOGO_ICON = require('../../assets/images/logo-icon.png');

interface Terrain {
  id: number;
  name: string;
  location: string;
  type: string;
  status: 'pending' | 'approved' | 'disabled';
  owner_name: string;
  images?: string[];
}

type FilterType = 'all' | 'pending' | 'approved' | 'disabled';

export default function AdminTerrainsScreen() {
  const { user, token } = useAuth();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === 'web' && width >= 900;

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

  const updateStatus = async (
    id: number,
    status: 'approved' | 'disabled' | 'pending'
  ) => {
    try {
      const response = await fetch(`${API_URL}/api/terrains/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      alert(data.message);
      loadTerrains();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const filteredTerrains =
    filter === 'all' ? terrains : terrains.filter((t) => t.status === filter);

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
    <View style={styles.screen}>
      <FlatList
        data={filteredTerrains}
        keyExtractor={(item) => item.id.toString()}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
        ListHeaderComponent={
          <>
            {/* ---------- BANNIÈRE PLEINE LARGEUR (admin style) ---------- */}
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
                <Text style={styles.headerTitle}>Gestion des terrains</Text>

                <View style={styles.headerTagRow}>
                  <Ionicons name="sparkles-outline" size={13} color="#C084FC" />
                  <Text style={styles.headerTag}>SUPERVISEZ LA PLATEFORME</Text>
                </View>
              </View>
            </View>

            {/* ---------- CONTENU CENTRÉ ---------- */}
            <View style={[styles.content, isDesktop && styles.contentDesktop]}>
              {/* Filtres */}
              <View style={styles.filterContainer}>
                {filters.map((f) => (
                  <TouchableOpacity
                    key={f.key}
                    style={[
                      styles.filterBtn,
                      filter === f.key && styles.filterBtnActive,
                    ]}
                    onPress={() => setFilter(f.key)}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.filterText,
                        filter === f.key && styles.filterTextActive,
                      ]}
                    >
                      {f.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {error ? <Text style={styles.errorText}>{error}</Text> : null}
            </View>
          </>
        }
        renderItem={({ item }) => (
          <View style={[styles.itemWrapper, isDesktop && styles.itemWrapperDesktop]}>
            <Card style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.terrainName} numberOfLines={1}>
                  {item.name}
                </Text>
                <Badge status={item.status} />
              </View>

              <View style={styles.infoRow}>
                <Ionicons
                  name="location-outline"
                  size={14}
                  color={theme.colors.textMuted}
                />
                <Text style={styles.infoText}>{item.location}</Text>
              </View>

              <View style={styles.infoRow}>
                <Ionicons
                  name="resize-outline"
                  size={14}
                  color={theme.colors.textMuted}
                />
                <Text style={styles.infoText}>{item.type}</Text>
              </View>

              <View style={styles.infoRow}>
                <Ionicons
                  name="person-outline"
                  size={14}
                  color={theme.colors.textMuted}
                />
                <Text style={styles.infoText}>{item.owner_name}</Text>
              </View>

              <View style={styles.actions}>
                {item.status !== 'approved' && (
                  <Button
                    title="Approuver"
                    variant="secondary"
                    iconName="checkmark-circle-outline"
                    onPress={() => updateStatus(item.id, 'approved')}
                    style={styles.actionBtn}
                  />
                )}
                {item.status !== 'disabled' && (
                  <Button
                    title="Désactiver"
                    variant="danger"
                    iconName="close-circle-outline"
                    onPress={() => updateStatus(item.id, 'disabled')}
                    style={styles.actionBtn}
                  />
                )}
              </View>
            </Card>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons
              name="football-outline"
              size={48}
              color={theme.colors.textLight}
            />
            <Text style={styles.emptyText}>
              Aucun terrain dans cette catégorie.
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

  // ---------- BANNIÈRE (style admin : halos violets) ----------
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
    backgroundColor: 'rgba(168, 85, 247, 0.2)',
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
    shadowColor: '#A855F7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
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
    color: '#C084FC',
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
    color: '#A78BFA',
    fontSize: 11,
    fontFamily: theme.fonts.bold,
    letterSpacing: 1.2,
  },

  // ---------- CONTENU ----------
  content: {
    paddingHorizontal: theme.spacing.md,
    marginBottom: 16,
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
    marginTop: 12,
  },

  // ---------- FILTRES ----------
  filterContainer: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    flexWrap: 'wrap',
  },
  filterBtn: {
    flex: 1,
    minWidth: 80,
    paddingVertical: 10,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
  },
  filterBtnActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  filterText: {
    fontSize: 13,
    fontFamily: theme.fonts.semibold,
    color: theme.colors.textMuted,
  },
  filterTextActive: { color: '#FFFFFF' },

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