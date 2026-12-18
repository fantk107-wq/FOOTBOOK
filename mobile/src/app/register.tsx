import { useState } from 'react';
import {
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { theme } from '../theme';

const LOGO_WORDMARK = require('../../assets/images/logo-wordmark.png');

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<'client' | 'owner'>('client');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { register } = useAuth();
  const router = useRouter();

  const handleRegister = async () => {
    if (!name || !email || !password || !phone) {
      setError('Tous les champs sont obligatoires.');
      return;
    }
    try {
      setLoading(true);
      setError('');
      await register(name, email, password, phone, role);
      router.replace('/');
    } catch (err: any) {
      setError(err.message || "Erreur lors de l'inscription.");
    } finally {
      setLoading(false);
    }
  };

  const handleBackToLogin = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/login');
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.wrapper}>
        {/* Badge wordmark */}
        <View style={styles.logoBadge}>
          <Image source={LOGO_WORDMARK} style={styles.logoImage} resizeMode="contain" />
        </View>
        <Text style={styles.subtitle}>Créez votre compte FootBook</Text>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <Input
          label="Nom complet"
          placeholder="Ex : Rabe Andriamana"
          value={name}
          onChangeText={setName}
          iconName="person-outline"
        />

        <Input
          label="Adresse Email"
          placeholder="exemple@email.com"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          iconName="mail-outline"
        />

        <Input
          label="Mot de passe"
          placeholder="Choisissez un mot de passe"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          iconName="lock-closed-outline"
        />

        <Input
          label="Numéro de téléphone"
          placeholder="Ex : +261 34 00 000 00"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          iconName="call-outline"
        />

        {/* Choix du rôle */}
        <Text style={styles.roleLabel}>Je m'inscris en tant que</Text>
        <View style={styles.roleRow}>
          <TouchableOpacity
            style={[styles.roleCard, role === 'client' && styles.roleCardActive]}
            onPress={() => setRole('client')}
            activeOpacity={0.85}
          >
            <View
              style={[
                styles.roleIconCircle,
                role === 'client' && styles.roleIconCircleActive,
              ]}
            >
              <Ionicons
                name="person-outline"
                size={20}
                color={role === 'client' ? '#FFFFFF' : theme.colors.primary}
              />
            </View>
            <Text
              style={[styles.roleTitle, role === 'client' && styles.roleTitleActive]}
            >
              Client
            </Text>
            <Text
              style={[styles.roleDesc, role === 'client' && styles.roleDescActive]}
            >
              Réserver des terrains
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.roleCard, role === 'owner' && styles.roleCardActive]}
            onPress={() => setRole('owner')}
            activeOpacity={0.85}
          >
            <View
              style={[
                styles.roleIconCircle,
                role === 'owner' && styles.roleIconCircleActive,
              ]}
            >
              <Ionicons
                name="football-outline"
                size={20}
                color={role === 'owner' ? '#FFFFFF' : theme.colors.primary}
              />
            </View>
            <Text
              style={[styles.roleTitle, role === 'owner' && styles.roleTitleActive]}
            >
              Propriétaire
            </Text>
            <Text
              style={[styles.roleDesc, role === 'owner' && styles.roleDescActive]}
            >
              Publier mes terrains
            </Text>
          </TouchableOpacity>
        </View>

        <Button
          title="Créer mon compte"
          iconName="checkmark-circle-outline"
          onPress={handleRegister}
          loading={loading}
          style={{ marginTop: 20 }}
        />

        <TouchableOpacity onPress={handleBackToLogin} style={styles.linkContainer}>
          <Text style={styles.linkText}>
            Déjà un compte ? <Text style={styles.linkTextBold}>Se connecter</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: theme.colors.background,
    paddingVertical: Platform.OS === 'web' ? 40 : 60,
    paddingHorizontal: 24,
  },
  wrapper: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
  },
  logoBadge: {
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  logoImage: {
    width: 220,
    height: 70,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: theme.fonts.medium,
    color: theme.colors.textMuted,
    textAlign: 'center',
    marginBottom: 28,
  },
  errorText: {
    color: theme.colors.danger,
    textAlign: 'center',
    marginBottom: 16,
    fontSize: 14,
    fontFamily: theme.fonts.medium,
  },

  // --- Choix du rôle ---
  roleLabel: {
    fontSize: 14,
    fontFamily: theme.fonts.semibold,
    color: theme.colors.text,
    marginBottom: 10,
    marginTop: 4,
  },
  roleRow: {
    flexDirection: 'row',
    gap: 12,
  },
  roleCard: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    paddingVertical: 16,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  roleCardActive: {
    borderColor: theme.colors.secondary,
    backgroundColor: theme.colors.secondaryLight,
  },
  roleIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  roleIconCircleActive: {
    backgroundColor: theme.colors.secondary,
    borderColor: theme.colors.secondary,
  },
  roleTitle: {
    fontSize: 15,
    fontFamily: theme.fonts.bold,
    color: theme.colors.text,
    marginBottom: 4,
  },
  roleTitleActive: {
    color: theme.colors.secondary,
  },
  roleDesc: {
    fontSize: 12,
    fontFamily: theme.fonts.regular,
    color: theme.colors.textMuted,
    textAlign: 'center',
    lineHeight: 16,
  },
  roleDescActive: {
    color: theme.colors.text,
  },

  // --- Lien bas ---
  linkContainer: {
    marginTop: 18,
    alignItems: 'center',
  },
  linkText: {
    fontSize: 14,
    fontFamily: theme.fonts.regular,
    color: theme.colors.textMuted,
  },
  linkTextBold: {
    color: theme.colors.primary,
    fontFamily: theme.fonts.bold,
  },
});