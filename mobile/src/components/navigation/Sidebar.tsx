import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';
import { useAuth } from '../../contexts/AuthContext';

export function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuth();

const menuItems = [
  { name: 'Accueil', icon: 'home-outline', path: '/' },
  { name: 'Mon profil', icon: 'person-outline', path: '/profile', roles: ['client', 'owner', 'admin'] },
  { name: 'Tableau de bord', icon: 'stats-chart-outline', path: '/owner-dashboard', roles: ['owner'] },
  { name: 'Tableau de bord', icon: 'stats-chart-outline', path: '/admin-dashboard', roles: ['admin'] },
  { name: 'Mes terrains', icon: 'football-outline', path: '/my-terrains', roles: ['owner'] },
  { name: 'Demandes reçues', icon: 'list-outline', path: '/owner-reservations', roles: ['owner'] },
  { name: 'Gestion terrains', icon: 'shield-checkmark-outline', path: '/admin-terrains', roles: ['admin'] },
  { name: 'Mes réservations', icon: 'calendar-outline', path: '/mes-reservations', roles: ['client'] },
  { name: 'Utilisateurs', icon: 'people-outline', path: '/admin-users', roles: ['admin'] },
];

  const filteredMenu = menuItems.filter(item => {
    if (!item.roles) return true;
    return user && item.roles.includes(user.role);
  });

  return (
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        <Text style={styles.logo}>FOOTBOOK</Text>
      </View>

      <View style={styles.menuContainer}>
        {filteredMenu.map((item) => {
          const isActive = pathname === item.path;
          return (
            <TouchableOpacity
              key={item.name}
              style={[styles.menuItem, isActive && styles.menuItemActive]}
              onPress={() => router.push(item.path as any)}
            >
              <Ionicons 
                name={item.icon as any} 
                size={22} 
                color={isActive ? theme.colors.secondary : theme.colors.textMuted} 
              />
              <Text style={[styles.menuText, isActive && styles.menuTextActive]}>
                {item.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* --- PIED DE LA SIDEBAR --- */}
      {user ? (
        <View style={styles.footer}>
          <View style={styles.userInfo}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{user.name.charAt(0).toUpperCase()}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.userName} numberOfLines={1}>{user.name}</Text>
              <Text style={styles.userRole}>{user.role}</Text>
            </View>
          </View>
          <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
            <Ionicons name="log-out-outline" size={22} color={theme.colors.danger} />
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity 
          style={styles.loginBtn} 
          onPress={() => router.push('/login')}
        >
          <Ionicons name="log-in-outline" size={20} color="#FFF" />
          <Text style={styles.loginBtnText}>Se connecter</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 260,
    backgroundColor: theme.colors.surface,
    borderRightWidth: 1,
    borderRightColor: theme.colors.border,
    paddingVertical: theme.spacing.lg,
    paddingHorizontal: theme.spacing.md,
    height: '100%',
  },
  logoContainer: {
    marginBottom: 40,
    paddingHorizontal: theme.spacing.sm,
  },
  logo: {
    fontSize: 24,
    fontWeight: '900',
    color: theme.colors.primary,
    letterSpacing: 1,
  },
  menuContainer: {
    flex: 1,
    gap: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: theme.radius.md,
  },
  menuItemActive: {
    backgroundColor: theme.colors.secondaryLight,
  },
  menuText: {
    marginLeft: 12,
    fontSize: 15,
    fontWeight: '500',
    color: theme.colors.textMuted,
  },
  menuTextActive: {
    color: theme.colors.text,
    fontWeight: 'bold',
  },
  footer: {
    marginTop: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  userName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  userRole: {
    fontSize: 12,
    color: theme.colors.textMuted,
    textTransform: 'capitalize',
  },
  logoutBtn: {
    padding: 8,
    backgroundColor: '#FEE2E2',
    borderRadius: theme.radius.sm,
  },
  loginBtn: {
    marginTop: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primary,
    paddingVertical: 14,
    borderRadius: theme.radius.md,
    gap: 8,
  },
  loginBtnText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
});