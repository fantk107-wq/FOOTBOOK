import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';
import { useAuth } from '../../contexts/AuthContext';

interface NavItem {
  name: string;
  icon: keyof typeof Ionicons.glyphMap;
  path: string;
}

export function BottomNav() {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useAuth();

  let items: NavItem[] = [];

  if (!user) {
    items = [
      { name: 'Accueil', icon: 'home', path: '/' },
      { name: 'Découvrir', icon: 'help-buoy', path: '/how-it-works' },
      { name: 'Aide', icon: 'chatbubbles', path: '/help' },
      { name: 'Connexion', icon: 'log-in', path: '/login' },
    ];
  } else if (user.role === 'client') {
    items = [
      { name: 'Accueil', icon: 'home', path: '/' },
      { name: 'Réservations', icon: 'calendar', path: '/mes-reservations' },
      { name: 'Aide', icon: 'chatbubbles', path: '/help' },
      { name: 'Profil', icon: 'person', path: '/profile' },
    ];
  } else if (user.role === 'owner') {
    items = [
      { name: 'Accueil', icon: 'home', path: '/' },
      { name: 'Dashboard', icon: 'stats-chart', path: '/owner-dashboard' },
      { name: 'Terrains', icon: 'football', path: '/my-terrains' },
      { name: 'Profil', icon: 'person', path: '/profile' },
    ];
  } else {
    items = [
      { name: 'Accueil', icon: 'home', path: '/' },
      { name: 'Dashboard', icon: 'stats-chart', path: '/admin-dashboard' },
      { name: 'Terrains', icon: 'shield', path: '/admin-terrains' },
      { name: 'Profil', icon: 'person', path: '/profile' },
    ];
  }

  return (
    <View style={styles.container}>
      {items.map((item) => {
        const isActive =
          pathname === item.path ||
          (item.path === '/' && pathname === '') ||
          (item.path !== '/' && pathname.startsWith(item.path));

        return (
          <TouchableOpacity
            key={item.path}
            style={styles.item}
            activeOpacity={0.75}
            onPress={() => router.push(item.path as any)}
          >
            <View style={[styles.iconWrap, isActive && styles.iconWrapActive]}>
              <Ionicons
                name={item.icon as any}
                size={22}
                color={isActive ? theme.colors.primary : theme.colors.textMuted}
              />
            </View>
            <Text style={[styles.label, isActive && styles.labelActive]} numberOfLines={1}>
              {item.name}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingTop: 10,
    paddingBottom: Platform.OS === 'ios' ? 26 : 14,
    paddingHorizontal: 8,
    // Sécurité sur le web si jamais il apparaît
    width: '100%',
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  iconWrapActive: {
    backgroundColor: theme.colors.secondaryLight,
  },
  label: {
    fontSize: 10,
    fontFamily: theme.fonts.semibold,
    color: theme.colors.textMuted,
  },
  labelActive: {
    color: theme.colors.primary,
  },
});