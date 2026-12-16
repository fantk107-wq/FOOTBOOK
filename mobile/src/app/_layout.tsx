import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, StyleSheet, useWindowDimensions, Platform, ActivityIndicator } from 'react-native';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import { Sidebar } from '../components/navigation/Sidebar';
import { BottomNav } from '../components/navigation/BottomNav';
import { theme } from '../theme';

// On crée un composant interne pour pouvoir utiliser useAuth()
function AppLayout() {
  const { width } = useWindowDimensions();
  const { loading } = useAuth(); // On récupère l'état de chargement
  
  const isDesktop = Platform.OS === 'web' && width >= 768;

  // Si on est en train de charger l'utilisateur, on affiche un petit chargement
  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {isDesktop && <Sidebar />}
      
      <View style={styles.content}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="login" />
          <Stack.Screen name="register" />
          <Stack.Screen name="terrain/[id]" />
          <Stack.Screen name="mes-reservations" />
          <Stack.Screen name="my-terrains" />
          <Stack.Screen name="owner-reservations" />
          <Stack.Screen name="admin-terrains" />
          <Stack.Screen name="add-terrain" />
          <Stack.Screen name="manage-schedules" />
          <Stack.Screen name="profile" />
          <Stack.Screen name="owner-dashboard" />
          <Stack.Screen name="admin-dashboard" />
          <Stack.Screen name="admin-users" />
        </Stack>
      </View>

      {!isDesktop && <BottomNav />}
    </View>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <AppLayout />
      <StatusBar style="auto" />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: theme.colors.background,
  },
  content: {
    flex: 1,
  },
});