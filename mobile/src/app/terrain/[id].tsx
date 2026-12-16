import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Platform, StyleSheet, Text, TouchableOpacity, View, Image, useWindowDimensions } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { fetchData, API_URL } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import DateTimePicker from '@react-native-community/datetimepicker';
import { theme } from '../../theme';
import { Header } from '../../components/ui/Header';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Ionicons } from '@expo/vector-icons';

interface Terrain {
  id: number;
  name: string;
  location: string;
  type: string;
  price_per_slot: number;
  description: string;
  owner_name: string;
  images?: string[];
}

interface Slot {
  start_time: string;
  end_time: string;
  available: boolean;
}

export default function TerrainDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { token } = useAuth();
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === 'web' && width >= 768;

  const [terrain, setTerrain] = useState<Terrain | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const formatDate = (d: Date) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const formatDisplayDate = (d: Date) => {
    const options: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
    return d.toLocaleDateString('fr-FR', options);
  };

  useEffect(() => { loadTerrain(); }, [id]);
  useEffect(() => { loadSlots(); }, [date]);

  const loadTerrain = async () => {
    try {
      const data = await fetchData(`/api/terrains/${id}`);
      setTerrain(data);
    } catch (err) {
      setError('Impossible de charger le terrain.');
    } finally {
      setLoading(false);
    }
  };

  const loadSlots = async () => {
    try {
      const dateStr = formatDate(date);
      const data = await fetchData(`/api/terrains/${id}/slots?date=${dateStr}`);
      setSlots(data.slots || []);
    } catch (err) {
      setSlots([]);
    }
  };

  const reserver = async (start_time: string) => {
    if (!token) {
      router.push('/login');
      return;
    }
    try {
      const response = await fetch(`${API_URL}/api/reservations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          terrain_id: Number(id),
          date: formatDate(date),
          start_time: start_time,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Erreur lors de la réservation.');
      alert('Réservation envoyée ! En attente de confirmation.');
      loadSlots();
    } catch (err: any) {
      alert(err.message || 'Erreur lors de la réservation.');
    }
  };

  const onChangeDate = (event: any, selectedDate?: Date) => {
    setShowPicker(Platform.OS === 'ios'); 
    if (selectedDate) setDate(selectedDate);
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (error || !terrain) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error || 'Terrain introuvable.'}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Conteneur central pour limiter la largeur sur PC */}
      <View style={[styles.contentWrapper, isDesktop && styles.contentWrapperDesktop]}>
        
        <Header title="Détails du terrain" showBackButton={true} />

        <FlatList
          data={slots}
          keyExtractor={(item, index) => index.toString()}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View>
              {/* Image de bannière */}
              {terrain.images && terrain.images.length > 0 ? (
                <Image source={{ uri: `${API_URL}${terrain.images[0]}` }} style={styles.bannerImage} />
              ) : (
                <View style={styles.bannerPlaceholder}>
                  <Ionicons name="image-outline" size={48} color={theme.colors.textLight} />
                </View>
              )}

              {/* Carte d'informations */}
              <Card style={styles.infoCard}>
                <View style={styles.headerRow}>
                  <Text style={styles.title}>{terrain.name}</Text>
                  <View style={styles.priceBadge}>
                    <Text style={styles.priceText}>{terrain.price_per_slot} Ar <Text style={styles.priceUnit}>/ 2h</Text></Text>
                  </View>
                </View>
                
                <View style={styles.locationRow}>
                  <Ionicons name="location-outline" size={16} color={theme.colors.textMuted} />
                  <Text style={styles.locationText}>{terrain.location}</Text>
                </View>

                <View style={styles.typeRow}>
                  <Text style={styles.typeBadge}>{terrain.type}</Text>
                </View>

                <Text style={styles.description}>{terrain.description || 'Aucune description fournie.'}</Text>
                
                <View style={styles.ownerRow}>
                  <Ionicons name="person-circle-outline" size={20} color={theme.colors.textMuted} />
                  <Text style={styles.ownerText}>Propriétaire : {terrain.owner_name}</Text>
                </View>
              </Card>

              {/* Section Date */}
              <Text style={styles.sectionTitle}>Choisir une date</Text>
              <TouchableOpacity style={styles.dateButton} onPress={() => setShowPicker(true)}>
                <Ionicons name="calendar-outline" size={20} color={theme.colors.primary} />
                <Text style={styles.dateText}>{formatDisplayDate(date)}</Text>
              </TouchableOpacity>

              {showPicker && (
                <DateTimePicker value={date} mode="date" display="default" onChange={onChangeDate} minimumDate={new Date()} />
              )}

              <Text style={styles.sectionTitle}>Créneaux disponibles</Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={[styles.slotRow, !item.available && styles.slotDisabled]}>
              <View style={styles.slotTimeContainer}>
                <Ionicons name="time-outline" size={20} color={item.available ? theme.colors.primary : theme.colors.textMuted} />
                <Text style={[styles.slotTime, !item.available && styles.textMuted]}>{item.start_time} - {item.end_time}</Text>
              </View>
              
              {item.available ? (
                <Button 
                  title="Réserver" 
                  variant="secondary" 
                  style={styles.reserveBtn}
                  onPress={() => reserver(item.start_time)} 
                />
              ) : (
                <Text style={styles.unavailableText}>Déjà réservé</Text>
              )}
            </View>
          )}
          ListEmptyComponent={<Text style={styles.emptyText}>Aucun créneau pour cette date.</Text>}
          contentContainerStyle={{ paddingBottom: 40 }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    alignItems: 'center', // Centre le contenu sur PC
  },
  contentWrapper: {
    flex: 1,
    width: '100%',
    paddingTop: 40, // Gère l'encoche sur mobile
    paddingHorizontal: theme.spacing.md,
  },
  contentWrapperDesktop: {
    maxWidth: 800, // Limite la largeur sur PC pour un effet pro
    paddingTop: theme.spacing.lg,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
  errorText: {
    color: theme.colors.danger,
    fontSize: 16,
  },
  bannerImage: {
    width: '100%',
    height: 250,
    borderRadius: theme.radius.lg,
    marginBottom: theme.spacing.md,
  },
  bannerPlaceholder: {
    width: '100%',
    height: 250,
    borderRadius: theme.radius.lg,
    marginBottom: theme.spacing.md,
    backgroundColor: theme.colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoCard: {
    marginBottom: theme.spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.sm,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text,
    flex: 1,
  },
  priceBadge: {
    backgroundColor: theme.colors.secondaryLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: theme.radius.md,
  },
  priceText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.secondary,
  },
  priceUnit: {
    fontSize: 12,
    fontWeight: 'normal',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  locationText: {
    fontSize: 14,
    color: theme.colors.textMuted,
    marginLeft: 4,
  },
  typeRow: {
    flexDirection: 'row',
    marginBottom: theme.spacing.md,
  },
  typeBadge: {
    backgroundColor: '#E0F2FE', // Bleu clair
    color: '#0284C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: theme.radius.sm,
    fontSize: 12,
    fontWeight: 'bold',
  },
  description: {
    fontSize: 15,
    color: theme.colors.textMuted,
    lineHeight: 22,
    marginBottom: theme.spacing.md,
  },
  ownerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  ownerText: {
    fontSize: 14,
    color: theme.colors.textMuted,
    marginLeft: 6,
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
    marginTop: theme.spacing.sm,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    padding: 16,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: theme.spacing.md,
  },
  dateText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    marginLeft: 10,
    textTransform: 'capitalize',
  },
  slotRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    padding: 16,
    borderRadius: theme.radius.md,
    marginBottom: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  slotDisabled: {
    backgroundColor: theme.colors.background,
    borderColor: theme.colors.border,
    opacity: 0.7,
  },
  slotTimeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  slotTime: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    marginLeft: 8,
  },
  textMuted: {
    color: theme.colors.textMuted,
    textDecorationLine: 'line-through',
  },
  reserveBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: theme.radius.sm,
  },
  unavailableText: {
    fontSize: 13,
    color: theme.colors.danger,
    fontWeight: 'bold',
  },
  emptyText: {
    textAlign: 'center',
    color: theme.colors.textMuted,
    marginTop: theme.spacing.lg,
  },
});