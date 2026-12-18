import { useState } from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../theme';
import { Card } from '../components/ui/Card';
import { Footer } from '../components/ui/Footer';

const FAQ = [
  {
    q: 'Combien de temps dure une réservation ?',
    a: 'Chaque réservation dure exactement 2 heures. Les créneaux sont définis automatiquement en fonction des horaires d’ouverture du terrain.',
  },
  {
    q: 'Comment se passe le paiement ?',
    a: 'Pour cette version, aucun paiement en ligne n’est requis. Vous payez directement le propriétaire sur place le jour de votre réservation.',
  },
  {
    q: 'Que se passe-t-il après ma demande ?',
    a: 'Le propriétaire reçoit votre demande et doit la confirmer. Une fois confirmée, votre numéro est partagé avec lui pour faciliter la rencontre.',
  },
  {
    q: 'Puis-je annuler une réservation ?',
    a: 'Oui, vous pouvez annuler une réservation en attente ou confirmée depuis l’écran « Mes réservations ».',
  },
  {
    q: 'Comment devenir propriétaire ?',
    a: 'Créez un compte en choisissant le rôle « Propriétaire », puis ajoutez vos terrains depuis votre tableau de bord.',
  },
];

export default function HelpScreen() {
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === 'web' && width >= 900;
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <View style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        {/* Zone qui pousse le footer en bas */}
        <View style={{ flex: 1 }}>
          <View style={[styles.container, isDesktop && styles.containerDesktop]}>
            <Text style={styles.sectionTitle}>Questions fréquentes</Text>

            {FAQ.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <Card key={item.q} style={styles.faqCard}>
                  <TouchableOpacity
                    style={styles.faqHeader}
                    onPress={() => setOpenIndex(isOpen ? null : idx)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.faqQuestion}>{item.q}</Text>
                    <Ionicons
                      name={isOpen ? 'chevron-up' : 'chevron-down'}
                      size={20}
                      color={theme.colors.textMuted}
                    />
                  </TouchableOpacity>
                  {isOpen && <Text style={styles.faqAnswer}>{item.a}</Text>}
                </Card>
              );
            })}

            <Text style={[styles.sectionTitle, { marginTop: 24 }]}>
              Nous contacter
            </Text>

            <Card style={styles.contactCard}>
              <View style={styles.contactRow}>
                <View style={styles.contactIcon}>
                  <Ionicons
                    name="mail-outline"
                    size={20}
                    color={theme.colors.secondary}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.contactLabel}>Email</Text>
                  <Text style={styles.contactValue}>support@footbook.mg</Text>
                </View>
              </View>

              <View style={styles.contactRow}>
                <View style={styles.contactIcon}>
                  <Ionicons
                    name="call-outline"
                    size={20}
                    color={theme.colors.secondary}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.contactLabel}>Téléphone</Text>
                  <Text style={styles.contactValue}>+261 34 00 000 00</Text>
                </View>
              </View>

              <View style={styles.contactRow}>
                <View style={styles.contactIcon}>
                  <Ionicons
                    name="location-outline"
                    size={20}
                    color={theme.colors.secondary}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.contactLabel}>Zone couverte</Text>
                  <Text style={styles.contactValue}>
                    Itaosy et alentours, Madagascar
                  </Text>
                </View>
              </View>
            </Card>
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
  sectionTitle: {
    fontSize: 18,
    fontFamily: theme.fonts.bold,
    color: theme.colors.text,
    marginBottom: 12,
  },
  faqCard: {
    padding: 16,
    marginBottom: 10,
  },
  faqHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  faqQuestion: {
    fontSize: 15,
    fontFamily: theme.fonts.semibold,
    color: theme.colors.text,
    flex: 1,
  },
  faqAnswer: {
    marginTop: 12,
    fontSize: 14,
    fontFamily: theme.fonts.regular,
    color: theme.colors.textMuted,
    lineHeight: 21,
  },
  contactCard: {
    padding: 16,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 10,
  },
  contactIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: theme.colors.secondaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contactLabel: {
    fontSize: 12,
    fontFamily: theme.fonts.medium,
    color: theme.colors.textMuted,
  },
  contactValue: {
    fontSize: 15,
    fontFamily: theme.fonts.semibold,
    color: theme.colors.text,
    marginTop: 2,
  },
});