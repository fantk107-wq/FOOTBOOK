import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { API_URL } from '../services/api';
import { useRouter } from 'expo-router';

interface Terrain {
  id: number;
  name: string;
  location: string;
  type: string;
  status: string;
  owner_name: string;
}

export default function AdminTerrainsScreen() {
  const { user, token } = useAuth();
  const router = useRouter();
  const [terrains, setTerrains] = useState<Terrain[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token || user?.role !== 'admin') {
      router.replace('/');
      return;
    }
    loadTerrains();
  }, [token, user]);

  const loadTerrains = async () => {
    try {
      setLoading(true);
      // Utilisation de la nouvelle route admin qui renvoie TOUS les terrains
      const response = await fetch(`${API_URL}/api/terrains/admin/all`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      
      // On affiche tous les terrains, peu importe leur statut
      setTerrains(data);
    } catch (err: any) {
      setError(err.message || 'Erreur de chargement.');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: number, status: 'approved' | 'disabled') => {
    try {
      const response = await fetch(`${API_URL}/api/terrains/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      alert(data.message);
      loadTerrains(); // Recharger la liste
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2E7D32" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Espace Admin</Text>
      <Text style={styles.subtitle}>Gestion de tous les terrains</Text>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <FlatList
        data={terrains}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>{item.name}</Text>
              <View style={[styles.badge, 
                item.status === 'approved' ? styles.badgeApproved : 
                item.status === 'pending' ? styles.badgePending : styles.badgeDisabled
              ]}>
                <Text style={styles.badgeText}>{item.status}</Text>
              </View>
            </View>
            <Text style={styles.cardInfo}>📍 {item.location}</Text>
            <Text style={styles.cardInfo}>🏟️ {item.type}</Text>
            <Text style={styles.cardInfo}>👤 Propriétaire : {item.owner_name}</Text>

            <View style={styles.actions}>
              {item.status !== 'approved' && (
                <TouchableOpacity 
                  style={[styles.actionBtn, styles.approveBtn]} 
                  onPress={() => updateStatus(item.id, 'approved')}
                >
                  <Text style={styles.actionText}>✅ Approuver</Text>
                </TouchableOpacity>
              )}
              {item.status !== 'disabled' && (
                <TouchableOpacity 
                  style={[styles.actionBtn, styles.disableBtn]} 
                  onPress={() => updateStatus(item.id, 'disabled')}
                >
                  <Text style={styles.actionText}>❌ Désactiver</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>Aucun terrain dans la base.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5', paddingTop: 60, paddingHorizontal: 16 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F5F5F5' },
  title: { fontSize: 26, fontWeight: 'bold', color: '#6A1B9A', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#666', marginBottom: 20 },
  errorText: { color: '#D32F2F', marginBottom: 12 },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  cardTitle: { fontSize: 17, fontWeight: 'bold', color: '#333', flex: 1 },
  badge: { paddingVertical: 4, paddingHorizontal: 8, borderRadius: 4 },
  badgeApproved: { backgroundColor: '#C8E6C9' },
  badgePending: { backgroundColor: '#FFE0B2' },
  badgeDisabled: { backgroundColor: '#FFCDD2' },
  badgeText: { fontSize: 11, fontWeight: 'bold', color: '#333' },
  cardInfo: { fontSize: 14, color: '#555', marginBottom: 2 },
  actions: { flexDirection: 'row', marginTop: 12, gap: 8 },
  actionBtn: { flex: 1, padding: 10, borderRadius: 6, alignItems: 'center' },
  approveBtn: { backgroundColor: '#2E7D32' },
  disableBtn: { backgroundColor: '#D32F2F' },
  actionText: { color: '#FFF', fontWeight: 'bold', fontSize: 13 },
  emptyText: { textAlign: 'center', color: '#999', marginTop: 40 },
});