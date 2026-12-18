import { useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { API_URL } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { theme } from '../theme';
import { Header } from '../components/ui/Header';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Ionicons } from '@expo/vector-icons';
import { useToast } from '../contexts/ToastContext';

export default function AddTerrainScreen() {
  const { token } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === 'web' && width >= 768;

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [type, setType] = useState('5 contre 5');
  const [price, setPrice] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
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

      if (image) {
        const filename = image.split('/').pop()?.split('?')[0] || `photo_${Date.now()}.jpg`;
        const match = /\.(\w+)$/.exec(filename);
        const fileType = match ? `image/${match[1].toLowerCase()}` : 'image/jpeg';
        
        formData.append('image', {
          uri: image,
          name: filename,
          type: fileType,
        } as any);
      }

      const response = await fetch(`${API_URL}/api/terrains`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Erreur lors de la création.');
      
      showToast('Terrain créé avec succès ! En attente de validation.', 'success');
      
      // Redirection sécurisée
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace('/my-terrains'); // Ou '/owner-dashboard'
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Erreur lors de la création.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={[styles.contentWrapper, isDesktop && styles.contentWrapperDesktop]}>
        <Header title="Nouveau terrain" showBackButton={true} />

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
          <Card>
            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <Input
              label="Nom du terrain *"
              value={name}
              onChangeText={setName}
              placeholder="Ex: Terrain Itaosy Elite"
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
                  style={[styles.typeButton, type === t && styles.typeButtonActive]}
                  onPress={() => setType(t)}
                >
                  <Text style={[styles.typeText, type === t && styles.typeTextActive]}>{t}</Text>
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
            <TouchableOpacity style={styles.imagePickerBtn} onPress={pickImage}>
              <Ionicons name="camera-outline" size={22} color={theme.colors.primary} />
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
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
  },
  contentWrapper: {
    flex: 1,
    width: '100%',
    paddingTop: 40,
    paddingHorizontal: theme.spacing.md,
  },
  contentWrapperDesktop: {
    maxWidth: 800,
    paddingTop: theme.spacing.lg,
  },
  errorText: {
    color: theme.colors.danger,
    backgroundColor: '#FEF2F2',
    padding: theme.spacing.sm,
    borderRadius: theme.radius.sm,
    marginBottom: theme.spacing.md,
    textAlign: 'center',
    fontWeight: '500',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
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
    fontWeight: '600',
    fontSize: 13,
  },
  typeTextActive: {
    color: '#FFF',
  },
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
    fontWeight: '600',
    fontSize: 14,
  },
  previewImage: {
    width: '100%',
    height: 200,
    borderRadius: theme.radius.md,
    marginTop: theme.spacing.md,
  },
});