import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Image, ScrollView,
} from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';
import { useAuth } from '../../contexts/AuthContext';
import { useUI } from '../../contexts/UIContext';

const LOGO_ICON = require('../../../assets/images/logo-icon.png');

interface MenuItem {
  name: string;
  icon: keyof typeof Ionicons.glyphMap;
  path: string;
  roles?: string[];
}
interface MenuSection {
  title: string;
  items: MenuItem[];
}

export function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { closeSidebar } = useUI();

  const sections: MenuSection[] = [
    {
      title: 'Découvrir',
      items: [
        { name: 'Accueil', icon: 'home-outline', path: '/' },
        { name: 'Comment ça marche', icon: 'help-buoy-outline', path: '/how-it-works' },
        { name: 'Aide & Contact', icon: 'chatbubbles-outline', path: '/help' },
      ],
    },
    {
      title: 'Mon espace',
      items: [
        { name: 'Mes réservations', icon: 'calendar-outline', path: '/mes-reservations', roles: ['client'] },
        { name: 'Tableau de bord', icon: 'stats-chart-outline', path: '/owner-dashboard', roles: ['owner'] },
        { name: 'Mes terrains', icon: 'football-outline', path: '/my-terrains', roles: ['owner'] },
        { name: 'Demandes reçues', icon: 'list-outline', path: '/owner-reservations', roles: ['owner'] },
      ],
    },
    {
      title: 'Administration',
      items: [
        { name: 'Tableau de bord', icon: 'stats-chart-outline', path: '/admin-dashboard', roles: ['admin'] },
        { name: 'Gestion terrains', icon: 'shield-checkmark-outline', path: '/admin-terrains', roles: ['admin'] },
        { name: 'Utilisateurs', icon: 'people-outline', path: '/admin-users', roles: ['admin'] },
      ],
    },
    {
      title: 'Compte',
      items: [{ name: 'Mon profil', icon: 'person-outline', path: '/profile' }],
    },
  ];

  const visibleSections = sections
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => {
        if (!item.roles) return true;
        return user && item.roles.includes(user.role);
      }),
    }))
    .filter((section) => section.items.length > 0);

  const roleLabels: Record<string, string> = {
    client: 'Client',
    owner: 'Propriétaire',
    admin: 'Administrateur',
  };
  const roleColors: Record<string, { bg: string; text: string }> = {
    client: { bg: 'rgba(59, 130, 246, 0.2)', text: '#60A5FA' },
    owner: { bg: 'rgba(22, 163, 74, 0.2)', text: '#4ADE80' },
    admin: { bg: 'rgba(168, 85, 247, 0.2)', text: '#C084FC' },
  };

  return (
    <View style={styles.container}>
      <View style={styles.glowTop} pointerEvents="none" />
      <View style={styles.glowBottom} pointerEvents="none" />

      {/* --- Marque + bouton fermer (facultatif) --- */}
      <View style={styles.brandRow}>
        <TouchableOpacity
          style={styles.brandContainer}
          onPress={() => router.push('/')}
          activeOpacity={0.8}
        >
          <View style={styles.brandIconBox}>
            <Image source={LOGO_ICON} style={styles.brandLogo} resizeMode="cover" />
          </View>
          <View>
            <View style={styles.brandNameRow}>
              <Text style={styles.brandNameWhite}>FOOT</Text>
              <Text style={styles.brandNameGreen}>BOOK</Text>
            </View>
            <Text style={styles.brandTagline}>TERRAINS DE FOOT</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.closeBtn}
          onPress={closeSidebar}
          activeOpacity={0.75}
        >
          <Ionicons name="close" size={18} color="#94A3B8" />
        </TouchableOpacity>
      </View>

      {/* --- MENU DÉFILABLE --- */}
      <ScrollView
        style={styles.menuWrapper}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 12 }}
      >
        {visibleSections.map((section, idx) => (
          <View key={section.title} style={[styles.section, idx > 0 && styles.sectionSpaced]}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            {section.items.map((item) => {
              const isActive = pathname === item.path;
              return (
                <TouchableOpacity
                  key={item.path}
                  style={[styles.menuItem, isActive && styles.menuItemActive]}
                  onPress={() => router.push(item.path as any)} // ⬅️ plus de closeSidebar() ici
                  activeOpacity={0.7}
                >
                  {isActive && <View style={styles.activeBar} />}
                  <View style={[styles.iconWrapper, isActive && styles.iconWrapperActive]}>
                    <Ionicons
                      name={item.icon}
                      size={19}
                      color={isActive ? '#4ADE80' : '#94A3B8'}
                    />
                  </View>
                  <Text style={[styles.menuText, isActive && styles.menuTextActive]}>
                    {item.name}
                  </Text>
                  {isActive && (
                    <Ionicons name="chevron-forward" size={16} color="#4ADE80" />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </ScrollView>

      {/* --- Pied --- */}
      {user ? (
        <View style={styles.userCard}>
          <View style={styles.userTopRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{user.name.charAt(0).toUpperCase()}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.userName} numberOfLines={1}>{user.name}</Text>
              <View
                style={[
                  styles.roleBadge,
                  { backgroundColor: roleColors[user.role]?.bg || 'rgba(148,163,184,0.2)' },
                ]}
              >
                <Text
                  style={[
                    styles.roleText,
                    { color: roleColors[user.role]?.text || '#CBD5E1' },
                  ]}
                >
                  {roleLabels[user.role] || user.role}
                </Text>
              </View>
            </View>
          </View>
          <TouchableOpacity onPress={logout} style={styles.logoutButton} activeOpacity={0.75}>
            <Ionicons name="log-out-outline" size={17} color="#FCA5A5" />
            <Text style={styles.logoutText}>Déconnexion</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.ctaCard}>
          <View style={styles.ctaIconCircle}>
            <Ionicons name="calendar-outline" size={20} color="#4ADE80" />
          </View>
          <Text style={styles.ctaTitle}>Prêt à jouer ?</Text>
          <Text style={styles.ctaSubtitle}>
            Connectez-vous pour réserver votre terrain.
          </Text>
          <TouchableOpacity
            style={styles.loginBtn}
            onPress={() => router.push('/login')}
            activeOpacity={0.85}
          >
            <Ionicons name="log-in-outline" size={18} color="#FFFFFF" />
            <Text style={styles.loginBtnText}>Se connecter</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.registerLink}
            onPress={() => router.push('/register')}
            activeOpacity={0.7}
          >
            <Text style={styles.registerLinkText}>Créer un compte</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  // ✅ Plus de position absolue : colonne normale
  container: {
    width: 268,
    height: '100%',
    backgroundColor: '#0B1120',
    borderRightWidth: 1,
    borderRightColor: '#1E293B',
    paddingVertical: theme.spacing.lg,
    paddingHorizontal: theme.spacing.md,
    overflow: 'hidden',
  },
  glowTop: {
    position: 'absolute',
    width: 220, height: 220, borderRadius: 110,
    backgroundColor: 'rgba(22, 163, 74, 0.08)',
    top: -110, right: -80,
  },
  glowBottom: {
    position: 'absolute',
    width: 180, height: 180, borderRadius: 90,
    backgroundColor: 'rgba(59, 130, 246, 0.06)',
    bottom: -80, left: -60,
  },

  brandRow: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 18, flexShrink: 0,
  },
  brandContainer: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  brandIconBox: {
    width: 44, height: 44, borderRadius: 12, overflow: 'hidden',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)', backgroundColor: '#0B1120',
  },
  brandLogo: { width: '100%', height: '100%' },
  brandNameRow: { flexDirection: 'row', alignItems: 'center' },
  brandNameWhite: {
    fontSize: 18, fontFamily: theme.fonts.black, color: '#FFFFFF', letterSpacing: 1.2,
  },
  brandNameGreen: {
    fontSize: 18, fontFamily: theme.fonts.black, color: '#4ADE80', letterSpacing: 1.2,
  },
  brandTagline: {
    fontSize: 9, fontFamily: theme.fonts.semibold, color: '#64748B',
    letterSpacing: 1.6, marginTop: 2,
  },
  closeBtn: {
    width: 32, height: 32, borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center', alignItems: 'center', marginLeft: 8,
  },

  menuWrapper: { flex: 1, overflow: 'hidden' },
  section: { marginBottom: 2 },
  sectionSpaced: { marginTop: 12 },
  sectionTitle: {
    fontSize: 10, fontFamily: theme.fonts.bold, color: '#475569',
    letterSpacing: 1.4, textTransform: 'uppercase',
    marginBottom: 6, paddingHorizontal: 10,
  },
  menuItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 8, paddingHorizontal: 10,
    borderRadius: 12, marginBottom: 4, position: 'relative',
  },
  menuItemActive: {
    backgroundColor: 'rgba(22, 163, 74, 0.14)',
    borderWidth: 1, borderColor: 'rgba(22, 163, 74, 0.28)',
  },
  activeBar: {
    position: 'absolute', left: -1, top: 8, bottom: 8, width: 3,
    borderRadius: 2, backgroundColor: '#4ADE80',
  },
  iconWrapper: {
    width: 30, height: 30, borderRadius: 8,
    justifyContent: 'center', alignItems: 'center',
    marginRight: 10, backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  iconWrapperActive: { backgroundColor: 'rgba(22, 163, 74, 0.2)' },
  menuText: { fontSize: 14, fontFamily: theme.fonts.medium, color: '#94A3B8', flex: 1 },
  menuTextActive: { color: '#FFFFFF', fontFamily: theme.fonts.semibold },

  userCard: {
    flexShrink: 0,
    backgroundColor: 'rgba(30, 41, 59, 0.92)',
    borderRadius: 16, borderWidth: 1, borderColor: '#1E293B',
    padding: 12, marginTop: 10,
  },
  userTopRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  avatar: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: theme.colors.secondary,
    justifyContent: 'center', alignItems: 'center',
  },
  avatarText: { color: '#FFFFFF', fontSize: 15, fontFamily: theme.fonts.bold },
  userName: { fontSize: 13, fontFamily: theme.fonts.bold, color: '#FFFFFF' },
  roleBadge: {
    alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2,
    borderRadius: 99, marginTop: 3,
  },
  roleText: {
    fontSize: 9, fontFamily: theme.fonts.bold,
    textTransform: 'uppercase', letterSpacing: 0.5,
  },
  logoutButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 8, borderRadius: 10,
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 1, borderColor: 'rgba(239, 68, 68, 0.25)',
  },
  logoutText: { color: '#FCA5A5', fontSize: 12, fontFamily: theme.fonts.semibold },

  ctaCard: {
    flexShrink: 0,
    backgroundColor: 'rgba(30, 41, 59, 0.92)',
    borderRadius: 16, borderWidth: 1, borderColor: '#1E293B',
    padding: 14, marginTop: 10, alignItems: 'center',
  },
  ctaIconCircle: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: 'rgba(22, 163, 74, 0.18)',
    justifyContent: 'center', alignItems: 'center', marginBottom: 8,
  },
  ctaTitle: { color: '#FFFFFF', fontSize: 14, fontFamily: theme.fonts.bold, marginBottom: 4 },
  ctaSubtitle: {
    color: '#94A3B8', fontSize: 12, fontFamily: theme.fonts.regular,
    textAlign: 'center', lineHeight: 16, marginBottom: 12,
  },
  loginBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, backgroundColor: theme.colors.secondary,
    width: '100%', paddingVertical: 11, borderRadius: 10,
  },
  loginBtnText: { color: '#FFFFFF', fontSize: 13, fontFamily: theme.fonts.bold },
  registerLink: { marginTop: 8, paddingVertical: 4 },
  registerLinkText: {
    color: '#94A3B8', fontSize: 12, fontFamily: theme.fonts.medium,
    textDecorationLine: 'underline',
  },
});