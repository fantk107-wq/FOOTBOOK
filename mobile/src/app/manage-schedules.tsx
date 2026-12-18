import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { theme } from '../theme';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

const LOGO_ICON = require('../../assets/images/logo-icon.png');

const DAYS = [
  { key: 0, label: 'Dimanche', short: 'Dim' },
  { key: 1, label: 'Lundi', short: 'Lun' },
  { key: 2, label: 'Mardi', short: 'Mar' },
  { key: 3, label: 'Mercredi', short: 'Mer' },
  { key: 4, label: 'Jeudi', short: 'Jeu' },
  { key: 5, label: 'Vendredi', short: 'Ven' },
  { key: 6, label: 'Samedi', short: 'Sam' },
];

interface DaySchedule {
  open_time: string;
  close_time: string;
  isOpen: boolean;
  saving: boolean;
}

export default function ManageSchedulesScreen() {
  const { id, name } = useLocalSearchParams();
  const router = useRouter();
  const { token } = useAuth();
  const { showToast } = useToast();
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === 'web' && width >= 900;

  const [schedules, setSchedules] = useState<Record<number, DaySchedule>>({});
  const [loading, setLoading] = useState(true);

  const handleGoBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/my-terrains');
  };

  useEffect(() => {
    loadSchedules();
  }, [id]);

  const loadSchedules = async () => {
    try {
      setLoading(true);
      const initial: Record<number, DaySchedule> = {};
      DAYS.forEach((d) => {
        initial[d.key] = {
          open_time: '08:00',
          close_time: '22:00',
          isOpen: false,
          saving: false,
        };
      });

      const response = await fetch(`${API_URL}/api/terrains/${id}/schedules`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const existing = await response.json();
        existing.forEach((s: any) => {
          initial[s.day_of_week] = {
            open_time: s.open_time,
            close_time: s.close_time,
            isOpen: true,
            saving: false,
          };
        });
      }

      setSchedules(initial);
    } catch (err) {
      // On garde les défauts
    } finally {
      setLoading(false);
    }
  };

  const updateSchedule = (day: number, patch: Partial<DaySchedule>) => {
    setSchedules((prev) => ({
      ...prev,
      [day]: { ...prev[day], ...patch },
    }));
  };

  const isValidTime = (t: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t);

  const saveSchedule = async (day: number) => {
    const schedule = schedules[day];
    const dayLabel = DAYS.find((d) => d.key === day)?.label || '';

    if (schedule.isOpen) {
      if (!isValidTime(schedule.open_time) || !isValidTime(schedule.close_time)) {
        showToast('Format attendu : HH:MM (ex : 08:00)', 'error');
        return;
      }
      if (schedule.open_time >= schedule.close_time) {
        showToast("La fermeture doit être après l'ouverture.", 'error');
        return;
      }
    }

    updateSchedule(day, { saving: true });

    try {
      if (schedule.isOpen) {
        const response = await fetch(`${API_URL}/api/terrains/${id}/schedules`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            day_of_week: day,
            open_time: schedule.open_time,
            close_time: schedule.close_time,
          }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Erreur.');
        showToast(
          `${dayLabel} : ${schedule.open_time} - ${schedule.close_time} enregistré.`,
          'success'
        );
      } else {
        const response = await fetch(
          `${API_URL}/api/terrains/${id}/schedules/${day}`,
          {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        if (!response.ok && response.status !== 404) {
          throw new Error('Erreur lors de la suppression.');
        }
        showToast(`${dayLabel} : fermé.`, 'success');
      }
    } catch (err: any) {
      showToast(err.message || "Erreur d'enregistrement.", 'error');
    } finally {
      updateSchedule(day, { saving: false });
    }
  };

  const applyPreset = (openTime: string, closeTime: string) => {
    setSchedules((prev) => {
      const next = { ...prev };
      DAYS.forEach((d) => {
        next[d.key] = {
          ...next[d.key],
          open_time: openTime,
          close_time: closeTime,
          isOpen: true,
        };
      });
      return next;
    });
    showToast(
      `Modèle ${openTime} - ${closeTime} pré-rempli. Pensez à enregistrer chaque jour.`,
      'info'
    );
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <View style={{ flex: 1 }}>
          {/* ---------- BANNIÈRE (owner style + back arrow) ---------- */}
          <View style={styles.header}>
            <View style={styles.headerGlowTop} pointerEvents="none" />
            <View style={styles.headerGlowBottom} pointerEvents="none" />

            <View style={[styles.headerInner, isDesktop && styles.headerInnerDesktop]}>
              <View style={styles.headerTopRow}>
                <TouchableOpacity
                  style={styles.backBtn}
                  onPress={handleGoBack}
                  activeOpacity={0.8}
                >
                  <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.brand}
                  onPress={() => router.push('/')}
                  activeOpacity={0.85}
                >
                  <View style={styles.brandLogoBox}>
                    <Image source={LOGO_ICON} style={styles.brandLogo} resizeMode="cover" />
                  </View>
                  <View style={styles.brandNameRow}>
                    <Text style={styles.brandFoot}>FOOT</Text>
                    <Text style={styles.brandBook}>BOOK</Text>
                  </View>
                </TouchableOpacity>
              </View>

              <Text style={styles.headerTitle}>Horaires d'ouverture</Text>

              {name ? (
                <View style={styles.headerSubtitleRow}>
                  <Ionicons name="football-outline" size={14} color="#CBD5E1" />
                  <Text style={styles.headerSubtitle}>{name}</Text>
                </View>
              ) : null}

              <View style={styles.headerTagRow}>
                <Ionicons name="sparkles-outline" size={13} color="#4ADE80" />
                <Text style={styles.headerTag}>DÉFINISSEZ VOS PLAGES HORAIRES</Text>
              </View>
            </View>
          </View>

          {/* ---------- CONTENU CENTRÉ ---------- */}
          <View style={[styles.content, isDesktop && styles.contentDesktop]}>
            {/* Modèles rapides */}
            <Card style={styles.presetCard}>
              <View style={styles.presetHeader}>
                <View style={styles.presetIconBox}>
                  <Ionicons name="flash-outline" size={18} color={theme.colors.secondary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.presetTitle}>Modèles rapides</Text>
                  <Text style={styles.presetHint}>
                    Pré-remplir tous les jours avant d'enregistrer
                  </Text>
                </View>
              </View>

              <View style={styles.presetRow}>
                <TouchableOpacity
                  style={styles.presetBtn}
                  onPress={() => applyPreset('08:00', '22:00')}
                  activeOpacity={0.8}
                >
                  <Text style={styles.presetBtnText}>08h - 22h</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.presetBtn}
                  onPress={() => applyPreset('08:00', '18:00')}
                  activeOpacity={0.8}
                >
                  <Text style={styles.presetBtnText}>08h - 18h</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.presetBtn}
                  onPress={() => applyPreset('09:00', '23:00')}
                  activeOpacity={0.8}
                >
                  <Text style={styles.presetBtnText}>09h - 23h</Text>
                </TouchableOpacity>
              </View>
            </Card>

            {/* Liste des jours */}
            {DAYS.map((day) => {
              const s = schedules[day.key];
              if (!s) return null;

              return (
                <Card key={day.key} style={styles.dayCard}>
                  <View style={styles.dayHeader}>
                    <View style={styles.dayTitleRow}>
                      <View
                        style={[
                          styles.dayIconBox,
                          {
                            backgroundColor: s.isOpen
                              ? theme.colors.secondaryLight
                              : '#F1F5F9',
                          },
                        ]}
                      >
                        <Ionicons
                          name={s.isOpen ? 'time-outline' : 'moon-outline'}
                          size={18}
                          color={
                            s.isOpen
                              ? theme.colors.secondary
                              : theme.colors.textMuted
                          }
                        />
                      </View>
                      <View>
                        <Text style={styles.dayName}>{day.label}</Text>
                        <Text style={styles.dayStatus}>
                          {s.isOpen
                            ? `${s.open_time}  →  ${s.close_time}`
                            : 'Fermé ce jour'}
                        </Text>
                      </View>
                    </View>

                    <Switch
                      value={s.isOpen}
                      onValueChange={(v) => updateSchedule(day.key, { isOpen: v })}
                      trackColor={{
                        false: '#CBD5E1',
                        true: theme.colors.secondary,
                      }}
                      thumbColor="#FFFFFF"
                    />
                  </View>

                  {s.isOpen && (
                    <View style={styles.timeRow}>
                      <View style={styles.timeCol}>
                        <Text style={styles.timeLabel}>Ouverture</Text>
                        <TextInput
                          style={styles.timeInput}
                          value={s.open_time}
                          onChangeText={(v) =>
                            updateSchedule(day.key, { open_time: v })
                          }
                          placeholder="08:00"
                          placeholderTextColor={theme.colors.textLight}
                          maxLength={5}
                        />
                      </View>

                      <Ionicons
                        name="arrow-forward"
                        size={18}
                        color={theme.colors.textMuted}
                        style={{ marginTop: 22 }}
                      />

                      <View style={styles.timeCol}>
                        <Text style={styles.timeLabel}>Fermeture</Text>
                        <TextInput
                          style={styles.timeInput}
                          value={s.close_time}
                          onChangeText={(v) =>
                            updateSchedule(day.key, { close_time: v })
                          }
                          placeholder="22:00"
                          placeholderTextColor={theme.colors.textLight}
                          maxLength={5}
                        />
                      </View>
                    </View>
                  )}

                  <Button
                    title={s.saving ? 'Enregistrement...' : 'Enregistrer'}
                    iconName="save-outline"
                    variant={s.isOpen ? 'primary' : 'outline'}
                    onPress={() => saveSchedule(day.key)}
                    loading={s.saving}
                    style={{ marginTop: 12 }}
                  />
                </Card>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },

  // ---------- BANNIÈRE (owner style + back arrow) ----------
  header: {
    backgroundColor: '#0B1120',
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 18,
  },
  headerInner: {
    paddingTop: Platform.OS === 'web' ? 36 : 56,
    paddingBottom: 24,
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
    backgroundColor: 'rgba(22, 163, 74, 0.18)',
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
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandLogoBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    backgroundColor: '#0B1120',
    shadowColor: '#16A34A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.45,
    shadowRadius: 6,
    elevation: 3,
  },
  brandLogo: { width: '100%', height: '100%' },
  brandNameRow: { flexDirection: 'row', alignItems: 'center' },
  brandFoot: {
    fontSize: 15,
    fontFamily: theme.fonts.black,
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  brandBook: {
    fontSize: 15,
    fontFamily: theme.fonts.black,
    color: '#4ADE80',
    letterSpacing: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontFamily: theme.fonts.bold,
    color: '#FFFFFF',
    marginBottom: 8,
  },
  headerSubtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  headerSubtitle: {
    color: '#CBD5E1',
    fontSize: 14,
    fontFamily: theme.fonts.semibold,
  },
  headerTagRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  headerTag: {
    color: '#94A3B8',
    fontSize: 11,
    fontFamily: theme.fonts.bold,
    letterSpacing: 1.2,
  },

  // ---------- CONTENU ----------
  content: {
    paddingHorizontal: theme.spacing.md,
    paddingBottom: 40,
  },
  contentDesktop: {
    maxWidth: 900,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: theme.spacing.lg,
  },

  // ---------- Modèles rapides ----------
  presetCard: { padding: 16, marginBottom: theme.spacing.md },
  presetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  presetIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: theme.colors.secondaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  presetTitle: {
    fontSize: 15,
    fontFamily: theme.fonts.bold,
    color: theme.colors.text,
  },
  presetHint: {
    fontSize: 12,
    fontFamily: theme.fonts.regular,
    color: theme.colors.textMuted,
    marginTop: 2,
  },
  presetRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  presetBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  presetBtnText: {
    fontSize: 13,
    fontFamily: theme.fonts.semibold,
    color: theme.colors.primary,
  },

  // ---------- Carte jour ----------
  dayCard: { padding: 16, marginBottom: theme.spacing.sm },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  dayTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  dayIconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayName: {
    fontSize: 16,
    fontFamily: theme.fonts.bold,
    color: theme.colors.text,
  },
  dayStatus: {
    fontSize: 12,
    fontFamily: theme.fonts.regular,
    color: theme.colors.textMuted,
    marginTop: 2,
  },

  // ---------- Inputs horaires ----------
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 4,
  },
  timeCol: { flex: 1 },
  timeLabel: {
    fontSize: 12,
    fontFamily: theme.fonts.semibold,
    color: theme.colors.textMuted,
    marginBottom: 6,
  },
  timeInput: {
    backgroundColor: theme.colors.background,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingVertical: 10,
    paddingHorizontal: 14,
    fontSize: 16,
    fontFamily: theme.fonts.semibold,
    color: theme.colors.text,
    textAlign: 'center',
  },
});