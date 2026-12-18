import { Platform } from 'react-native';

// Sur Web → localhost (fonctionne toujours sur PC)
// Sur mobile (Expo Go) → l'IP de ton PC sur le Wi-Fi
export const API_URL =
  Platform.OS === 'web'
    ? 'http://localhost:3000'
    : 'http://192.168.1.70:3000';

export async function fetchData(endpoint) {
  try {
    const response = await fetch(`${API_URL}${endpoint}`);
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Erreur serveur');
    }
    return data;
  } catch (error) {
    console.error('Erreur API:', error);
    throw error;
  }
}