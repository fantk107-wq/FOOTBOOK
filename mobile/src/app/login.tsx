import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { theme } from '../theme';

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
      <View style={styles.header}>
        <Text style={styles.title}>FOOTBOOK</Text>
        <Text style={styles.subtitle}>Connectez-vous à votre compte</Text>
      </View>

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
        onPress={handleLogin} 
        loading={loading} 
        iconName="log-in-outline"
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
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 36,
    fontWeight: '900',
    color: theme.colors.primary,
    letterSpacing: 1,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: theme.colors.textMuted,
  },
  errorText: {
    color: theme.colors.danger,
    textAlign: 'center',
    marginBottom: 16,
    fontSize: 14,
  },
});