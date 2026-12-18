import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../theme';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Footer } from '../components/ui/Footer';

const STEPS = [
  {
    icon: 'search-outline' as const,
    title: '1. Trouvez votre terrain',
    description:
      'Parcourez les terrains disponibles à Itaosy et alentours, filtrez par type (5v5, 7v7, 11v11) et consultez les photos et tarifs.',
  },
  {
    icon: 'calendar-outline' as const,
    title: '2. Choisissez votre créneau',
    description:
      'Sélectionnez une date et l’un des créneaux de 2 heures disponibles. Chaque réservation dure exactement 2 heures.',
  },
  {
    icon: 'checkmark-circle-outline' as const,
    title: '3. Réservez en un clic',
    description:
      'Le propriétaire reçoit votre demande et la confirme. Vous n’avez plus qu’à vous présenter sur le terrain et payer sur place.',
  },
];

export default function HowItWorksScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === 'web' && width >= 900;

  return (
    <View style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        {/* Zone qui pousse le footer en bas */}
        <View style={{ flex: 1 }}>
          <View style={[styles.container, isDesktop && styles.containerDesktop]}>
            <View style={styles.hero}>
              <Text style={styles.heroTitle}>
                Réservez votre terrain en 3 étapes
              </Text>
              <Text style={styles.heroSubtitle}>
                FootBook vous met en relation directe avec les propriétaires de
                terrains de football.
              </Text>
            </View>

            {STEPS.map((step) => (
              <Card key={step.title} style={styles.stepCard}>
                <View style={styles.stepRow}>
                  <View style={styles.iconCircle}>
                    <Ionicons
                      name={step.icon}
                      size={26}
                      color={theme.colors.secondary}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.stepTitle}>{step.title}</Text>
                    <Text style={styles.stepDescription}>{step.description}</Text>
                  </View>
                </View>
              </Card>
            ))}

            <View style={styles.ctaBlock}>
              <Text style={styles.ctaTitle}>Prêt à jouer ?</Text>
              <Text style={styles.ctaSubtitle}>
                Découvrez les terrains disponibles près de chez vous.
              </Text>
              <Button
                title="Découvrir les terrains"
                iconName="football-outline"
                onPress={() => router.push('/')}
                style={{ marginTop: 16 }}
              />
            </View>
          </View>
        </View>

        {/* Footer pleine largeur, collé en bas */}
        <Footer />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  container: {
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: theme.spacing.md,
    paddingTop: Platform.OS === 'web' ? 40 : 64,
    paddingBottom: 40,
  },
  containerDesktop: {
    maxWidth: 800,
    paddingHorizontal: theme.spacing.lg,
  },
  hero: {
    marginBottom: 24,
  },
  heroTitle: {
    fontSize: 26,
    fontFamily: theme.fonts.bold,
    color: theme.colors.text,
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 15,
    fontFamily: theme.fonts.regular,
    color: theme.colors.textMuted,
    lineHeight: 22,
  },
  stepCard: {
    padding: 18,
    marginBottom: 14,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: theme.colors.secondaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepTitle: {
    fontSize: 16,
    fontFamily: theme.fonts.bold,
    color: theme.colors.text,
    marginBottom: 4,
  },
  stepDescription: {
    fontSize: 14,
    fontFamily: theme.fonts.regular,
    color: theme.colors.textMuted,
    lineHeight: 20,
  },
  ctaBlock: {
    marginTop: 24,
    padding: 24,
    borderRadius: 20,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
  },
  ctaTitle: {
    fontSize: 20,
    fontFamily: theme.fonts.bold,
    color: '#FFFFFF',
    marginBottom: 6,
  },
  ctaSubtitle: {
    fontSize: 14,
    fontFamily: theme.fonts.regular,
    color: '#CBD5E1',
    textAlign: 'center',
  },
});