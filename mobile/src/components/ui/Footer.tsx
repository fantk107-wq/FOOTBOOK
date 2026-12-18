import {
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
import { theme } from '../../theme';

const LOGO_ICON = require('../../../assets/images/logo-icon.png');

export function Footer() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === 'web' && width >= 900;

  return (
    <View style={styles.container}>
      <View style={styles.glow1} pointerEvents="none" />
      <View style={styles.glow2} pointerEvents="none" />

      <View style={[styles.inner, isDesktop && styles.innerDesktop]}>
        {/* ---------- COLONNES ---------- */}
        <View style={[styles.columns, !isDesktop && styles.columnsMobile]}>
          {/* Colonne 1 : Marque */}
          <View style={styles.brandCol}>
            <TouchableOpacity
              style={styles.brandRow}
              onPress={() => router.push('/')}
              activeOpacity={0.85}
            >
              <View style={styles.logoBox}>
                <Image source={LOGO_ICON} style={styles.logo} resizeMode="cover" />
              </View>
              <View>
                <View style={styles.brandNameRow}>
                  <Text style={styles.foot}>FOOT</Text>
                  <Text style={styles.book}>BOOK</Text>
                </View>
                <Text style={styles.tagline}>TERRAINS DE FOOT</Text>
              </View>
            </TouchableOpacity>

            <Text style={styles.brandDesc}>
              La plateforme malgache pour réserver votre terrain de football en quelques clics à Itaosy et alentours.
            </Text>

            <View style={styles.socialRow}>
              <TouchableOpacity style={styles.socialBtn} activeOpacity={0.7}>
                <Ionicons name="logo-facebook" size={17} color="#94A3B8" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.socialBtn} activeOpacity={0.7}>
                <Ionicons name="logo-instagram" size={17} color="#94A3B8" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.socialBtn} activeOpacity={0.7}>
                <Ionicons name="logo-whatsapp" size={17} color="#94A3B8" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Colonne 2 : Découvrir */}
          <View style={styles.linkCol}>
            <Text style={styles.colTitle}>Découvrir</Text>
            <TouchableOpacity onPress={() => router.push('/')} activeOpacity={0.7}>
              <Text style={styles.link}>Accueil</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/how-it-works')} activeOpacity={0.7}>
              <Text style={styles.link}>Comment ça marche</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/help')} activeOpacity={0.7}>
              <Text style={styles.link}>Aide & Contact</Text>
            </TouchableOpacity>
          </View>

          {/* Colonne 3 : Mon compte */}
          <View style={styles.linkCol}>
            <Text style={styles.colTitle}>Mon compte</Text>
            <TouchableOpacity onPress={() => router.push('/login')} activeOpacity={0.7}>
              <Text style={styles.link}>Se connecter</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/register')} activeOpacity={0.7}>
              <Text style={styles.link}>Créer un compte</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/register')} activeOpacity={0.7}>
              <Text style={styles.link}>Devenir propriétaire</Text>
            </TouchableOpacity>
          </View>

          {/* Colonne 4 : Contact */}
          <View style={styles.linkCol}>
            <Text style={styles.colTitle}>Contact</Text>
            <View style={styles.contactRow}>
              <Ionicons name="mail-outline" size={14} color="#94A3B8" />
              <Text style={styles.contactText}>support@footbook.mg</Text>
            </View>
            <View style={styles.contactRow}>
              <Ionicons name="call-outline" size={14} color="#94A3B8" />
              <Text style={styles.contactText}>+261 34 00 000 00</Text>
            </View>
            <View style={styles.contactRow}>
              <Ionicons name="location-outline" size={14} color="#94A3B8" />
              <Text style={styles.contactText}>Itaosy, Madagascar</Text>
            </View>
          </View>
        </View>

        {/* ---------- BARRE DU BAS ---------- */}
        <View style={styles.bottomBar}>
          <Text style={styles.copyright}>
            © 2026 FootBook · Tous droits réservés
          </Text>
          <View style={styles.legalLinks}>
            <TouchableOpacity activeOpacity={0.7}>
              <Text style={styles.legalLink}>Confidentialité</Text>
            </TouchableOpacity>
            <Text style={styles.legalSep}>·</Text>
            <TouchableOpacity activeOpacity={0.7}>
              <Text style={styles.legalLink}>CGU</Text>
            </TouchableOpacity>
            <Text style={styles.legalSep}>·</Text>
            <TouchableOpacity activeOpacity={0.7}>
              <Text style={styles.legalLink}>Mentions légales</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#0B1120',
    paddingVertical: Platform.OS === 'web' ? 48 : 36,
    paddingHorizontal: theme.spacing.md,
    overflow: 'hidden',
    position: 'relative',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
  },
  glow1: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(22, 163, 74, 0.12)',
    top: -120,
    right: -80,
  },
  glow2: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(59, 130, 246, 0.08)',
    bottom: -100,
    left: -60,
  },
  inner: {
    width: '100%',
    alignSelf: 'center',
  },
  innerDesktop: {
    maxWidth: 1100,
  },

  // ---------- Colonnes ----------
  columns: {
    flexDirection: 'row',
    gap: 32,
    marginBottom: 32,
  },
  columnsMobile: {
    flexDirection: 'column',
    gap: 28,
  },
  brandCol: {
    flex: 1.4,
    minWidth: 200,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  logoBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    backgroundColor: '#0B1120',
  },
  logo: { width: '100%', height: '100%' },
  brandNameRow: { flexDirection: 'row', alignItems: 'center' },
  foot: {
    fontSize: 17,
    fontFamily: theme.fonts.black,
    color: '#FFFFFF',
    letterSpacing: 1.1,
  },
  book: {
    fontSize: 17,
    fontFamily: theme.fonts.black,
    color: '#4ADE80',
    letterSpacing: 1.1,
  },
  tagline: {
    fontSize: 8,
    fontFamily: theme.fonts.semibold,
    color: '#64748B',
    letterSpacing: 1.5,
    marginTop: 2,
  },
  brandDesc: {
    fontSize: 13,
    fontFamily: theme.fonts.regular,
    color: '#94A3B8',
    lineHeight: 19,
    marginBottom: 16,
    maxWidth: 280,
  },
  socialRow: {
    flexDirection: 'row',
    gap: 8,
  },
  socialBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  linkCol: {
    flex: 1,
    minWidth: 140,
  },
  colTitle: {
    fontSize: 11,
    fontFamily: theme.fonts.bold,
    color: '#4ADE80',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    marginBottom: 14,
  },
  link: {
    fontSize: 14,
    fontFamily: theme.fonts.medium,
    color: '#CBD5E1',
    marginBottom: 10,
  },

  // ---------- Contact ----------
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  contactText: {
    fontSize: 13,
    fontFamily: theme.fonts.medium,
    color: '#CBD5E1',
    flex: 1,
  },

  // ---------- Bottom bar ----------
  bottomBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
    flexWrap: 'wrap',
    gap: 10,
  },
  copyright: {
    fontSize: 12,
    fontFamily: theme.fonts.regular,
    color: '#64748B',
  },
  legalLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legalLink: {
    fontSize: 12,
    fontFamily: theme.fonts.medium,
    color: '#94A3B8',
  },
  legalSep: {
    fontSize: 12,
    color: '#475569',
  },
});