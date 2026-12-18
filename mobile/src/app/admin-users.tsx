import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';
import { API_URL } from '../services/api';
import { theme } from '../theme';
import { Header } from '../components/ui/Header';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Ionicons } from '@expo/vector-icons';
import { useToast } from '../contexts/ToastContext';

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
  const { showToast } = useToast();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === 'web' && width >= 768;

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
      showToast(data.message, 'success');
      loadUsers();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const filteredUsers = filter === 'all' ? users : users.filter(u => u.role === filter);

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
    <View style={styles.container}>
      <View style={[styles.contentWrapper, isDesktop && styles.contentWrapperDesktop]}>
        <Header title="Gestion des utilisateurs" showBackButton={false} />

        <View style={styles.filterContainer}>
          {filters.map(f => (
            <TouchableOpacity
              key={f.key}
              style={[styles.filterBtn, filter === f.key && styles.filterBtnActive]}
              onPress={() => setFilter(f.key)}
            >
              <Text style={[styles.filterText, filter === f.key && styles.filterTextActive]}>
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <FlatList
          data={filteredUsers}
          keyExtractor={item => item.id.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 40 }}
          renderItem={({ item }) => {
            const roleColor = roleColors[item.role] || roleColors.client;
            const isActive = item.is_active === 1;
            return (
              <Card style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{item.name.charAt(0).toUpperCase()}</Text>
                  </View>
                  <View style={{ flex: 1, marginLeft: theme.spacing.md }}>
                    <Text style={styles.userName} numberOfLines={1}>{item.name}</Text>
                    <Text style={styles.userEmail} numberOfLines={1}>{item.email}</Text>
                  </View>
                  <View style={[styles.roleBadge, { backgroundColor: roleColor.bg }]}>
                    <Text style={[styles.roleText, { color: roleColor.text }]}>
                      {roleLabels[item.role]}
                    </Text>
                  </View>
                </View>

                <View style={styles.infoRow}>
                  <Ionicons name="call-outline" size={14} color={theme.colors.textMuted} />
                  <Text style={styles.infoText}>{item.phone}</Text>
                </View>

                <View style={styles.statusRow}>
                  <View style={styles.statusIndicator}>
                    <View style={[styles.dot, { backgroundColor: isActive ? theme.colors.secondary : theme.colors.danger }]} />
                    <Text style={styles.statusText}>
                      {isActive ? 'Compte actif' : 'Compte désactivé'}
                    </Text>
                  </View>

                  {item.role !== 'admin' && (
                    <Button
                      title={isActive ? 'Désactiver' : 'Activer'}
                      variant={isActive ? 'danger' : 'secondary'}
                      iconName={isActive ? 'close-circle-outline' : 'checkmark-circle-outline'}
                      onPress={() => toggleStatus(item.id, item.is_active)}
                      style={styles.actionBtn}
                    />
                  )}
                </View>
              </Card>
            );
          }}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="people-outline" size={48} color={theme.colors.textLight} />
              <Text style={styles.emptyText}>Aucun utilisateur dans cette catégorie.</Text>
            </View>
          }
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background, alignItems: 'center' },
  contentWrapper: { flex: 1, width: '100%', paddingTop: 40, paddingHorizontal: theme.spacing.md },
  contentWrapperDesktop: { maxWidth: 800, paddingTop: theme.spacing.lg },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  errorText: { color: theme.colors.danger, marginBottom: theme.spacing.md },
  filterContainer: { flexDirection: 'row', gap: theme.spacing.sm, marginBottom: theme.spacing.md, flexWrap: 'wrap' },
  filterBtn: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: theme.radius.full, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border },
  filterBtnActive: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
  filterText: { fontSize: 13, fontWeight: '600', color: theme.colors.textMuted },
  filterTextActive: { color: '#FFF' },
  card: { padding: theme.spacing.lg, marginBottom: theme.spacing.md },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: theme.spacing.md },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: theme.colors.primary, justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: '#FFF', fontWeight: 'bold', fontSize: 18 },
  userName: { fontSize: 16, fontWeight: 'bold', color: theme.colors.text },
  userEmail: { fontSize: 13, color: theme.colors.textMuted, marginTop: 2 },
  roleBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: theme.radius.full },
  roleText: { fontSize: 12, fontWeight: 'bold' },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: theme.spacing.sm },
  infoText: { fontSize: 14, color: theme.colors.textMuted, marginLeft: 8 },
  statusRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: theme.spacing.md, borderTopWidth: 1, borderTopColor: theme.colors.border },
  statusIndicator: { flexDirection: 'row', alignItems: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
  statusText: { fontSize: 13, color: theme.colors.text, fontWeight: '600' },
  actionBtn: { paddingVertical: 8, paddingHorizontal: 12 },
  emptyContainer: { alignItems: 'center', marginTop: 60 },
  emptyText: { textAlign: 'center', color: theme.colors.textMuted, marginTop: theme.spacing.md, fontSize: 16 },
});