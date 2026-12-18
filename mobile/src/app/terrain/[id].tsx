import { useEffect, useMemo, useState } from 'react';
import React from 'react';
import {
  ActivityIndicator,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { fetchData, API_URL } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { theme } from '../../theme';
import { Button } from '../../components/ui/Button';

const LOGO_ICON = require('../../../assets/images/logo-icon.png');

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
  const { user, token } = useAuth();
  const { showToast } = useToast();
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === 'web' && width >= 900;

  const [terrain, setTerrain] = useState<Terrain | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [reserving, setReserving] = useState(false);
  const [error, setError] = useState('');

  const formatDate = (d: Date) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const formatDisplayDate = (d: Date) =>
    d.toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

  const quickDates = useMemo(() => {
    const make = (offset: number, label: string) => {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() + offset);
      return { label, date: d };
    };
    return [make(0, "Aujourd'hui"), make(1, 'Demain'), make(2, 'Après-demain')];
  }, []);

  useEffect(() => {
    loadTerrain();
  }, [id]);

  useEffect(() => {
    setSelectedSlot(null);
    loadSlots();
  }, [date]);

  const loadTerrain = async () => {
    try {
      setLoading(true);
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
      setSlotsLoading(true);
      const dateStr = formatDate(date);
      const data = await fetchData(`/api/terrains/${id}/slots?date=${dateStr}`);
      setSlots(data.slots || []);
    } catch (err) {
      setSlots([]);
    } finally {
      setSlotsLoading(false);
    }
  };

  const handleReserve = async () => {
    if (!token) {
      showToast('Connectez-vous pour réserver un terrain.', 'info');
      router.push('/login');
      return;
    }
    if (!selectedSlot) {
      showToast('Veuillez sélectionner un créneau.', 'error');
      return;
    }

    try {
      setReserving(true);
      const response = await fetch(`${API_URL}/api/reservations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          terrain_id: Number(id),
          date: formatDate(date),
          start_time: selectedSlot,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors de la réservation.');
      }

      showToast('Demande envoyée ! En attente de confirmation.', 'success');
      setSelectedSlot(null);
      loadSlots();
    } catch (err: any) {
      showToast(err.message || 'Erreur lors de la réservation.', 'error');
    } finally {
      setReserving(false);
    }
  };

  const onChangeDate = (event: any, selectedDate?: Date) => {
    setShowPicker(Platform.OS === 'ios');
    if (selectedDate) setDate(selectedDate);
  };

  // Sur le WEB : input HTML natif type="date"
  const handleWebDateChange = (e: any) => {
    const value: string = e?.target?.value || '';
    const parts = value.split('-').map(Number);
    if (parts.length === 3 && parts.every((n) => !isNaN(n))) {
      setDate(new Date(parts[0], parts[1] - 1, parts[2]));
    }
  };

  const handleGoBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  const availableCount = slots.filter((s) => s.available).length;
  const isOwnerOrAdmin =
    user && (user.role === 'owner' || user.role === 'admin');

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

  const hasImage = terrain.images && terrain.images.length > 0;
  const imageUri = hasImage ? `${API_URL}${terrain.images![0]}` : null;

  // ---------- CARTE DE RÉSERVATION ----------
  const BookingCard = (
    <View style={styles.bookingCard}>
      <View style={styles.priceHeader}>
        <View>
          <Text style={styles.priceAmount}>
            {terrain.price_per_slot.toLocaleString()} Ar
          </Text>
          <Text style={styles.priceSub}>par créneau de 2 heures</Text>
        </View>
        <View style={styles.typeChip}>
          <Text style={styles.typeChipText}>{terrain.type}</Text>
        </View>
      </View>

      <View style={styles.divider} />

      <Text style={styles.stepLabel}>1. Choisir une date</Text>
      <View style={styles.quickDatesRow}>
        {quickDates.map((q) => {
          const active = formatDate(q.date) === formatDate(date);
          return (
            <TouchableOpacity
              key={q.label}
              style={[styles.quickDateChip, active && styles.quickDateChipActive]}
              onPress={() => setDate(q.date)}
            >
              <Text
                style={[
                  styles.quickDateText,
                  active && styles.quickDateTextActive,
                ]}
                numberOfLines={1}
              >
                {q.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* ---- SÉLECTEUR DE DATE : web (input natif) vs mobile (DateTimePicker) ---- */}
      {Platform.OS === 'web' ? (
        <View style={styles.webDateWrapper}>
          {React.createElement('input', {
            type: 'date',
            value: formatDate(date),
            min: formatDate(new Date()),
            onChange: handleWebDateChange,
            style: {
              width: '100%',
              padding: '14px 16px',
              fontSize: '14px',
              fontFamily: 'Inter_600SemiBold, system-ui, -apple-system, sans-serif',
              color: theme.colors.text,
              backgroundColor: theme.colors.background,
              border: `1px solid ${theme.colors.border}`,
              borderRadius: '12px',
              outline: 'none',
              cursor: 'pointer',
              boxSizing: 'border-box',
              textTransform: 'capitalize',
            },
          })}
        </View>
      ) : (
        <>
          <TouchableOpacity
            style={styles.dateSelector}
            onPress={() => setShowPicker(true)}
            activeOpacity={0.8}
          >
            <Ionicons
              name="calendar-outline"
              size={19}
              color={theme.colors.primary}
            />
            <Text style={styles.dateSelectorText} numberOfLines={1}>
              {formatDisplayDate(date)}
            </Text>
            <Ionicons
              name="chevron-down"
              size={18}
              color={theme.colors.textMuted}
            />
          </TouchableOpacity>

          {showPicker && (
            <DateTimePicker
              value={date}
              mode="date"
              display="default"
              onChange={onChangeDate}
              minimumDate={new Date()}
            />
          )}
        </>
      )}

      <View style={styles.slotHeaderRow}>
        <Text style={styles.stepLabel}>2. Créneau disponible</Text>
        {!slotsLoading && (
          <Text style={styles.slotCount}>
            {availableCount} libre{availableCount > 1 ? 's' : ''}
          </Text>
        )}
      </View>

      {slotsLoading ? (
        <View style={styles.slotsLoadingBox}>
          <ActivityIndicator size="small" color={theme.colors.primary} />
        </View>
      ) : slots.length === 0 ? (
        <View style={styles.noSlotBox}>
          <Ionicons
            name="time-outline"
            size={26}
            color={theme.colors.textLight}
          />
          <Text style={styles.noSlotTitle}>Aucun créneau ce jour-là</Text>
          <Text style={styles.noSlotText}>
            Essayez une autre date ou un autre terrain.
          </Text>
        </View>
      ) : (
        <View style={styles.slotsGrid}>
          {slots.map((slot) => {
            const isSelected = selectedSlot === slot.start_time;
            return (
              <TouchableOpacity
                key={slot.start_time}
                disabled={!slot.available}
                onPress={() => setSelectedSlot(slot.start_time)}
                style={[
                  styles.slotPill,
                  !slot.available && styles.slotPillDisabled,
                  isSelected && styles.slotPillSelected,
                ]}
                activeOpacity={0.75}
              >
                <Ionicons
                  name={
                    !slot.available
                      ? 'close-circle-outline'
                      : isSelected
                      ? 'checkmark-circle'
                      : 'time-outline'
                  }
                  size={16}
                  color={
                    !slot.available
                      ? theme.colors.textLight
                      : isSelected
                      ? '#FFFFFF'
                      : theme.colors.primary
                  }
                />
                <Text
                  style={[
                    styles.slotPillText,
                    !slot.available && styles.slotPillTextDisabled,
                    isSelected && styles.slotPillTextSelected,
                  ]}
                >
                  {slot.start_time} - {slot.end_time}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {isOwnerOrAdmin ? (
        <View style={styles.infoNotice}>
          <Ionicons
            name="information-circle-outline"
            size={18}
            color={theme.colors.textMuted}
          />
          <Text style={styles.infoNoticeText}>
            Vous êtes connecté en tant que {user?.role}. Seuls les clients
            peuvent réserver.
          </Text>
        </View>
      ) : (
        <>
          <Button
            title={
              selectedSlot
                ? `Réserver ${selectedSlot} - ${
                    slots.find((s) => s.start_time === selectedSlot)?.end_time ||
                    ''
                  }`
                : 'Sélectionnez un créneau'
            }
            iconName="calendar-outline"
            onPress={handleReserve}
            loading={reserving}
            disabled={!selectedSlot}
            style={{ marginTop: theme.spacing.md }}
          />
          <Text style={styles.bookingHint}>
            Le propriétaire devra confirmer votre demande. Le paiement se fait
            sur place.
          </Text>
        </>
      )}
    </View>
  );

  // ---------- CONTENU DESCRIPTIF (colonne gauche) ----------
  const DescriptionBlock = (
    <>
      <View style={styles.sectionBlock}>
        <Text style={styles.sectionHeading}>Description</Text>
        <Text style={styles.descriptionText}>
          {terrain.description ||
            "Ce terrain n'a pas encore de description détaillée."}
        </Text>
      </View>

      <View style={styles.practicalGrid}>
        <View style={styles.practicalItem}>
          <View style={styles.practicalIcon}>
            <Ionicons
              name="time-outline"
              size={20}
              color={theme.colors.secondary}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.practicalTitle}>Créneaux de 2h</Text>
            <Text style={styles.practicalSub}>Durée fixe par réservation</Text>
          </View>
        </View>

        <View style={styles.practicalItem}>
          <View style={styles.practicalIcon}>
            <Ionicons
              name="cash-outline"
              size={20}
              color={theme.colors.secondary}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.practicalTitle}>Paiement sur place</Text>
            <Text style={styles.practicalSub}>Auprès du propriétaire</Text>
          </View>
        </View>

        <View style={styles.practicalItem}>
          <View style={styles.practicalIcon}>
            <Ionicons
              name="shield-checkmark-outline"
              size={20}
              color={theme.colors.secondary}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.practicalTitle}>Validation rapide</Text>
            <Text style={styles.practicalSub}>
              Le propriétaire confirme votre créneau
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.ownerCard}>
        <View style={styles.ownerAvatar}>
          <Text style={styles.ownerAvatarText}>
            {terrain.owner_name.charAt(0).toUpperCase()}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.ownerLabel}>Proposé par</Text>
          <Text style={styles.ownerName}>{terrain.owner_name}</Text>
        </View>
        <Ionicons
          name="shield-checkmark"
          size={20}
          color={theme.colors.secondary}
        />
      </View>
    </>
  );

  return (
    <View style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 48 }}
      >
        {/* ---------- BANNIÈRE HERO (photo du terrain) ---------- */}
        <View style={styles.hero}>
          {hasImage ? (
            <Image
              source={{ uri: imageUri! }}
              style={styles.heroImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.heroPlaceholder}>
              <View style={styles.placeholderCircleLarge} />
              <View style={styles.placeholderCircleSmall} />
              <Ionicons
                name="football"
                size={72}
                color={theme.colors.secondary}
              />
              <Text style={styles.placeholderLabel}>Photo à venir</Text>
            </View>
          )}

          <View style={styles.heroOverlay} />

          <View style={[styles.heroInner, isDesktop && styles.heroInnerDesktop]}>
            <View style={styles.heroTopRow}>
              <TouchableOpacity
                style={styles.backCircle}
                onPress={handleGoBack}
                activeOpacity={0.8}
              >
                <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.heroBrand}
                onPress={() => router.push('/')}
                activeOpacity={0.85}
              >
                <View style={styles.heroLogoBox}>
                  <Image
                    source={LOGO_ICON}
                    style={styles.heroLogo}
                    resizeMode="cover"
                  />
                </View>
                <View style={styles.heroBrandTextRow}>
                  <Text style={styles.heroBrandFoot}>FOOT</Text>
                  <Text style={styles.heroBrandBook}>BOOK</Text>
                </View>
              </TouchableOpacity>
            </View>

            <View>
              <View style={styles.heroTypeBadge}>
                <Text style={styles.heroTypeBadgeText}>{terrain.type}</Text>
              </View>
              <Text style={styles.heroTitle} numberOfLines={2}>
                {terrain.name}
              </Text>
              <View style={styles.heroLocationRow}>
                <Ionicons
                  name="location-outline"
                  size={16}
                  color="#E2E8F0"
                />
                <Text style={styles.heroLocationText} numberOfLines={1}>
                  {terrain.location}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* ---------- CONTENU ---------- */}
        <View style={[styles.content, isDesktop && styles.contentDesktop]}>
          {isDesktop ? (
            <View style={styles.desktopGrid}>
              <View style={styles.leftColumn}>
                <Text style={styles.titleDesktop}>{terrain.name}</Text>
                {DescriptionBlock}
              </View>
              <View style={styles.rightColumn}>{BookingCard}</View>
            </View>
          ) : (
            <View>
              {BookingCard}
              <View style={{ height: 20 }} />
              {DescriptionBlock}
            </View>
          )}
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
  errorText: {
    color: theme.colors.danger,
    fontSize: 16,
    fontFamily: theme.fonts.medium,
  },

  // ---------- HERO / BANNIÈRE ----------
  hero: {
    position: 'relative',
    overflow: 'hidden',
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    backgroundColor: theme.colors.primary,
  },
  heroImage: {
    width: '100%',
    height: Platform.OS === 'web' ? 340 : 280,
  },
  heroPlaceholder: {
    width: '100%',
    height: Platform.OS === 'web' ? 340 : 280,
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  placeholderCircleLarge: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(22, 163, 74, 0.15)',
    top: -90,
    right: -60,
  },
  placeholderCircleSmall: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    bottom: -50,
    left: -40,
  },
  placeholderLabel: {
    color: '#94A3B8',
    fontSize: 13,
    fontFamily: theme.fonts.medium,
    marginTop: 10,
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(11, 17, 32, 0.62)',
  },
  heroInner: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: Platform.OS === 'web' ? 28 : 48,
    paddingBottom: 22,
    paddingHorizontal: theme.spacing.md,
    justifyContent: 'space-between',
  },
  heroInnerDesktop: {
    maxWidth: 1150,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: theme.spacing.lg,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroBrand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  heroLogoBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    backgroundColor: '#0B1120',
    shadowColor: '#16A34A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.45,
    shadowRadius: 6,
    elevation: 3,
  },
  heroLogo: { width: '100%', height: '100%' },
  heroBrandTextRow: { flexDirection: 'row', alignItems: 'center' },
  heroBrandFoot: {
    fontSize: 15,
    fontFamily: theme.fonts.black,
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  heroBrandBook: {
    fontSize: 15,
    fontFamily: theme.fonts.black,
    color: '#4ADE80',
    letterSpacing: 1,
  },
  heroTypeBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: theme.radius.full,
    marginBottom: 8,
  },
  heroTypeBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontFamily: theme.fonts.bold,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: Platform.OS === 'web' ? 30 : 24,
    fontFamily: theme.fonts.bold,
    lineHeight: Platform.OS === 'web' ? 36 : 30,
    marginBottom: 6,
  },
  heroLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  heroLocationText: {
    color: '#E2E8F0',
    fontSize: 14,
    fontFamily: theme.fonts.medium,
  },

  // ---------- CONTENU ----------
  content: {
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.lg,
  },
  contentDesktop: {
    maxWidth: 1150,
    paddingHorizontal: theme.spacing.lg,
  },
  desktopGrid: {
    flexDirection: 'row',
    gap: 32,
    alignItems: 'flex-start',
  },
  leftColumn: { flex: 1.4 },
  rightColumn: { flex: 1, minWidth: 340 },
  titleDesktop: {
    fontSize: 26,
    fontFamily: theme.fonts.bold,
    color: theme.colors.text,
    marginBottom: 16,
  },

  // ---------- DESCRIPTION / INFOS PRATIQUES / OWNER ----------
  sectionBlock: { marginBottom: 20 },
  sectionHeading: {
    fontSize: 18,
    fontFamily: theme.fonts.bold,
    color: theme.colors.text,
    marginBottom: 8,
  },
  descriptionText: {
    fontSize: 15,
    fontFamily: theme.fonts.regular,
    color: theme.colors.textMuted,
    lineHeight: 23,
  },
  practicalGrid: {
    backgroundColor: theme.colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 16,
    gap: 14,
    marginBottom: 20,
  },
  practicalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  practicalIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: theme.colors.secondaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  practicalTitle: {
    fontSize: 14,
    fontFamily: theme.fonts.semibold,
    color: theme.colors.text,
  },
  practicalSub: {
    fontSize: 12,
    fontFamily: theme.fonts.regular,
    color: theme.colors.textMuted,
    marginTop: 2,
  },
  ownerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 14,
    gap: 12,
  },
  ownerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ownerAvatarText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontFamily: theme.fonts.bold,
  },
  ownerLabel: {
    fontSize: 12,
    fontFamily: theme.fonts.regular,
    color: theme.colors.textMuted,
  },
  ownerName: {
    fontSize: 15,
    fontFamily: theme.fonts.bold,
    color: theme.colors.text,
    marginTop: 2,
  },

  // ---------- CARTE DE RÉSERVATION ----------
  bookingCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 22,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 6,
  },
  priceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  priceAmount: {
    fontSize: 26,
    fontFamily: theme.fonts.black,
    color: theme.colors.secondary,
  },
  priceSub: {
    fontSize: 12,
    fontFamily: theme.fonts.regular,
    color: theme.colors.textMuted,
    marginTop: 2,
  },
  typeChip: {
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: theme.radius.full,
  },
  typeChipText: {
    fontSize: 11,
    fontFamily: theme.fonts.bold,
    color: '#0284C7',
    textTransform: 'uppercase',
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border,
    marginVertical: 18,
  },
  stepLabel: {
    fontSize: 13,
    fontFamily: theme.fonts.bold,
    color: theme.colors.text,
    marginBottom: 10,
  },
  quickDatesRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  quickDateChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
  },
  quickDateChipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  quickDateText: {
    fontSize: 12,
    fontFamily: theme.fonts.semibold,
    color: theme.colors.textMuted,
  },
  quickDateTextActive: { color: '#FFFFFF' },

  // 🌐 Web date input wrapper
  webDateWrapper: {
    marginBottom: 20,
  },

  dateSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 10,
    marginBottom: 20,
  },
  dateSelectorText: {
    flex: 1,
    fontSize: 14,
    fontFamily: theme.fonts.semibold,
    color: theme.colors.text,
    textTransform: 'capitalize',
  },
  slotHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  slotCount: {
    fontSize: 12,
    fontFamily: theme.fonts.semibold,
    color: theme.colors.secondary,
  },
  slotsLoadingBox: { paddingVertical: 24, alignItems: 'center' },
  noSlotBox: {
    backgroundColor: theme.colors.background,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: theme.colors.border,
    padding: 20,
    alignItems: 'center',
    marginBottom: 8,
  },
  noSlotTitle: {
    fontSize: 14,
    fontFamily: theme.fonts.bold,
    color: theme.colors.text,
    marginTop: 8,
  },
  noSlotText: {
    fontSize: 12,
    fontFamily: theme.fonts.regular,
    color: theme.colors.textMuted,
    marginTop: 4,
    textAlign: 'center',
  },
  slotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  slotPill: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: theme.radius.md,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: theme.colors.border,
  },
  slotPillSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  slotPillDisabled: {
    backgroundColor: '#F1F5F9',
    borderColor: '#E2E8F0',
  },
  slotPillText: {
    fontSize: 13,
    fontFamily: theme.fonts.semibold,
    color: theme.colors.text,
  },
  slotPillTextSelected: { color: '#FFFFFF' },
  slotPillTextDisabled: {
    color: theme.colors.textLight,
    textDecorationLine: 'line-through',
  },
  infoNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: theme.spacing.md,
    padding: 12,
    backgroundColor: theme.colors.background,
    borderRadius: theme.radius.md,
  },
  infoNoticeText: {
    flex: 1,
    fontSize: 12,
    fontFamily: theme.fonts.regular,
    color: theme.colors.textMuted,
  },
  bookingHint: {
    fontSize: 12,
    fontFamily: theme.fonts.regular,
    color: theme.colors.textMuted,
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 17,
  },
});