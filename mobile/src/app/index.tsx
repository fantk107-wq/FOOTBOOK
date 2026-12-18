import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  Image,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { fetchData, API_URL } from '../services/api';
import { theme } from '../theme';
import { SkeletonBox } from '../components/ui/Skeleton';
import { Footer } from '../components/ui/Footer';

const HERO_IMAGE = require('../../assets/images/hero-football.jpg');
const LOGO_ICON = require('../../assets/images/logo-icon.png');

interface Terrain {
  id: number;
  name: string;
  location: string;
  type: string;
  price_per_slot: number;
  images?: string[];
  created_at?: string;
}

const CATEGORIES = ['Tous', '5 contre 5', '7 contre 7', '11 contre 11'];

const parseDate = (str?: string): number => {
  if (!str) return 0;
  let ts = Date.parse(str);
  if (!isNaN(ts)) return ts;
  ts = Date.parse(str.replace(' ', 'T') + 'Z');
  return isNaN(ts) ? 0 : ts;
};

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === 'web' && width >= 768;

  const [terrains, setTerrains] = useState<Terrain[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tous');

  const cardWidth = isDesktop ? 240 : Math.min(220, width * 0.62);
  const showOwnerCTA = !user || user.role === 'client';

  useEffect(() => {
    loadTerrains();
  }, []);

  const loadTerrains = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      const data = await fetchData('/api/terrains');
      setTerrains(data);
      setError('');
    } catch (err) {
      setError('Impossible de charger les terrains. Vérifie la connexion.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const searchedTerrains = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return terrains;
    return terrains.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.location.toLowerCase().includes(q)
    );
  }, [terrains, search]);

  const displayedTerrains = useMemo(() => {
    if (selectedCategory === 'Tous') return searchedTerrains;
    return searchedTerrains.filter((t) => t.type === selectedCategory);
  }, [searchedTerrains, selectedCategory]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { Tous: searchedTerrains.length };
    CATEGORIES.forEach((cat) => {
      if (cat === 'Tous') return;
      counts[cat] = searchedTerrains.filter((t) => t.type === cat).length;
    });
    return counts;
  }, [searchedTerrains]);

  const newTerrains = useMemo(() => {
    const now = Date.now();
    return searchedTerrains
      .filter((t) => {
        const created = parseDate(t.created_at);
        if (!created) return false;
        const days = (now - created) / (1000 * 60 * 60 * 24);
        return days <= 30;
      })
      .sort((a, b) => {
        const da = parseDate(a.created_at) || a.id;
        const db = parseDate(b.created_at) || b.id;
        return db - da;
      })
      .slice(0, 4);
  }, [searchedTerrains]);

  const sections = useMemo(() => {
    const order = ['5 contre 5', '7 contre 7', '11 contre 11'];
    const groups: Record<string, Terrain[]> = {};
    displayedTerrains.forEach((t) => {
      const key = t.type || 'Autres';
      if (!groups[key]) groups[key] = [];
      groups[key].push(t);
    });
    const sortedKeys = Object.keys(groups).sort((a, b) => {
      const ia = order.indexOf(a);
      const ib = order.indexOf(b);
      if (ia === -1 && ib === -1) return a.localeCompare(b);
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    });
    return sortedKeys.map((key) => ({
      title: `Terrains ${key.toLowerCase()}`,
      data: groups[key],
    }));
  }, [displayedTerrains]);

  const showNewTerrains = selectedCategory === 'Tous' && newTerrains.length > 0;

  const getCategoryLabel = (cat: string) => {
    if (cat === 'Tous') return 'Tous';
    if (isDesktop) return cat;
    return cat.replace(' contre ', 'v');
  };

  // ---------- HERO ----------
  const HeroSection = (
    <View style={styles.hero}>
      <Image source={HERO_IMAGE} style={styles.heroBgImage} resizeMode="cover" />
      <View style={styles.heroOverlay} />
      <View style={styles.heroInner}>
        <View style={styles.heroInnerContent}>
          <View>
            <View style={styles.heroBrandRow}>
              <View style={styles.heroMiniLogoWrap}>
                <Image source={LOGO_ICON} style={styles.heroMiniLogo} resizeMode="cover" />
              </View>
              <Text style={styles.greeting}>
                {user ? `Bonjour, ${user.name}` : 'Bienvenue sur FootBook'}
              </Text>
            </View>
            <Text style={styles.heroTitle}>Où voulez-vous jouer aujourd’hui ?</Text>
            <Text style={styles.heroSubtitle}>
              Réservez votre terrain de football en quelques clics à Itaosy et alentours.
            </Text>
          </View>
          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={20} color={theme.colors.textMuted} />
            <TextInput
              style={styles.searchInput}
              placeholder={
                loading
                  ? 'Recherche en cours...'
                  : 'Rechercher un terrain, une ville...'
              }
              placeholderTextColor={theme.colors.textLight}
              value={loading ? '' : search}
              onChangeText={setSearch}
              editable={!loading}
            />
            {!loading && search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch('')}>
                <Ionicons name="close-circle" size={20} color={theme.colors.textMuted} />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </View>
  );

  // ---------- ÉCRAN DE CHARGEMENT ----------
  if (loading) {
    return (
      <View style={styles.screen}>
        <ScrollView
          style={{ flex: 1 }}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1 }}
        >
          {HeroSection}
          <View style={[styles.content, isDesktop && styles.contentDesktop]}>
            <View style={styles.sectionHeaderRow}>
              <SkeletonBox width={180} height={22} />
            </View>
            <View style={styles.skeletonRow}>
              {[1, 2, 3].map((i) => (
                <View key={i} style={[styles.skeletonCard, { width: cardWidth }]}>
                  <SkeletonBox
                    width="100%"
                    height={isDesktop ? 170 : 140}
                    borderRadius={16}
                  />
                  <View style={{ height: 10 }} />
                  <SkeletonBox width="80%" height={15} />
                  <View style={{ height: 6 }} />
                  <SkeletonBox width="55%" height={13} />
                </View>
              ))}
            </View>
          </View>
        </ScrollView>
      </View>
    );
  }

  // ---------- CARTE TERRAIN ----------
  const renderCard = (item: Terrain) => (
    <TouchableOpacity
      key={item.id}
      style={[styles.card, { width: cardWidth }]}
      activeOpacity={0.9}
      onPress={() =>
        router.push({ pathname: '/terrain/[id]', params: { id: item.id } })
      }
    >
      <View style={styles.imageWrapper}>
        {item.images && item.images.length > 0 ? (
          <Image
            source={{ uri: `${API_URL}${item.images[0]}` }}
            style={styles.cardImage}
          />
        ) : (
          <View style={styles.placeholderImage}>
            <View style={styles.placeholderCircleLarge} />
            <View style={styles.placeholderCircleSmall} />
            <Ionicons name="football" size={36} color={theme.colors.secondary} />
            <Text style={styles.placeholderLabel}>Photo à venir</Text>
          </View>
        )}
        <View style={styles.typeOverlay}>
          <Text style={styles.typeOverlayText}>{item.type}</Text>
        </View>
      </View>
      <View style={styles.cardBody}>
        <Text style={styles.cardTitle} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.cardLocation} numberOfLines={1}>
          {item.location}
        </Text>
        <View style={styles.priceRow}>
          <Text style={styles.priceText}>
            {item.price_per_slot.toLocaleString()} Ar
          </Text>
          <Text style={styles.priceUnit}> / 2h</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  // ---------- CTA OWNER ----------
  const OwnerCTASection = showOwnerCTA ? (
    <View style={styles.ownerCTASection}>
      <View style={styles.ownerCTACard}>
        <View style={styles.ownerCTAGlow} pointerEvents="none" />
        <View style={styles.ownerCTAGlow2} pointerEvents="none" />

        <View style={styles.ownerCTARow}>
          <View style={styles.ownerCTAIconBox}>
            <Ionicons name="football" size={26} color="#4ADE80" />
          </View>

          <View style={styles.ownerCTATextBlock}>
            <View style={styles.ownerCTATagRow}>
              <Ionicons name="sparkles-outline" size={12} color="#4ADE80" />
              <Text style={styles.ownerCTATag}>POUR LES PROPRIÉTAIRES</Text>
            </View>
            <Text style={styles.ownerCTATitle}>Vous possédez un terrain ?</Text>
            <Text style={styles.ownerCTASubtitle}>
              Rejoignez FootBook et recevez des réservations en ligne dès aujourd’hui.
            </Text>
          </View>

          {isDesktop && (
            <TouchableOpacity
              style={styles.ownerCTAButton}
              onPress={() => router.push('/register')}
              activeOpacity={0.85}
            >
              <Text style={styles.ownerCTAButtonText}>Publier mon terrain</Text>
              <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
            </TouchableOpacity>
          )}
        </View>

        {!isDesktop && (
          <TouchableOpacity
            style={[styles.ownerCTAButton, styles.ownerCTAButtonMobile]}
            onPress={() => router.push('/register')}
            activeOpacity={0.85}
          >
            <Text style={styles.ownerCTAButtonText}>Publier mon terrain</Text>
            <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  ) : null;

  // ---------- ÉCRAN NORMAL ----------
  return (
    <View style={styles.screen}>
      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadTerrains(true)}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }
      >
        {/* Zone qui grandit pour pousser le footer en bas */}
        <View style={{ flex: 1 }}>
          {HeroSection}

          <View style={[styles.content, isDesktop && styles.contentDesktop]}>
            {/* BARRE DE CATÉGORIES */}
            <View style={styles.categoryBar}>
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat;
                const count = categoryCounts[cat] ?? 0;
                return (
                  <TouchableOpacity
                    key={cat}
                    style={[styles.categoryChip, active && styles.categoryChipActive]}
                    onPress={() => setSelectedCategory(cat)}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.categoryChipText,
                        active && styles.categoryChipTextActive,
                      ]}
                      numberOfLines={1}
                    >
                      {getCategoryLabel(cat)}
                    </Text>
                    <View
                      style={[
                        styles.categoryCount,
                        active && styles.categoryCountActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.categoryCountText,
                          active && styles.categoryCountTextActive,
                        ]}
                      >
                        {count}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            {displayedTerrains.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="search-outline" size={48} color={theme.colors.textLight} />
                <Text style={styles.emptyTitle}>Aucun terrain trouvé</Text>
                <Text style={styles.emptyText}>
                  Essayez de modifier votre recherche ou votre catégorie.
                </Text>
                {(search.length > 0 || selectedCategory !== 'Tous') && (
                  <TouchableOpacity
                    style={styles.resetBtn}
                    onPress={() => {
                      setSearch('');
                      setSelectedCategory('Tous');
                    }}
                  >
                    <Text style={styles.resetBtnText}>Réinitialiser</Text>
                  </TouchableOpacity>
                )}
              </View>
            ) : (
              <>
                {/* NOUVEAUX TERRAINS */}
                {showNewTerrains && (
                  <View style={styles.sectionBlock}>
                    <View style={styles.sectionHeaderRow}>
                      <View style={styles.sectionTitleRow}>
                        <Text style={styles.sectionTitle}>Nouveaux terrains</Text>
                        <View style={styles.newBadge}>
                          <Text style={styles.newBadgeText}>NOUVEAU</Text>
                        </View>
                      </View>
                      <Ionicons name="arrow-forward" size={20} color={theme.colors.text} />
                    </View>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      style={styles.scrollRow}
                      contentContainerStyle={styles.cardsRow}
                    >
                      {newTerrains.map(renderCard)}
                    </ScrollView>
                  </View>
                )}

                {/* SECTIONS PAR CATÉGORIE */}
                {sections.map((section) => (
                  <View key={section.title} style={styles.sectionBlock}>
                    <View style={styles.sectionHeaderRow}>
                      <Text style={styles.sectionTitle}>{section.title}</Text>
                      <Ionicons name="arrow-forward" size={20} color={theme.colors.text} />
                    </View>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      style={styles.scrollRow}
                      contentContainerStyle={styles.cardsRow}
                    >
                      {section.data.map(renderCard)}
                    </ScrollView>
                  </View>
                ))}
              </>
            )}

            {/* CTA OWNER */}
            {OwnerCTASection}
          </View>
        </View>

        {/* FOOTER : prend toute la largeur, collé en bas */}
        <Footer />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },

  // ---------- HERO ----------
  hero: {
    position: 'relative',
    overflow: 'hidden',
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    backgroundColor: theme.colors.primary,
  },
  heroBgImage: {
    width: '100%',
    height: Platform.OS === 'web' ? 280 : 300,
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(11, 17, 32, 0.58)',
  },
  heroInner: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: Platform.OS === 'web' ? 36 : 52,
    paddingBottom: Platform.OS === 'web' ? 28 : 24,
    paddingHorizontal: theme.spacing.md,
    alignItems: 'center',
  },
  heroInnerContent: {
    width: '100%',
    maxWidth: 1100,
    flex: 1,
    justifyContent: 'space-between',
  },
  heroBrandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  heroMiniLogoWrap: {
    width: 26,
    height: 26,
    borderRadius: 7,
    overflow: 'hidden',
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    backgroundColor: '#0B1120',
  },
  heroMiniLogo: { width: '100%', height: '100%' },
  greeting: {
    color: '#CBD5E1',
    fontSize: 14,
    fontFamily: theme.fonts.semibold,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: Platform.OS === 'web' ? 28 : 22,
    fontFamily: theme.fonts.bold,
    lineHeight: Platform.OS === 'web' ? 34 : 28,
    marginBottom: 8,
  },
  heroSubtitle: {
    color: '#E2E8F0',
    fontSize: 14,
    fontFamily: theme.fonts.regular,
    marginBottom: 12,
    maxWidth: 520,
    lineHeight: 20,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: theme.radius.lg,
    paddingHorizontal: 14,
    height: 52,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 15,
    color: theme.colors.text,
    fontFamily: theme.fonts.regular,
    ...(Platform.OS === 'web' ? { outlineStyle: 'none' as any } : {}),
  },

  // ---------- CONTENU ----------
  content: {
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.lg,
    paddingBottom: 40,
  },
  contentDesktop: { maxWidth: 1100 },
  errorText: {
    color: theme.colors.danger,
    fontSize: 13,
    fontFamily: theme.fonts.medium,
    marginBottom: theme.spacing.md,
  },

  // ---------- CATÉGORIES ----------
  categoryBar: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 20,
  },
  categoryChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  categoryChipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  categoryChipText: {
    fontSize: 12,
    fontFamily: theme.fonts.semibold,
    color: theme.colors.textMuted,
  },
  categoryChipTextActive: { color: '#FFFFFF' },
  categoryCount: {
    marginLeft: 4,
    minWidth: 18,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 9,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryCountActive: { backgroundColor: 'rgba(255,255,255,0.2)' },
  categoryCountText: {
    fontSize: 10,
    fontFamily: theme.fonts.bold,
    color: theme.colors.textMuted,
  },
  categoryCountTextActive: { color: '#FFFFFF' },

  // ---------- SECTIONS ----------
  sectionBlock: { marginBottom: 28 },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
    paddingRight: 4,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: theme.fonts.bold,
    color: theme.colors.text,
    textTransform: 'capitalize',
  },
  newBadge: {
    backgroundColor: theme.colors.secondaryLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  newBadgeText: {
    fontSize: 9,
    fontFamily: theme.fonts.bold,
    color: theme.colors.secondary,
    letterSpacing: 0.5,
  },
  scrollRow: { flexGrow: 0 },
  cardsRow: {
    gap: 16,
    paddingRight: theme.spacing.md,
    paddingBottom: 4,
  },

  // ---------- CARTES ----------
  card: { marginRight: 4 },
  imageWrapper: { position: 'relative' },
  cardImage: {
    width: '100%',
    height: 170,
    borderRadius: 16,
    backgroundColor: '#E2E8F0',
    resizeMode: 'cover',
  },
  placeholderImage: {
    width: '100%',
    height: 170,
    borderRadius: 16,
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  placeholderCircleLarge: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(22, 163, 74, 0.15)',
    top: -50,
    right: -30,
  },
  placeholderCircleSmall: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    bottom: -20,
    left: -20,
  },
  placeholderLabel: {
    color: '#94A3B8',
    fontSize: 11,
    fontFamily: theme.fonts.medium,
    marginTop: 6,
  },
  typeOverlay: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: theme.radius.full,
  },
  typeOverlayText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontFamily: theme.fonts.semibold,
    textTransform: 'uppercase',
  },
  cardBody: { paddingTop: 10 },
  cardTitle: {
    fontSize: 15,
    fontFamily: theme.fonts.bold,
    color: theme.colors.text,
    marginBottom: 2,
  },
  cardLocation: {
    fontSize: 13,
    fontFamily: theme.fonts.regular,
    color: theme.colors.textMuted,
    marginBottom: 4,
  },
  priceRow: { flexDirection: 'row', alignItems: 'baseline' },
  priceText: {
    fontSize: 15,
    fontFamily: theme.fonts.bold,
    color: theme.colors.secondary,
  },
  priceUnit: {
    fontSize: 12,
    fontFamily: theme.fonts.regular,
    color: theme.colors.textMuted,
  },

  // ---------- SKELETONS ----------
  skeletonRow: { flexDirection: 'row', gap: 16, overflow: 'hidden' },
  skeletonCard: { marginRight: 4 },

  // ---------- EMPTY ----------
  emptyContainer: { alignItems: 'center', paddingVertical: 64 },
  emptyTitle: {
    fontSize: 18,
    fontFamily: theme.fonts.bold,
    color: theme.colors.text,
    marginTop: 12,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: theme.fonts.regular,
    color: theme.colors.textMuted,
    marginTop: 4,
    textAlign: 'center',
  },
  resetBtn: {
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.secondaryLight,
  },
  resetBtnText: {
    color: theme.colors.secondary,
    fontFamily: theme.fonts.semibold,
    fontSize: 14,
  },

  // ---------- CTA OWNER ----------
  ownerCTASection: {
    marginTop: 12,
    marginBottom: 4,
  },
  ownerCTACard: {
    backgroundColor: '#0B1120',
    borderRadius: 20,
    padding: 20,
    overflow: 'hidden',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
  },
  ownerCTAGlow: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(22, 163, 74, 0.22)',
    top: -100,
    right: -70,
  },
  ownerCTAGlow2: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(59, 130, 246, 0.12)',
    bottom: -80,
    left: -50,
  },
  ownerCTARow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  ownerCTAIconBox: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(22, 163, 74, 0.22)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  ownerCTATextBlock: { flex: 1 },
  ownerCTATagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 4,
  },
  ownerCTATag: {
    color: '#4ADE80',
    fontSize: 10,
    fontFamily: theme.fonts.bold,
    letterSpacing: 1.2,
  },
  ownerCTATitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontFamily: theme.fonts.bold,
    marginBottom: 4,
  },
  ownerCTASubtitle: {
    color: '#94A3B8',
    fontSize: 13,
    fontFamily: theme.fonts.regular,
    lineHeight: 18,
  },
  ownerCTAButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: theme.colors.secondary,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 12,
    shadowColor: '#16A34A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  },
  ownerCTAButtonMobile: {
    alignSelf: 'stretch',
    justifyContent: 'center',
    marginTop: 16,
  },
  ownerCTAButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: theme.fonts.bold,
  },
});