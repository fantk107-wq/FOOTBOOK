import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { theme } from '../theme';

const LOGO_WORDMARK = require('../../assets/images/logo-wordmark.png');

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const router = useRouter();

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Veuillez remplir tous les champs.');
      return;
    }
    try {
      setLoading(true);
      setError('');
      await login(email, password);
      router.replace('/');
    } catch (err: any) {
      setError(err.message || 'Erreur de connexion.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.logoBadge}>
        <Image source={LOGO_WORDMARK} style={styles.logoImage} resizeMode="contain" />
      </View>
      <Text style={styles.subtitle}>Connectez-vous à votre compte</Text>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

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
        placeholder="Votre mot de passe"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        iconName="lock-closed-outline"
      />

      <Button
        title="Se connecter"
        iconName="log-in-outline"
        onPress={handleLogin}
        loading={loading}
        style={{ marginTop: 16 }}
      />

      <Button
        title="Créer un compte"
        variant="outline"
        onPress={() => router.push('/register')}
        style={{ marginTop: 12 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    padding: 24,
    justifyContent: 'center',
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
    marginBottom: 32,
  },
  errorText: {
    color: theme.colors.danger,
    textAlign: 'center',
    marginBottom: 16,
    fontSize: 14,
    fontFamily: theme.fonts.medium,
  },
});