import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { fetchData } from '../services/api';

interface Terrain {
  id: number;
  name: string;
  location: string;
  type: string;
  price_per_slot: number;
}

export default function HomeScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [terrains, setTerrains] = useState<Terrain[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadTerrains();
  }, []);

  const loadTerrains = async () => {
    try {
      setLoading(true);
      const data = await fetchData('/api/terrains');
      setTerrains(data);
      setError('');
    } catch (err) {
      setError('Impossible de charger les terrains. Vérifie la connexion.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2E7D32" />
        <Text style={styles.loadingText}>Chargement des terrains...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* --- BARRE D'AUTHENTIFICATION --- */}
      <View style={styles.authBar}>
        {user ? (
          <>
            <Text style={styles.authText}>Connecté : {user.name}</Text>
            <TouchableOpacity onPress={logout}>
              <Text style={styles.authButton}>Déconnexion</Text>
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity onPress={() => router.push('/login')}>
            <Text style={styles.authButton}>Se connecter</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* --- BOUTON MES RÉSERVATIONS (visible si connecté) --- */}
      {user && (
        <TouchableOpacity
          style={styles.myReservationsBtn}
          onPress={() => router.push('/mes-reservations')}
        >
          <Text style={styles.myReservationsText}>📋 Voir mes réservations</Text>
        </TouchableOpacity>
      )}

      {/* --- BOUTON ESPACE PROPRIÉTAIRE (visible si role === 'owner') --- */}
      {user?.role === 'owner' && (
        <TouchableOpacity
          style={styles.ownerReservationsBtn}
          onPress={() => router.push('/owner-reservations')}
        >
          <Text style={styles.myReservationsText}>🏟️ Gérer mes terrains</Text>
        </TouchableOpacity>
      )}

      {/* --- BOUTON ESPACE ADMIN (visible si role === 'admin') --- */}
      {user?.role === 'admin' && (
        <TouchableOpacity
          style={styles.adminBtn}
          onPress={() => router.push('/admin-terrains')}
        >
          <Text style={styles.myReservationsText}>🛡️ Espace Admin</Text>
        </TouchableOpacity>
      )}

      <Text style={styles.title}>⚽ FOOTBOOK</Text>
      <Text style={styles.subtitle}>Terrains disponibles</Text>

      <FlatList
        data={terrains}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => router.push({ pathname: '/terrain/[id]', params: { id: item.id } })}
            activeOpacity={0.7}
          >
            <Text style={styles.cardTitle}>{item.name}</Text>
            <Text style={styles.cardLocation}>📍 {item.location}</Text>
            <Text style={styles.cardType}>🏟️ {item.type}</Text>
            <Text style={styles.cardPrice}>
              {item.price_per_slot} Ar / créneau de 2h
            </Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Aucun terrain disponible pour le moment.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    paddingTop: 60,
    paddingHorizontal: 16,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    color: '#D32F2F',
    fontSize: 16,
    textAlign: 'center',
    padding: 20,
  },
  authBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  authText: {
    fontSize: 14,
    color: '#333',
  },
  authButton: {
    color: '#2E7D32',
    fontWeight: 'bold',
    fontSize: 14,
  },
  myReservationsBtn: {
    backgroundColor: '#1976D2',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    alignItems: 'center',
  },
  ownerReservationsBtn: {
    backgroundColor: '#F57C00',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    alignItems: 'center',
  },
  adminBtn: {
    backgroundColor: '#6A1B9A',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    alignItems: 'center',
  },
  myReservationsText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2E7D32',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  cardLocation: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  cardType: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  cardPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2E7D32',
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    marginTop: 40,
  },
});