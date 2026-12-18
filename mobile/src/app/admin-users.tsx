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
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { API_URL } from '../services/api';
import { theme } from '../theme';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

const LOGO_ICON = require('../../assets/images/logo-icon.png');

interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: 'client' | 'owner' | 'admin';
  is_active: number;
}

type RoleFilter = 'all' | 'client' | 'owner' | 'admin';

const roleLabels: Record<string, string> = {
  client: 'Client',
  owner: 'Propriétaire',
  admin: 'Admin',
};

const roleColors: Record<string, { bg: string; text: string }> = {
  client: { bg: '#DBEAFE', text: '#2563EB' },
  owner: { bg: '#DCFCE7', text: '#16A34A' },
  admin: { bg: '#F3E8FF', text: '#7C3AED' },
};

export default function AdminUsersScreen() {
  const { user, token } = useAuth();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === 'web' && width >= 900;

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<RoleFilter>('all');

  useEffect(() => {
    if (!token || user?.role !== 'admin') {
      router.replace('/');
      return;
    }
    loadUsers();
  }, [token, user]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/api/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Erreur de chargement');
      setUsers(data);
      setError('');
    } catch (err: any) {
      setError(err.message || 'Erreur de chargement.');
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = async (id: number, currentlyActive: number) => {
    const newStatus = currentlyActive ? 0 : 1;
    try {
      const response = await fetch(`${API_URL}/api/users/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ is_active: newStatus }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      alert(data.message);
      loadUsers();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const filteredUsers =
    filter === 'all' ? users : users.filter((u) => u.role === filter);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  const filters: { key: RoleFilter; label: string }[] = [
    { key: 'all', label: 'Tous' },
    { key: 'client', label: 'Clients' },
    { key: 'owner', label: 'Propriétaires' },
    { key: 'admin', label: 'Admins' },
  ];

  return (
    <View style={styles.screen}>
      <FlatList
        data={filteredUsers}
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
                <Text style={styles.headerTitle}>Gestion des utilisateurs</Text>

                <View style={styles.headerTagRow}>
                  <Ionicons name="sparkles-outline" size={13} color="#C084FC" />
                  <Text style={styles.headerTag}>GÉREZ LES COMPTES</Text>
                </View>
              </View>
            </View>

            {/* ---------- CONTENU CENTRÉ ---------- */}
            <View style={[styles.content, isDesktop && styles.contentDesktop]}>
              {/* Filtres par rôle */}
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
        renderItem={({ item }) => {
          const roleColor = roleColors[item.role] || roleColors.client;
          const isActive = item.is_active === 1;
          return (
            <View style={[styles.itemWrapper, isDesktop && styles.itemWrapperDesktop]}>
              <Card style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                      {item.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View style={{ flex: 1, marginLeft: theme.spacing.md }}>
                    <Text style={styles.userName} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <Text style={styles.userEmail} numberOfLines={1}>
                      {item.email}
                    </Text>
                  </View>
                  <View
                    style={[styles.roleBadge, { backgroundColor: roleColor.bg }]}
                  >
                    <Text style={[styles.roleText, { color: roleColor.text }]}>
                      {roleLabels[item.role]}
                    </Text>
                  </View>
                </View>

                <View style={styles.infoRow}>
                  <Ionicons
                    name="call-outline"
                    size={14}
                    color={theme.colors.textMuted}
                  />
                  <Text style={styles.infoText}>{item.phone}</Text>
                </View>

                <View style={styles.statusRow}>
                  <View style={styles.statusIndicator}>
                    <View
                      style={[
                        styles.dot,
                        {
                          backgroundColor: isActive
                            ? theme.colors.secondary
                            : theme.colors.danger,
                        },
                      ]}
                    />
                    <Text style={styles.statusText}>
                      {isActive ? 'Compte actif' : 'Compte désactivé'}
                    </Text>
                  </View>

                  {item.role !== 'admin' && (
                    <Button
                      title={isActive ? 'Désactiver' : 'Activer'}
                      variant={isActive ? 'danger' : 'secondary'}
                      iconName={
                        isActive
                          ? 'close-circle-outline'
                          : 'checkmark-circle-outline'
                      }
                      onPress={() => toggleStatus(item.id, item.is_active)}
                      style={styles.actionBtn}
                    />
                  )}
                </View>
              </Card>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons
              name="people-outline"
              size={48}
              color={theme.colors.textLight}
            />
            <Text style={styles.emptyText}>
              Aucun utilisateur dans cette catégorie.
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

  // ---------- BANNIÈRE (style admin) ----------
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

  // ---------- CARTE UTILISATEUR ----------
  card: {
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#FFF',
    fontFamily: theme.fonts.bold,
    fontSize: 18,
  },
  userName: {
    fontSize: 16,
    fontFamily: theme.fonts.bold,
    color: theme.colors.text,
  },
  userEmail: {
    fontSize: 13,
    fontFamily: theme.fonts.regular,
    color: theme.colors.textMuted,
    marginTop: 2,
  },
  roleBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: theme.radius.full,
  },
  roleText: {
    fontSize: 12,
    fontFamily: theme.fonts.bold,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  infoText: {
    fontSize: 14,
    fontFamily: theme.fonts.medium,
    color: theme.colors.textMuted,
    marginLeft: 8,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  statusText: {
    fontSize: 13,
    fontFamily: theme.fonts.semibold,
    color: theme.colors.text,
  },
  actionBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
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