import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';

interface HeaderProps {
  title: string;
  showBackButton?: boolean;
  rightElement?: React.ReactNode;
}

// ... (imports et interface restent identiques)

export function Header({ title, showBackButton = true, rightElement }: HeaderProps) {
  const router = useRouter();

  const handleGoBack = () => {
    // Si on peut revenir en arrière dans l'historique, on le fait
    if (router.canGoBack()) {
      router.back();
    } else {
      // Sinon, on redirige vers l'accueil
      router.replace('/');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.leftContainer}>
        {showBackButton && (
          <TouchableOpacity onPress={handleGoBack} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
          </TouchableOpacity>
        )}
        <Text style={styles.title}>{title}</Text>
      </View>
      {rightElement && <View>{rightElement}</View>}
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  leftContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  backButton: {
    marginRight: theme.spacing.sm,
    padding: 4,
  },
  title: {
    fontFamily: theme.fonts.bold,
    fontSize: 22,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
});