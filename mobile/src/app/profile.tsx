import {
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
import { theme } from '../theme';
import { Card } from '../components/ui/Card';

const LOGO_ICON = require('../../assets/images/logo-icon.png');

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === 'web' && width >= 900;

  if (!user) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Vous devez être connecté.</Text>
      </View>
    );
  }

  const roleMeta: Record<
    string,
    {
      label: string;
      bg: string;
      text: string;
      icon: keyof typeof Ionicons.glyphMap;
      desc: string;
    }
  > = {
    client: {
      label: 'Client',
      bg: '#DBEAFE',
      text: '#2563EB',
      icon: 'person-outline',
      desc: 'Réservez des terrains et suivez vos réservations.',
    },
    owner: {
      label: 'Propriétaire',
      bg: theme.colors.secondaryLight,
      text: theme.colors.secondary,
      icon: 'football-outline',
      desc: 'Gérez vos terrains, horaires et demandes reçues.',
    },
    admin: {
      label: 'Administrateur',
      bg: '#F3E8FF',
      text: '#7C3AED',
      icon: 'shield-checkmark-outline',
      desc: 'Supervisez la plateforme, les terrains et les comptes.',
    },
  };

  const meta = roleMeta[user.role] || roleMeta.client;
  const phone = (user as any).phone || 'Non renseigné';
  const initial = user.name ? user.name.charAt(0).toUpperCase() : '?';

  const quickActions =
    user.role === 'owner'
      ? [
          { label: 'Tableau de bord', icon: 'stats-chart-outline' as const, path: '/owner-dashboard' },
          { label: 'Mes terrains', icon: 'football-outline' as const, path: '/my-terrains' },
          { label: 'Demandes reçues', icon: 'list-outline' as const, path: '/owner-reservations' },
        ]
      : user.role === 'admin'
      ? [
          { label: 'Tableau de bord', icon: 'stats-chart-outline' as const, path: '/admin-dashboard' },
          { label: 'Gestion terrains', icon: 'shield-checkmark-outline' as const, path: '/admin-terrains' },
          { label: 'Utilisateurs', icon: 'people-outline' as const, path: '/admin-users' },
        ]
      : [
          { label: 'Mes réservations', icon: 'calendar-outline' as const, path: '/mes-reservations' },
          { label: 'Découvrir les terrains', icon: 'search-outline' as const, path: '/' },
        ];

  return (
    <View style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 48 }}
      >
        {/* ---------- BANNIÈRE PLEINE LARGEUR ---------- */}
        <View style={styles.profileHeader}>
          <View style={styles.profileHeaderGlowTop} pointerEvents="none" />
          <View style={styles.profileHeaderGlowBottom} pointerEvents="none" />

          <View
            style={[
              styles.profileHeaderInner,
              isDesktop && styles.profileHeaderInnerDesktop,
            ]}
          >
            {/* Bloc marque — logo à gauche */}
            <TouchableOpacity
              style={styles.profileHeaderBrand}
              onPress={() => router.push('/')}
              activeOpacity={0.85}
            >
              <View style={styles.profileHeaderLogoBox}>
                <Image
                  source={LOGO_ICON}
                  style={styles.profileHeaderLogo}
                  resizeMode="cover"
                />
              </View>
              <View>
                <View style={styles.profileHeaderBrandNameRow}>
                  <Text style={styles.profileHeaderFoot}>FOOT</Text>
                  <Text style={styles.profileHeaderBook}>BOOK</Text>
                </View>
                <Text style={styles.profileHeaderTagline}>TERRAINS DE FOOT</Text>
              </View>
            </TouchableOpacity>

            <Text style={styles.profileHeaderTitle}>Mon profil</Text>

            <View style={styles.profileHeaderTagRow}>
              <Ionicons name="sparkles-outline" size={13} color="#4ADE80" />
              <Text style={styles.profileHeaderTag}>VOTRE ESPACE PERSONNEL</Text>
            </View>
          </View>
        </View>

        {/* ---------- CONTENU CENTRÉ ---------- */}
        <View style={[styles.content, isDesktop && styles.contentDesktop]}>
          {/* Carte profil */}
          <Card style={styles.profileCard}>
            <View style={styles.avatarWrapper}>
              <View style={styles.avatarRing}>
                <View style={styles.avatarInner}>
                  <Text style={styles.avatarText}>{initial}</Text>
                </View>
              </View>

              <View style={styles.avatarLogoBadge}>
                <Image source={LOGO_ICON} style={styles.avatarLogo} resizeMode="cover" />
              </View>
            </View>

            <Text style={styles.userName}>{user.name}</Text>

            <View style={styles.metaRow}>
              <View style={[styles.roleBadge, { backgroundColor: meta.bg }]}>
                <Ionicons name={meta.icon} size={14} color={meta.text} />
                <Text style={[styles.roleText, { color: meta.text }]}>{meta.label}</Text>
              </View>

              <View style={styles.activeBadge}>
                <View style={styles.activeDot} />
                <Text style={styles.activeText}>Compte actif</Text>
              </View>
            </View>

            <Text style={styles.roleDesc}>{meta.desc}</Text>
          </Card>

          {/* Actions rapides */}
          <Text style={styles.sectionTitle}>Actions rapides</Text>
          <View style={styles.actionsGrid}>
            {quickActions.map((action) => (
              <TouchableOpacity
                key={action.path}
                style={styles.actionCard}
                activeOpacity={0.82}
                onPress={() => router.push(action.path as any)}
              >
                <View style={styles.actionIconBox}>
                  <Ionicons name={action.icon} size={20} color={theme.colors.primary} />
                </View>
                <Text style={styles.actionLabel} numberOfLines={1}>
                  {action.label}
                </Text>
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={theme.colors.textLight}
                />
              </TouchableOpacity>
            ))}
          </View>

          {/* Informations personnelles */}
          <Text style={styles.sectionTitle}>Informations personnelles</Text>
          <Card style={styles.infoCard}>
            <View style={styles.infoRow}>
              <View style={styles.iconContainer}>
                <Ionicons name="mail-outline" size={19} color={theme.colors.primary} />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Adresse email</Text>
                <Text style={styles.infoValue}>{user.email}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <View style={styles.iconContainer}>
                <Ionicons name="call-outline" size={19} color={theme.colors.primary} />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Numéro de téléphone</Text>
                <Text style={styles.infoValue}>{phone}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <View style={styles.iconContainer}>
                <Ionicons name="id-card-outline" size={19} color={theme.colors.primary} />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Identifiant</Text>
                <Text style={styles.infoValue}>#{user.id}</Text>
              </View>
            </View>
          </Card>

          {/* Déconnexion */}
          <TouchableOpacity
            style={styles.logoutBtn}
            onPress={logout}
            activeOpacity={0.8}
          >
            <Ionicons name="log-out-outline" size={19} color={theme.colors.danger} />
            <Text style={styles.logoutBtnText}>Se déconnecter</Text>
          </TouchableOpacity>

          {/* Footer marque */}
          <View style={styles.brandFooter}>
            <View style={styles.brandFooterIconBox}>
              <Image source={LOGO_ICON} style={styles.brandFooterIcon} resizeMode="cover" />
            </View>
            <Text style={styles.brandFooterText}>
              <Text style={styles.brandFooterFoot}>FOOT</Text>
              <Text style={styles.brandFooterBook}>BOOK</Text>
              {'  '}· Terrains de foot
            </Text>
          </View>
        </View>
      </ScrollView>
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
  errorText: {
    color: theme.colors.danger,
    fontSize: 16,
    fontFamily: theme.fonts.medium,
  },

  // ---------- BANNIÈRE (pleine largeur, comme home / terrain/[id]) ----------
  profileHeader: {
    backgroundColor: '#0B1120',
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 18,
  },
  profileHeaderInner: {
    paddingTop: Platform.OS === 'web' ? 44 : 64,
    paddingBottom: 28,
    paddingHorizontal: theme.spacing.md,
    width: '100%',
  },
  profileHeaderInnerDesktop: {
    maxWidth: 820,
    alignSelf: 'center',
    paddingHorizontal: theme.spacing.lg,
  },
  profileHeaderGlowTop: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(22, 163, 74, 0.18)',
    top: -120,
    right: -80,
  },
  profileHeaderGlowBottom: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(59, 130, 246, 0.12)',
    bottom: -100,
    left: -60,
  },
  profileHeaderBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    alignSelf: 'flex-start',
    marginBottom: 20,
  },
  profileHeaderLogoBox: {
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
  profileHeaderLogo: {
    width: '100%',
    height: '100%',
  },
  profileHeaderBrandNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileHeaderFoot: {
    fontSize: 18,
    fontFamily: theme.fonts.black,
    color: '#FFFFFF',
    letterSpacing: 1.2,
  },
  profileHeaderBook: {
    fontSize: 18,
    fontFamily: theme.fonts.black,
    color: '#4ADE80',
    letterSpacing: 1.2,
  },
  profileHeaderTagline: {
    fontSize: 9,
    fontFamily: theme.fonts.semibold,
    color: '#64748B',
    letterSpacing: 1.6,
    marginTop: 2,
  },
  profileHeaderTitle: {
    fontSize: 28,
    fontFamily: theme.fonts.bold,
    color: '#FFFFFF',
    marginBottom: 10,
  },
  profileHeaderTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  profileHeaderTag: {
    color: '#94A3B8',
    fontSize: 11,
    fontFamily: theme.fonts.bold,
    letterSpacing: 1.2,
  },

  // ---------- CONTENU (centré sous la bannière) ----------
  content: {
    paddingHorizontal: theme.spacing.md,
  },
  contentDesktop: {
    maxWidth: 820,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: theme.spacing.lg,
  },

  profileCard: {
    alignItems: 'center',
    paddingVertical: 28,
    paddingHorizontal: 18,
    marginBottom: 18,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 14,
  },
  avatarRing: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: theme.colors.secondaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: theme.colors.secondary,
  },
  avatarInner: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#0B1120',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 36,
    fontFamily: theme.fonts.black,
    color: '#FFFFFF',
  },
  avatarLogoBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: theme.colors.secondaryLight,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarLogo: { width: '100%', height: '100%' },
  userName: {
    fontSize: 24,
    fontFamily: theme.fonts.bold,
    color: theme.colors.text,
    marginBottom: 10,
    textAlign: 'center',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: theme.radius.full,
  },
  roleText: {
    fontSize: 12,
    fontFamily: theme.fonts.bold,
    textTransform: 'capitalize',
  },
  activeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: theme.colors.background,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: theme.radius.full,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  activeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.secondary,
  },
  activeText: {
    fontSize: 12,
    fontFamily: theme.fonts.semibold,
    color: theme.colors.textMuted,
  },
  roleDesc: {
    fontSize: 13,
    fontFamily: theme.fonts.regular,
    color: theme.colors.textMuted,
    textAlign: 'center',
    lineHeight: 19,
    maxWidth: 340,
  },

  sectionTitle: {
    fontSize: 16,
    fontFamily: theme.fonts.bold,
    color: theme.colors.text,
    marginBottom: 10,
    marginTop: 4,
  },

  actionsGrid: {
    gap: 8,
    marginBottom: 18,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  actionIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  actionLabel: {
    flex: 1,
    fontSize: 14,
    fontFamily: theme.fonts.semibold,
    color: theme.colors.text,
  },

  infoCard: {
    padding: 16,
    marginBottom: 18,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: theme.colors.secondaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    fontFamily: theme.fonts.medium,
    color: theme.colors.textMuted,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 15,
    fontFamily: theme.fonts.semibold,
    color: theme.colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border,
    marginVertical: 14,
  },

  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.35)',
    backgroundColor: '#FEF2F2',
    marginBottom: 24,
  },
  logoutBtnText: {
    color: theme.colors.danger,
    fontSize: 15,
    fontFamily: theme.fonts.bold,
  },

  brandFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    flexWrap: 'wrap',
  },
  brandFooterIconBox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  brandFooterIcon: { width: '100%', height: '100%' },
  brandFooterText: {
    fontSize: 12,
    fontFamily: theme.fonts.medium,
    color: theme.colors.textMuted,
  },
  brandFooterFoot: {
    fontFamily: theme.fonts.black,
    color: theme.colors.primary,
  },
  brandFooterBook: {
    fontFamily: theme.fonts.black,
    color: theme.colors.secondary,
  },
});