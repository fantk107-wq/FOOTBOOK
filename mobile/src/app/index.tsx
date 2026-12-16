import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View, Image, TextInput } from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { fetchData, API_URL } from '../services/api';
import { theme } from '../theme';
import { Card } from '../components/ui/Card';

interface Terrain {
  id: number;
  name: string;
  location: string;
  type: string;
  price_per_slot: number;
  images?: string[];
}

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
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
      setError('Impossible de charger les terrains.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Bienvenue {user ? `, ${user.name}` : ''}</Text>
        <Text style={styles.title}>Trouvez votre terrain</Text>
      </View>

      <View style={styles.searchContainer}>
        <TextInput 
          style={styles.searchInput} 
          placeholder="Rechercher un terrain, une ville..." 
          placeholderTextColor={theme.colors.textMuted}
          editable={false}
        />
      </View>

      <Text style={styles.sectionTitle}>Terrains disponibles</Text>

      <FlatList
        data={terrains}
        keyExtractor={(item) => item.id.toString()}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => router.push({ pathname: '/terrain/[id]', params: { id: item.id } })}
            activeOpacity={0.9}
          >
            <Card padding={0} style={styles.card}>
              {item.images && item.images.length > 0 ? (
                <Image source={{ uri: `${API_URL}${item.images[0]}` }} style={styles.cardImage} />
              ) : (
                <View style={styles.cardImagePlaceholder}>
                  <Text style={{ fontSize: 24 }}>🏟️</Text>
                </View>
              )}
              
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.cardLocation} numberOfLines={1}>{item.location}</Text>
                
                <View style={styles.cardFooter}>
                  <Text style={styles.cardType}>{item.type}</Text>
                  <Text style={styles.cardPrice}>{item.price_per_slot} Ar <Text style={styles.priceUnit}>/ 2h</Text></Text>
                </View>
              </View>
            </Card>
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
    backgroundColor: theme.colors.background,
    paddingTop: 60, // Sécurité pour l'encoche du téléphone
    paddingHorizontal: theme.spacing.md,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
  header: {
    marginBottom: theme.spacing.md,
  },
  greeting: {
    fontSize: 14,
    color: theme.colors.textMuted,
    fontWeight: '500',
    marginBottom: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: theme.colors.primary,
  },
  searchContainer: {
    marginBottom: theme.spacing.lg,
  },
  searchInput: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    paddingVertical: 14,
    paddingHorizontal: 16,
    fontSize: 15,
    color: theme.colors.text,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  card: {
    flexDirection: 'row',
    overflow: 'hidden',
  },
  cardImage: {
    width: 120,
    height: 120,
    backgroundColor: theme.colors.border,
  },
  cardImagePlaceholder: {
    width: 120,
    height: 120,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardContent: {
    flex: 1,
    padding: theme.spacing.md,
    justifyContent: 'space-between',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  cardLocation: {
    fontSize: 13,
    color: theme.colors.textMuted,
    marginTop: 2,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  cardType: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.secondary,
    backgroundColor: theme.colors.secondaryLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: theme.radius.sm,
  },
  cardPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  priceUnit: {
    fontSize: 12,
    color: theme.colors.textMuted,
    fontWeight: 'normal',
  },
  emptyText: {
    textAlign: 'center',
    color: theme.colors.textMuted,
    marginTop: 40,
    fontStyle: 'italic',
  },
});