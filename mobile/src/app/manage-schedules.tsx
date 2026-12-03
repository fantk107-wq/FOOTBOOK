import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { API_URL } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const days = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];

export default function ManageSchedulesScreen() {
  const { id, name } = useLocalSearchParams();
  const { token } = useAuth();
  const router = useRouter();
  const [schedules, setSchedules] = useState<Record<number, { open: string; close: string }>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState<number | null>(null);

  useEffect(() => {
    loadSchedules();
  }, [id]);

  const loadSchedules = async () => {
    try {
      // Note : on n'a pas de route pour récupérer les horaires existants,
      // on va donc initialiser avec des valeurs par défaut.
      // Pour l'instant, on met 08:00 - 22:00 pour tous les jours.
      const initial: Record<number, { open: string; close: string }> = {};
      for (let i = 0; i <= 6; i++) {
        initial[i] = { open: '08:00', close: '22:00' };
      }
      setSchedules(initial);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateSchedule = (day: number, field: 'open' | 'close', value: string) => {
    setSchedules({ ...schedules, [day]: { ...schedules[day], [field]: value } });
  };

  const saveSchedule = async (day: number) => {
    try {
      setSaving(day);
      setError('');
      const response = await fetch(`${API_URL}/api/terrains/${id}/schedules`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          day_of_week: day,
          open_time: schedules[day].open,
          close_time: schedules[day].close,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      alert(`Horaire du ${days[day]} mis à jour.`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(null);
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
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Horaires</Text>
      <Text style={styles.subtitle}>{name}</Text>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      {days.map((dayName, dayIndex) => (
        <View key={dayIndex} style={styles.dayRow}>
          <Text style={styles.dayLabel}>{dayName}</Text>
          <View style={styles.timeInputs}>
            <TextInput
              style={styles.timeInput}
              value={schedules[dayIndex]?.open || '08:00'}
              onChangeText={(v) => updateSchedule(dayIndex, 'open', v)}
              placeholder="08:00"
            />
            <Text style={styles.separator}>à</Text>
            <TextInput
              style={styles.timeInput}
              value={schedules[dayIndex]?.close || '22:00'}
              onChangeText={(v) => updateSchedule(dayIndex, 'close', v)}
              placeholder="22:00"
            />
          </View>
          <TouchableOpacity
            style={styles.saveBtn}
            onPress={() => saveSchedule(dayIndex)}
            disabled={saving === dayIndex}
          >
            <Text style={styles.saveBtnText}>
              {saving === dayIndex ? '...' : 'Sauver'}
            </Text>
          </TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingTop: 40, backgroundColor: '#F5F5F5', flexGrow: 1 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F5F5F5' },
  title: { fontSize: 24, fontWeight: 'bold', color: '#2E7D32', textAlign: 'center' },
  subtitle: { fontSize: 16, color: '#666', textAlign: 'center', marginBottom: 20 },
  errorText: { color: '#D32F2F', textAlign: 'center', marginBottom: 12 },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
  },
  dayLabel: { flex: 1, fontSize: 14, fontWeight: 'bold', color: '#333' },
  timeInputs: { flexDirection: 'row', alignItems: 'center', flex: 2 },
  timeInput: {
    backgroundColor: '#F5F5F5',
    borderRadius: 4,
    padding: 6,
    fontSize: 13,
    width: 60,
    textAlign: 'center',
    borderWidth: 1,
    borderColor: '#DDD',
  },
  separator: { marginHorizontal: 6, color: '#666', fontSize: 12 },
  saveBtn: {
    backgroundColor: '#2E7D32',
    padding: 8,
    borderRadius: 4,
    marginLeft: 6,
  },
  saveBtnText: { color: '#FFF', fontSize: 11, fontWeight: 'bold' },
});