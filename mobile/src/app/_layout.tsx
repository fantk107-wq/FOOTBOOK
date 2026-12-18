import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  View, StyleSheet, useWindowDimensions, Platform, ActivityIndicator,
  Animated, TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import { ToastProvider } from '../contexts/ToastContext';
import { UIProvider, useUI } from '../contexts/UIContext';
import { Sidebar } from '../components/navigation/Sidebar';
import { BottomNav } from '../components/navigation/BottomNav';
import { theme } from '../theme';
import {
  useFonts, Inter_400Regular, Inter_500Medium, Inter_600SemiBold,
  Inter_700Bold, Inter_900Black,
} from '@expo-google-fonts/inter';

const SIDEBAR_WIDTH = 268;

function AppLayout() {
  const { width } = useWindowDimensions();
  const { loading } = useAuth();
  const { sidebarOpen, toggleSidebar, sidebarAnim } = useUI();
  const isDesktop = Platform.OS === 'web' && width >= 768;

  const sidebarWidth = sidebarAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, SIDEBAR_WIDTH],
  });

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.root, isDesktop && styles.rootDesktop]}>
      {/* ---------- SIDEBAR COLONNE (desktop) ---------- */}
      {isDesktop && (
        <Animated.View style={[styles.sidebarWrapper, { width: sidebarWidth }]}>
          <View style={styles.sidebarInner}>
            <Sidebar />
          </View>
        </Animated.View>
      )}

      {/* ---------- CONTENU (prend tout l'espace restant) ---------- */}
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
          <Stack.Screen name="edit-terrain" />
          <Stack.Screen name="manage-schedules" />
          <Stack.Screen name="owner-dashboard" />
          <Stack.Screen name="admin-dashboard" />
          <Stack.Screen name="admin-users" />
          <Stack.Screen name="profile" />
          <Stack.Screen name="how-it-works" />
          <Stack.Screen name="help" />
        </Stack>
      </View>

      {/* ---------- HAMBURGER FLOTTANT (seulement quand la sidebar est fermée) ---------- */}
      {isDesktop && !sidebarOpen && (
        <TouchableOpacity
          style={styles.hamburger}
          onPress={toggleSidebar}
          activeOpacity={0.85}
        >
          <Ionicons name="menu" size={22} color="#FFFFFF" />
        </TouchableOpacity>
      )}

      {/* ---------- MOBILE : BottomNav ---------- */}
      {!isDesktop && <BottomNav />}
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular, Inter_500Medium, Inter_600SemiBold,
    Inter_700Bold, Inter_900Black,
  });

  if (!fontsLoaded) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <AuthProvider>
      <ToastProvider>
        <UIProvider>
          <AppLayout />
          <StatusBar style="auto" />
        </UIProvider>
      </ToastProvider>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: theme.colors.background,
    overflow: 'hidden',
  },
  rootDesktop: {
    flexDirection: 'row',
  },
  sidebarWrapper: {
    overflow: 'hidden',
    height: '100%',
  },
  sidebarInner: {
    width: SIDEBAR_WIDTH,
    height: '100%',
  },
  content: {
    flex: 1,
    width: '100%',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
  hamburger: {
    position: 'absolute',
    top: 16,
    left: 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 110,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
});