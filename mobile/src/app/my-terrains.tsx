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
  const isDesktop = Platform.OS === 'web' && width >= 900;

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
    <View style={styles.screen}>
      <FlatList
        data={terrains}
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
                <Text style={styles.headerTitle}>Mes terrains</Text>

                <View style={styles.headerTagRow}>
                  <Ionicons name="sparkles-outline" size={13} color="#4ADE80" />
                  <Text style={styles.headerTag}>GÉREZ VOS INFRASTRUCTURES</Text>
                </View>
              </View>
            </View>

            {/* ---------- CONTENU CENTRÉ ---------- */}
            <View style={[styles.content, isDesktop && styles.contentDesktop]}>
              <Button
                title="Ajouter un terrain"
                iconName="add-circle-outline"
                onPress={() => router.push('/add-terrain')}
              />

              {error ? <Text style={styles.errorText}>{error}</Text> : null}
            </View>
          </>
        }
        renderItem={({ item }) => (
          <View style={[styles.itemWrapper, isDesktop && styles.itemWrapperDesktop]}>
            <Card style={styles.card}>
              <View style={styles.row}>
                {item.images && item.images.length > 0 ? (
                  <Image
                    source={{ uri: `${API_URL}${item.images[0]}` }}
                    style={styles.thumbnail}
                  />
                ) : (
                  <View style={styles.thumbnailPlaceholder}>
                    <Ionicons
                      name="football-outline"
                      size={28}
                      color={theme.colors.textLight}
                    />
                  </View>
                )}

                <View style={styles.content}>
                  <View style={styles.titleRow}>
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
                    <Text style={styles.infoText} numberOfLines={1}>
                      {item.location}
                    </Text>
                  </View>

                  <View style={styles.infoRow}>
                    <Ionicons
                      name="resize-outline"
                      size={14}
                      color={theme.colors.textMuted}
                    />
                    <Text style={styles.infoText}>{item.type}</Text>
                  </View>

                  <View style={styles.footerRow}>
                    <Text style={styles.price}>
                      {item.price_per_slot} Ar{' '}
                      <Text style={styles.priceUnit}>/ 2h</Text>
                    </Text>
                    <View style={styles.footerButtons}>
                      <TouchableOpacity
                        style={styles.editBtn}
                        onPress={() =>
                          router.push({ pathname: '/edit-terrain', params: { id: item.id } })
                        }
                        activeOpacity={0.8}
                      >
                        <Ionicons name="pencil-outline" size={16} color={theme.colors.primary} />
                      </TouchableOpacity>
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
              Vous n'avez aucun terrain pour le moment.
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

  // ---------- CARTE TERRAIN ----------
  card: {
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  row: { flexDirection: 'row' },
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
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  terrainName: {
    fontSize: 16,
    fontFamily: theme.fonts.bold,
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
    fontFamily: theme.fonts.regular,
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
    fontFamily: theme.fonts.bold,
    color: theme.colors.primary,
  },
  priceUnit: {
    fontSize: 11,
    fontFamily: theme.fonts.regular,
    color: theme.colors.textMuted,
  },
  scheduleButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: theme.radius.sm,
  },
  footerButtons: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 6,
  },
  editBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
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