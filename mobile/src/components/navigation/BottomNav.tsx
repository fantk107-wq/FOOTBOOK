import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';
import { useAuth } from '../../contexts/AuthContext';

export function BottomNav() {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useAuth();

  // Si l'utilisateur n'est pas connecté, on affiche Accueil + Connexion
const menuItems = user
  ? [
      { name: 'Accueil', icon: 'home', path: '/' },
      ...(user.role === 'client' ? [{ name: 'Réservations', icon: 'calendar', path: '/mes-reservations' }] : []),
      ...(user.role === 'owner' ? [
        { name: 'Terrains', icon: 'football', path: '/my-terrains' },
        { name: 'Demandes', icon: 'list', path: '/owner-reservations' }
      ] : []),
      ...(user.role === 'admin' ? [
        { name: 'Dashboard', icon: 'stats-chart', path: '/admin-dashboard' },
        { name: 'Terrains', icon: 'shield', path: '/admin-terrains' }
      ] : []),
      { name: 'Profil', icon: 'person', path: '/profile' },
    ].slice(0, 4)
  : [
      { name: 'Accueil', icon: 'home', path: '/' },
      { name: 'Connexion', icon: 'log-in', path: '/login' },
    ];

  return (
    <View style={styles.container}>
      {menuItems.map((item) => {
        const isActive = pathname === item.path;
        return (
          <TouchableOpacity
            key={item.name}
            style={styles.menuItem}
            onPress={() => router.push(item.path as any)}
          >
            <Ionicons 
              name={isActive ? item.icon as any : `${item.icon}-outline` as any} 
              size={24} 
              color={isActive ? theme.colors.primary : theme.colors.textMuted} 
            />
            <Text style={[styles.menuText, isActive && styles.menuTextActive]}>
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
    backgroundColor: theme.colors.surface,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingBottom: 20,
    paddingTop: 12,
    justifyContent: 'space-around',
  },
  menuItem: {
    alignItems: 'center',
    padding: 8,
  },
  menuText: {
    fontSize: 10,
    marginTop: 4,
    color: theme.colors.textMuted,
    fontWeight: '600',
  },
  menuTextActive: {
    color: theme.colors.primary,
    fontWeight: 'bold',
  },
});