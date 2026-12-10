import { useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { initialParkingSpots, ParkingSpot } from '../data/parkingData';

/* Squelette de l'Étape 1 dans src/app/index.tsx */
export default function Index() {
  const [spots, setSpots] = useState<ParkingSpot[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {

    let active = true;

    const loadParkingData = async () => {
      try {
        await new Promise((resolve) => setTimeout(resolve, 300));
        if (active) {
          setSpots(initialParkingSpots);
        }
      } catch (caughtError) {
        const message =
          caughtError instanceof Error
            ? caughtError.message
            : 'Erreur inconnue de récupération des données';
        console.error('Erreur de récupération des données du parking:', caughtError);
        if (active) {
          setError(message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadParkingData();
    return () => {
      active = false;
    };
  }, []);

  const total = spots.length;
  const freeCount = spots.filter((spot) => spot.state === 'Libre').length;
  const occupiedCount = total - freeCount;
  const filteredSpots = useMemo(() => {
    const normalizedQuery = query.toLowerCase();
    return spots.filter(
      (spot) =>
        spot.id.toLowerCase().includes(normalizedQuery) ||
        spot.state.toLowerCase().includes(normalizedQuery),
    );
  }, [query, spots]);
  const toggleP01 = () => {
    setSpots((currentSpots) =>
      currentSpots.map((spot) =>
        spot.id === 'P01'
          ? { ...spot, state: spot.state === 'Libre' ? 'Occupée' : 'Libre' }
          : spot,
      ),
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Text style={styles.loader}>Chargement des données du parking en cours...</Text>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Text style={styles.error}>Impossible de charger les données : {error}</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.mainContainer}>
        <View style={styles.headerZone}>
          <Text style={styles.headerText}>Smart Parking</Text>
          <Text style={styles.subtitle}>Campus FSTE · Places à proximité</Text>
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
          <View style={[styles.card, styles.occupiedCard]}><Text>Occupées: {occupiedCount}</Text></View>
        </View>
        <View style={styles.listZone}>
          <Text style={styles.sectionTitle}>Places proches de vous</Text>
          <FlatList
            data={filteredSpots}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.spotRow}>
                <Text style={styles.spotText}>
                  • {item.id} - {item.state} ({item.distance})
                </Text>
              </View>
            )}
          />
        </View>
        <View style={styles.actionsZone}>
          <Pressable
            style={styles.primaryButton}
            onPress={() => Alert.alert('Carte', 'Ouverture de la carte...')}
          >
            <Text style={styles.primaryButtonText}>Voir sur la carte</Text>
          </Pressable>
          <Pressable
            style={styles.secondaryButton}
            onPress={() => {
              toggleP01();
              Alert.alert('Statut', 'Statut P01 modifié');
            }}
          >
            <Text style={styles.secondaryButtonText}>
              Simuler changement statut P01
            </Text>
          </Pressable>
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
  secondaryButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#0066FF',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#0066FF',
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