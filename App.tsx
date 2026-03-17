import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import * as Location from 'expo-location';

type DeliveryStatus = 'pending' | 'active' | 'done';

type Delivery = {
  id: string;
  cep: string;
  number: string;
  street: string;
  neighborhood: string;
  city: string;
  state: string;
  fullAddress: string;
  latitude: number | null;
  longitude: number | null;
  status: DeliveryStatus;
};

type Coordinates = {
  latitude: number;
  longitude: number;
};

const STATUS_PENDING: DeliveryStatus = 'pending';
const STATUS_ACTIVE: DeliveryStatus = 'active';
const STATUS_DONE: DeliveryStatus = 'done';

export default function App() {
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [currentLocation, setCurrentLocation] = useState<Coordinates | null>(null);

  const [cep, setCep] = useState('');
  const [number, setNumber] = useState('');
  const [street, setStreet] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [city, setCity] = useState('');
  const [stateUf, setStateUf] = useState('');

  const [loadingCep, setLoadingCep] = useState(false);
  const [loadingAdd, setLoadingAdd] = useState(false);

  useEffect(() => {
    requestLocationPermission();
  }, []);

  async function requestLocationPermission() {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert(
          'Permissão negada',
          'A localização é necessária para otimizar a rota.'
        );
        return;
      }

      const loc = await Location.getCurrentPositionAsync({});
      setCurrentLocation({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });
    } catch (error) {
      console.error('Erro ao obter localização:', error);
    }
  }

  function sanitizeCep(value: string) {
    return value.replace(/\D/g, '').slice(0, 8);
  }

  async function handleCepLookup(inputCep?: string) {
    const cleanCep = sanitizeCep(inputCep ?? cep);

    if (cleanCep.length !== 8) {
      Alert.alert('CEP inválido', 'Digite um CEP com 8 números.');
      return;
    }

    try {
      setLoadingCep(true);

      const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
      const data = await response.json();

      if (data.erro) {
        Alert.alert('CEP não encontrado', 'Verifique o CEP informado.');
        return;
      }

      setStreet(data.logradouro ?? '');
      setNeighborhood(data.bairro ?? '');
      setCity(data.localidade ?? '');
      setStateUf(data.uf ?? '');
      setCep(cleanCep);
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Não foi possível consultar o CEP.');
    } finally {
      setLoadingCep(false);
    }
  }

  async function geocodeAddress(address: string): Promise<Coordinates | null> {
    try {
      const results = await Location.geocodeAsync(address);

      if (!results || results.length === 0) {
        return null;
      }

      return {
        latitude: results[0].latitude,
        longitude: results[0].longitude,
      };
    } catch (error) {
      console.error('Erro no geocode:', error);
      return null;
    }
  }

  async function addDelivery() {
    if (!cep || !number || !street || !city || !stateUf) {
      Alert.alert('Campos obrigatórios', 'Preencha CEP, número, rua, cidade e UF.');
      return;
    }

    try {
      setLoadingAdd(true);

      const address = `${street}, ${number}, ${neighborhood}, ${city} - ${stateUf}, Brasil`;
      const coords = await geocodeAddress(address);

      const newDelivery: Delivery = {
        id: `${Date.now()}`,
        cep,
        number,
        street,
        neighborhood,
        city,
        state: stateUf,
        fullAddress: address,
        latitude: coords?.latitude ?? null,
        longitude: coords?.longitude ?? null,
        status: deliveries.length === 0 ? STATUS_ACTIVE : STATUS_PENDING,
      };

      const updated: Delivery[] = [...deliveries, newDelivery];
      const optimized = optimizeRoute(updated, currentLocation);

      setDeliveries(markFirstAsActive(optimized));
      clearForm();
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Não foi possível adicionar a entrega.');
    } finally {
      setLoadingAdd(false);
    }
  }

  function clearForm() {
    setCep('');
    setNumber('');
    setStreet('');
    setNeighborhood('');
    setCity('');
    setStateUf('');
  }

  function markFirstAsActive(list: Delivery[]): Delivery[] {
    const pendingOrActive = list.filter((d) => d.status !== STATUS_DONE);

    if (pendingOrActive.length === 0) {
      return list;
    }

    let activeAssigned = false;

    return list.map((item): Delivery => {
      if (item.status === STATUS_DONE) {
        return item;
      }

      if (!activeAssigned) {
        activeAssigned = true;
        return { ...item, status: STATUS_ACTIVE };
      }

      return { ...item, status: STATUS_PENDING };
    });
  }

  function haversineDistance(a: Coordinates, b: Coordinates) {
    const toRad = (value: number) => (value * Math.PI) / 180;
    const R = 6371;

    const dLat = toRad(b.latitude - a.latitude);
    const dLon = toRad(b.longitude - a.longitude);

    const lat1 = toRad(a.latitude);
    const lat2 = toRad(b.latitude);

    const x =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);

    const y = 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
    return R * y;
  }

  function optimizeRoute(list: Delivery[], origin: Coordinates | null): Delivery[] {
    const doneItems = list.filter((d) => d.status === STATUS_DONE);
    const openItems = list.filter(
      (d) => d.status !== STATUS_DONE && d.latitude !== null && d.longitude !== null
    );
    const withoutCoords = list.filter(
      (d) => d.status !== STATUS_DONE && (d.latitude === null || d.longitude === null)
    );

    if (!origin || openItems.length <= 1) {
      return [...doneItems, ...openItems, ...withoutCoords];
    }

    const remaining = [...openItems];
    const ordered: Delivery[] = [];
    let currentPoint = { ...origin };

    while (remaining.length > 0) {
      let bestIndex = 0;
      let bestDistance = Number.MAX_SAFE_INTEGER;

      for (let i = 0; i < remaining.length; i++) {
        const item = remaining[i];
        const distance = haversineDistance(currentPoint, {
          latitude: item.latitude!,
          longitude: item.longitude!,
        });

        if (distance < bestDistance) {
          bestDistance = distance;
          bestIndex = i;
        }
      }

      const next = remaining.splice(bestIndex, 1)[0];
      ordered.push(next);
      currentPoint = {
        latitude: next.latitude!,
        longitude: next.longitude!,
      };
    }

    return [...doneItems, ...ordered, ...withoutCoords];
  }

  function recalculateRouteFromCurrentPosition() {
    const openItems = deliveries.filter((d) => d.status !== STATUS_DONE);
    const doneItems = deliveries.filter((d) => d.status === STATUS_DONE);
    const optimizedOpen = optimizeRoute(openItems, currentLocation);

    setDeliveries(markFirstAsActive([...doneItems, ...optimizedOpen]));
  }

  function moveDelivery(index: number, direction: 'up' | 'down') {
    const doneItems = deliveries.filter((d) => d.status === STATUS_DONE);
    const openItems = deliveries.filter((d) => d.status !== STATUS_DONE);

    const clickedItem = deliveries[index];
    const actualIndex = openItems.findIndex((d) => d.id === clickedItem.id);

    if (actualIndex < 0) return;

    const targetIndex = direction === 'up' ? actualIndex - 1 : actualIndex + 1;

    if (targetIndex < 0 || targetIndex >= openItems.length) return;

    const reordered = [...openItems];
    [reordered[actualIndex], reordered[targetIndex]] = [
      reordered[targetIndex],
      reordered[actualIndex],
    ];

    setDeliveries(markFirstAsActive([...doneItems, ...reordered]));
  }

  function markArrival(deliveryId: string) {
    const updated: Delivery[] = deliveries.map((item): Delivery =>
      item.id === deliveryId ? { ...item, status: STATUS_DONE } : item
    );

    const activeDone = updated.find((d) => d.id === deliveryId);

    const nextOrigin =
      activeDone?.latitude != null && activeDone?.longitude != null
        ? { latitude: activeDone.latitude, longitude: activeDone.longitude }
        : currentLocation;

    const doneItems = updated.filter((d) => d.status === STATUS_DONE);
    const openItems = updated.filter((d) => d.status !== STATUS_DONE);

    const optimizedOpen = optimizeRoute(openItems, nextOrigin);
    const finalList = markFirstAsActive([...doneItems, ...optimizedOpen]);

    setDeliveries(finalList);
  }

  function deleteDelivery(id: string) {
    const updated = deliveries.filter((item) => item.id !== id);
    setDeliveries(markFirstAsActive(updated));
  }

  const activeDelivery = useMemo(
    () => deliveries.find((d) => d.status === STATUS_ACTIVE),
    [deliveries]
  );

  const polylineCoordinates = useMemo(() => {
    const routePoints: Coordinates[] = [];

    if (currentLocation) {
      routePoints.push(currentLocation);
    }

    deliveries
      .filter(
        (d) => d.status !== STATUS_DONE && d.latitude !== null && d.longitude !== null
      )
      .forEach((d) => {
        routePoints.push({
          latitude: d.latitude!,
          longitude: d.longitude!,
        });
      });

    return routePoints;
  }, [deliveries, currentLocation]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Roteirizador do Entregador</Text>
        <Text style={styles.subtitle}>
          Cadastro de clientes, rota otimizada e edição manual da sequência
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Novo cliente</Text>

          <TextInput
            placeholder="CEP"
            style={styles.input}
            keyboardType="numeric"
            value={cep}
            onChangeText={(text) => setCep(sanitizeCep(text))}
            onBlur={() => {
              if (cep.length === 8) handleCepLookup(cep);
            }}
          />

          <TextInput
            placeholder="Número da residência"
            style={styles.input}
            keyboardType="numeric"
            value={number}
            onChangeText={setNumber}
          />

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => handleCepLookup()}
          >
            <Text style={styles.buttonText}>
              {loadingCep ? 'Buscando CEP...' : 'Buscar endereço pelo CEP'}
            </Text>
          </TouchableOpacity>

          <TextInput
            placeholder="Rua"
            style={styles.input}
            value={street}
            onChangeText={setStreet}
          />

          <TextInput
            placeholder="Bairro"
            style={styles.input}
            value={neighborhood}
            onChangeText={setNeighborhood}
          />

          <TextInput
            placeholder="Cidade"
            style={styles.input}
            value={city}
            onChangeText={setCity}
          />

          <TextInput
            placeholder="UF"
            style={styles.input}
            value={stateUf}
            onChangeText={(text) => setStateUf(text.toUpperCase())}
            maxLength={2}
            autoCapitalize="characters"
          />

          <TouchableOpacity style={styles.primaryButton} onPress={addDelivery}>
            <Text style={styles.buttonText}>
              {loadingAdd ? 'Adicionando...' : 'Adicionar entrega'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Ações da rota</Text>

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={recalculateRouteFromCurrentPosition}
          >
            <Text style={styles.buttonText}>Recalcular rota otimizada</Text>
          </TouchableOpacity>

          {activeDelivery ? (
            <View style={styles.activeBox}>
              <Text style={styles.activeLabel}>Cliente ativo</Text>
              <Text style={styles.activeText}>{activeDelivery.fullAddress}</Text>

              <TouchableOpacity
                style={styles.successButton}
                onPress={() => markArrival(activeDelivery.id)}
              >
                <Text style={styles.buttonText}>Cheguei neste endereço</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <Text style={styles.emptyText}>Nenhuma entrega ativa no momento.</Text>
          )}
        </View>

        <View style={styles.mapCard}>
          <Text style={styles.cardTitle}>Mapa da rota</Text>

          <MapView
            style={styles.map}
            initialRegion={{
              latitude: currentLocation?.latitude ?? -23.55052,
              longitude: currentLocation?.longitude ?? -46.633308,
              latitudeDelta: 0.15,
              longitudeDelta: 0.15,
            }}
          >
            {currentLocation && (
              <Marker coordinate={currentLocation} title="Minha localização" pinColor="blue" />
            )}

            {deliveries.map((item, index) => {
              if (item.latitude === null || item.longitude === null) return null;

              return (
                <Marker
                  key={item.id}
                  coordinate={{
                    latitude: item.latitude,
                    longitude: item.longitude,
                  }}
                  title={`${index + 1} - ${item.status.toUpperCase()}`}
                  description={item.fullAddress}
                  pinColor={
                    item.status === STATUS_DONE
                      ? 'green'
                      : item.status === STATUS_ACTIVE
                      ? 'orange'
                      : 'red'
                  }
                />
              );
            })}

            {polylineCoordinates.length > 1 && (
              <Polyline coordinates={polylineCoordinates} strokeWidth={4} />
            )}
          </MapView>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Sequência de entregas</Text>

          {deliveries.length === 0 ? (
            <Text style={styles.emptyText}>Nenhum endereço cadastrado.</Text>
          ) : (
            <FlatList
              data={deliveries}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              renderItem={({ item, index }) => (
                <View style={styles.deliveryItem}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.deliveryTitle}>
                      #{index + 1} -{' '}
                      {item.status === STATUS_DONE
                        ? 'Concluído'
                        : item.status === STATUS_ACTIVE
                        ? 'Ativo'
                        : 'Pendente'}
                    </Text>
                    <Text style={styles.deliveryAddress}>{item.fullAddress}</Text>
                  </View>

                  {item.status !== STATUS_DONE && (
                    <View style={styles.actionsColumn}>
                      <TouchableOpacity
                        style={styles.smallButton}
                        onPress={() => moveDelivery(index, 'up')}
                      >
                        <Text style={styles.smallButtonText}>↑</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.smallButton}
                        onPress={() => moveDelivery(index, 'down')}
                      >
                        <Text style={styles.smallButtonText}>↓</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.deleteButton}
                        onPress={() => deleteDelivery(item.id)}
                      >
                        <Text style={styles.smallButtonText}>X</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              )}
            />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FB',
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#555',
    marginBottom: 16,
  },
  card: {
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 14,
    marginBottom: 16,
    elevation: 2,
  },
  mapCard: {
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 14,
    marginBottom: 16,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  input: {
    backgroundColor: '#F1F4F8',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 10,
  },
  primaryButton: {
    backgroundColor: '#1E88E5',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 6,
  },
  secondaryButton: {
    backgroundColor: '#6C757D',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  successButton: {
    backgroundColor: '#2E7D32',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  deleteButton: {
    backgroundColor: '#D32F2F',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginTop: 6,
  },
  smallButton: {
    backgroundColor: '#455A64',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginTop: 6,
  },
  smallButtonText: {
    color: '#FFF',
    fontWeight: '700',
  },
  buttonText: {
    color: '#FFF',
    fontWeight: '700',
  },
  activeBox: {
    marginTop: 12,
    backgroundColor: '#FFF8E1',
    padding: 12,
    borderRadius: 10,
  },
  activeLabel: {
    fontWeight: '700',
    marginBottom: 6,
  },
  activeText: {
    color: '#333',
  },
  map: {
    width: '100%',
    height: 320,
    borderRadius: 12,
  },
  deliveryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
  },
  deliveryTitle: {
    fontWeight: '700',
    marginBottom: 4,
  },
  deliveryAddress: {
    color: '#444',
    fontSize: 13,
  },
  actionsColumn: {
    marginLeft: 12,
    alignItems: 'center',
  },
  emptyText: {
    color: '#666',
  },
});