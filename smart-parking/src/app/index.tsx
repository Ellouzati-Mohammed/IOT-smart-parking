import { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ParkingSpot } from '../data/parkingData';

const FOG_API_URL = process.env.EXPO_PUBLIC_FOG_API_URL?.replace(/\/$/, '');

type FogSpot = {
  id: string;
  etat: 'LIBRE' | 'OCCUPEE' | 'HORS_LIGNE';
  distance: number | null;
};

function parseFogSpots(data: unknown): ParkingSpot[] {
  if (!Array.isArray(data)) {
    throw new Error('Réponse invalide du serveur fog');
  }

  return data.map((item: unknown): ParkingSpot => {
    if (!item || typeof item !== 'object') {
      throw new Error('Données de place invalides reçues du serveur fog');
    }

    const spot = item as FogSpot;
    if (typeof spot.id !== 'string' || !['LIBRE', 'OCCUPEE', 'HORS_LIGNE'].includes(spot.etat)) {
      throw new Error('Données de place invalides reçues du serveur fog');
    }

    return {
      id: spot.id,
      state: spot.etat === 'LIBRE' ? 'Libre' : spot.etat === 'OCCUPEE' ? 'Occupée' : 'Hors ligne',
      distance: typeof spot.distance === 'number' ? `${spot.distance} cm` : '—',
    };
  });
}

export default function Index() {
  const [spots, setSpots] = useState<ParkingSpot[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    let timeout: ReturnType<typeof setTimeout> | undefined;

    const loadParkingData = async () => {
      try {
        if (!FOG_API_URL) {
          throw new Error('Configurez EXPO_PUBLIC_FOG_API_URL dans le fichier .env');
        }

        const response = await fetch(`${FOG_API_URL}/api/parking`);
        if (!response.ok) {
          throw new Error(`Le serveur fog a répondu HTTP ${response.status}`);
        }

        const data: unknown = await response.json();
        if (active) {
          setSpots(parseFogSpots(data));
          setError(null);
        }
      } catch (caughtError) {
        const message =
          caughtError instanceof Error
            ? caughtError.message
            : 'Erreur inconnue de récupération des données du fog';
        if (active) {
          setError(message);
        }
      } finally {
        if (active) {
          setLoading(false);
          timeout = setTimeout(() => void loadParkingData(), 5000);
        }
      }
    };

    void loadParkingData();
    return () => {
      active = false;
      if (timeout) clearTimeout(timeout);
    };
  }, [refreshKey]);

  const total = spots.length;
  const freeCount = spots.filter((spot) => spot.state === 'Libre').length;
  const occupiedCount = spots.filter((spot) => spot.state === 'Occupée').length;
  const filteredSpots = useMemo(() => {
    const normalizedQuery = query.toLowerCase();
    return spots.filter(
      (spot) =>
        spot.id.toLowerCase().includes(normalizedQuery) ||
        spot.state.toLowerCase().includes(normalizedQuery),
    );
  }, [query, spots]);
  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Text style={styles.loader}>Chargement des données du parking en cours...</Text>
      </SafeAreaView>
    );
  }

  if (error && spots.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.errorContainer}>
          <Text style={styles.error}>Impossible de charger les données du fog : {error}</Text>
          <Pressable style={styles.primaryButton} onPress={() => setRefreshKey((key) => key + 1)}>
            <Text style={styles.primaryButtonText}>Réessayer</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.mainContainer}>
        <View style={styles.headerZone}>
          <Text style={styles.headerText}>Smart Parking</Text>
          <Text style={styles.subtitle}>Campus FSTE · Données en direct du fog</Text>
        </View>
        <TextInput
          style={styles.searchZone}
          value={query}
          onChangeText={setQuery}
          placeholder="Rechercher une place (ex. P01)..."
          placeholderTextColor="#94A3B8"
        />
        <View style={styles.statsZone}>
          <View style={[styles.card, styles.totalCard]}><Text>Total: {total}</Text></View>
          <View style={[styles.card, styles.availableCard]}><Text>Libres: {freeCount}</Text></View>
          <View style={[styles.card, styles.occupiedCard]}>
            <Text>Occupées: {occupiedCount}</Text>
            <Text>Hors ligne: {total - freeCount - occupiedCount}</Text>
          </View>
        </View>
        <View style={styles.listZone}>
          <Text style={styles.sectionTitle}>Places proches de vous</Text>
          <FlatList
            data={filteredSpots}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.spotRow}>
                <Text style={styles.spotText}>
                  {item.id} - {item.state} ({item.distance})
                </Text>
              </View>
            )}
          />
        </View>
        <View style={styles.actionsZone}>
          <Pressable
            style={styles.primaryButton}
            onPress={() => setRefreshKey((key) => key + 1)}
          >
            <Text style={styles.primaryButtonText}>Actualiser maintenant</Text>
          </Pressable>
          {error ? <Text style={styles.error}>Actualisation impossible : {error}</Text> : null}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  loader: {
    color: '#032B59',
    fontSize: 16,
    padding: 20,
  },
  error: {
    color: '#B91C1C',
    fontSize: 16,
    padding: 20,
  },
  errorContainer: {
    padding: 20,
    gap: 12,
  },
  mainContainer: {
    flex: 1,
    padding: 20,
  },
  headerZone: {
    marginBottom: 20,
  },
  headerText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#032B59',
  },
  subtitle: {
    color: '#64748B',
    fontSize: 14,
    marginTop: 4,
  },
  searchZone: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 12,
    marginBottom: 16,
  },
  statsZone: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  card: {
    borderRadius: 12,
    padding: 14,
    width: '31.5%',
  },
  totalCard: {
    backgroundColor: '#EBF3FF',
  },
  availableCard: {
    backgroundColor: '#E6F8F0',
  },
  occupiedCard: {
    backgroundColor: '#FEE2E2',
  },
  listZone: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    color: '#032B59',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  actionsZone: {
    gap: 10,
  },
  primaryButton: {
    backgroundColor: '#0066FF',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  spotRow: {
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingVertical: 12,
  },
  spotText: {
    color: '#1E293B',
    fontSize: 15,
  },
});