import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';
import { API_URL } from '../services/api';

interface Terrain {
  id: number;
  name: string;
  location: string;
  type: string;
  status: string;
  price_per_slot: number;
}

export default function MyTerrainsScreen() {
  const { user, token } = useAuth();
  const router = useRouter();
  const [terrains, setTerrains] = useState<Terrain[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token || user?.role !== 'owner') {
      router.replace('/');
      return;
    }
    loadTerrains();
  }, [token, user]);

  const loadTerrains = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/api/terrains/owner/my`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setTerrains(data);
    } catch (err: any) {
      setError(err.message || 'Erreur de chargement.');
    } finally {
      setLoading(false);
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
      <Text style={styles.title}>Mes terrains</Text>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <FlatList
        data={terrains}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>{item.name}</Text>
              <Text style={[styles.badge, 
                item.status === 'approved' ? styles.badgeApproved : 
                item.status === 'pending' ? styles.badgePending : styles.badgeDisabled
              ]}>
                {item.status}
              </Text>
            </View>
            <Text style={styles.cardInfo}>📍 {item.location}</Text>
            <Text style={styles.cardInfo}>🏟️ {item.type}</Text>
            <Text style={styles.cardInfo}>💰 {item.price_per_slot} Ar / 2h</Text>
            
            <TouchableOpacity
              style={styles.scheduleBtn}
              onPress={() => router.push({ pathname: '/manage-schedules', params: { id: item.id, name: item.name } })}
            >
              <Text style={styles.scheduleBtnText}>🕐 Gérer les horaires</Text>
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>Vous n'avez aucun terrain pour le moment.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5', paddingTop: 60, paddingHorizontal: 16 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F5F5F5' },
  title: { fontSize: 26, fontWeight: 'bold', color: '#2E7D32', marginBottom: 20 },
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
  badge: { paddingVertical: 4, paddingHorizontal: 8, borderRadius: 4, fontSize: 11, fontWeight: 'bold', color: '#333', overflow: 'hidden' },
  badgeApproved: { backgroundColor: '#C8E6C9' },
  badgePending: { backgroundColor: '#FFE0B2' },
  badgeDisabled: { backgroundColor: '#FFCDD2' },
  cardInfo: { fontSize: 14, color: '#555', marginBottom: 2 },
  scheduleBtn: {
    backgroundColor: '#1976D2',
    padding: 10,
    borderRadius: 6,
    marginTop: 12,
    alignItems: 'center',
  },
  scheduleBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 13 },
  emptyText: { textAlign: 'center', color: '#999', marginTop: 40 },
});