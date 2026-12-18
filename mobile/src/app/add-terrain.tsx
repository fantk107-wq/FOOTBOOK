import { useState } from 'react';
import {
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { theme } from '../theme';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';

const LOGO_ICON = require('../../assets/images/logo-icon.png');

/**
 * Ajoute une image au FormData de manière compatible Web et Mobile.
 * - Web : envoie un vrai Blob (le format { uri, name, type } n'est pas reconnu)
 * - Mobile : format natif { uri, name, type }
 */
async function appendImageToFormData(formData: FormData, uri: string) {
  const filename =
    uri.split('/').pop()?.split('?')[0] || `photo_${Date.now()}.jpg`;
  const match = /\.(\w+)$/.exec(filename);
  const fileType = match ? `image/${match[1].toLowerCase()}` : 'image/jpeg';

  if (Platform.OS === 'web') {
    const res = await fetch(uri);
    const blob = await res.blob();
    formData.append('image', blob, filename);
  } else {
    formData.append('image', {
      uri,
      name: filename,
      type: fileType,
    } as any);
  }
}

export default function AddTerrainScreen() {
  const { token } = useAuth();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === 'web' && width >= 900;

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [type, setType] = useState('5 contre 5');
  const [price, setPrice] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/my-terrains');
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });
    if (!result.canceled) setImage(result.assets[0].uri);
  };

  const handleSubmit = async () => {
    if (!name || !location || !price) {
      setError('Nom, localisation et prix sont obligatoires.');
      return;
    }
    try {
      setLoading(true);
      setError('');

      const formData = new FormData();
      formData.append('name', String(name));
      formData.append('description', String(description));
      formData.append('location', String(location));
      formData.append('type', String(type));
      formData.append('price_per_slot', String(price));

      // Envoi de l'image (compatible Web + Mobile)
      if (image) {
        await appendImageToFormData(formData, image);
      }

      const response = await fetch(`${API_URL}/api/terrains`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || 'Erreur lors de la création.');

      alert('Terrain créé avec succès ! En attente de validation.');

      if (router.canGoBack()) router.back();
      else router.replace('/my-terrains');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Erreur lors de la création.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ flex: 1 }}>
          {/* ---------- BANNIÈRE (owner style) ---------- */}
          <View style={styles.header}>
            <View style={styles.headerGlowTop} pointerEvents="none" />
            <View style={styles.headerGlowBottom} pointerEvents="none" />

            <View
              style={[
                styles.headerInner,
                isDesktop && styles.headerInnerDesktop,
              ]}
            >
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
                    <Image
                      source={LOGO_ICON}
                      style={styles.brandLogo}
                      resizeMode="cover"
                    />
                  </View>
                  <View style={styles.brandNameRow}>
                    <Text style={styles.brandFoot}>FOOT</Text>
                    <Text style={styles.brandBook}>BOOK</Text>
                  </View>
                </TouchableOpacity>
              </View>

              <Text style={styles.headerTitle}>Nouveau terrain</Text>

              <View style={styles.headerTagRow}>
                <Ionicons name="sparkles-outline" size={13} color="#4ADE80" />
                <Text style={styles.headerTag}>
                  AJOUTEZ UNE NOUVELLE INFRASTRUCTURE
                </Text>
              </View>
            </View>
          </View>

          {/* ---------- CONTENU CENTRÉ ---------- */}
          <View style={[styles.content, isDesktop && styles.contentDesktop]}>
            <Card>
              {error ? <Text style={styles.errorText}>{error}</Text> : null}

              <Input
                label="Nom du terrain *"
                value={name}
                onChangeText={setName}
                placeholder="Ex: Complexe Sportif Itaosy Elite"
                iconName="football-outline"
              />

              <Input
                label="Localisation *"
                value={location}
                onChangeText={setLocation}
                placeholder="Ex: Itaosy, Antananarivo"
                iconName="location-outline"
              />

              <Text style={styles.label}>Type de terrain *</Text>
              <View style={styles.typeContainer}>
                {['5 contre 5', '7 contre 7', '11 contre 11'].map((t) => (
                  <TouchableOpacity
                    key={t}
                    style={[
                      styles.typeButton,
                      type === t && styles.typeButtonActive,
                    ]}
                    onPress={() => setType(t)}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.typeText,
                        type === t && styles.typeTextActive,
                      ]}
                    >
                      {t}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Input
                label="Prix par créneau de 2h (Ar) *"
                value={price}
                onChangeText={setPrice}
                placeholder="Ex: 60000"
                keyboardType="numeric"
                iconName="cash-outline"
              />

              <Input
                label="Description"
                value={description}
                onChangeText={setDescription}
                placeholder="Description du terrain..."
                multiline
                style={{ height: 90, textAlignVertical: 'top' }}
              />

              <Text style={styles.label}>Photo du terrain</Text>
              <TouchableOpacity
                style={styles.imagePickerBtn}
                onPress={pickImage}
                activeOpacity={0.8}
              >
                <Ionicons
                  name="camera-outline"
                  size={22}
                  color={theme.colors.primary}
                />
                <Text style={styles.imagePickerText}>
                  {image ? 'Changer la photo' : 'Choisir une photo'}
                </Text>
              </TouchableOpacity>

              {image && (
                <Image source={{ uri: image }} style={styles.previewImage} />
              )}

              <Button
                title="Créer le terrain"
                iconName="checkmark-circle-outline"
                onPress={handleSubmit}
                loading={loading}
                style={{ marginTop: theme.spacing.lg }}
              />
            </Card>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },

  // ---------- BANNIÈRE (owner style) ----------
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
  errorText: {
    color: theme.colors.danger,
    backgroundColor: '#FEF2F2',
    padding: theme.spacing.sm,
    borderRadius: theme.radius.sm,
    marginBottom: theme.spacing.md,
    textAlign: 'center',
    fontFamily: theme.fonts.medium,
  },
  label: {
    fontSize: 14,
    fontFamily: theme.fonts.semibold,
    color: theme.colors.text,
    marginBottom: 6,
    marginTop: theme.spacing.sm,
  },
  typeContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: theme.spacing.md,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
  },
  typeButtonActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  typeText: {
    color: theme.colors.textMuted,
    fontFamily: theme.fonts.semibold,
    fontSize: 13,
  },
  typeTextActive: { color: '#FFFFFF' },
  imagePickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.background,
    padding: 14,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderStyle: 'dashed',
    gap: 8,
    marginTop: 4,
  },
  imagePickerText: {
    color: theme.colors.primary,
    fontFamily: theme.fonts.semibold,
    fontSize: 14,
  },
  previewImage: {
    width: '100%',
    height: 200,
    borderRadius: theme.radius.md,
    marginTop: theme.spacing.md,
  },
});