import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  Alert,
  ActivityIndicator,
  ScrollView
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';

interface AddObstacleScreenProps {
  navigation: any;
}

interface Obstacle {
  id: string;
  description: string;
  latitude?: number;
  longitude?: number;
  createdAt: string;
}

export default function AddObstacleScreen({ navigation }: AddObstacleScreenProps) {
  const [description, setDescription] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [loading, setLoading] = useState(false);

  const getLocation = async () => {
    setLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission refusée', 'L\'accès au GPS est nécessaire pour obtenir votre position.');
        setLoading(false);
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      setLatitude(location.coords.latitude.toString());
      setLongitude(location.coords.longitude.toString());
      Alert.alert('Succès', 'Position GPS récupérée avec succès !');
    } catch (error) {
      Alert.alert('Erreur GPS', 'Impossible de récupérer la position. Vérifiez que le GPS est activé.');
    }
    setLoading(false);
  };

  const saveObstacle = async () => {
    if (!description.trim()) {
      Alert.alert('Erreur', 'Veuillez saisir une description pour l\'obstacle.');
      return;
    }

    try {
      const obstacle: Obstacle = {
        id: Date.now().toString(),
        description: description.trim(),
        createdAt: new Date().toISOString()
      };

      if (latitude && longitude) {
        obstacle.latitude = parseFloat(latitude);
        obstacle.longitude = parseFloat(longitude);
      }

      const existing = await AsyncStorage.getItem('obstacles');
      const obstacles: Obstacle[] = existing ? JSON.parse(existing) : [];
      
      obstacles.push(obstacle);
      
      await AsyncStorage.setItem('obstacles', JSON.stringify(obstacles));
      
      Alert.alert(
        'Succès', 
        'Obstacle ajouté avec succès !',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de sauvegarder l\'obstacle.');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backBtn}>← Retour</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Nouvel Obstacle</Text>
      </View>

      <ScrollView 
        contentContainerStyle={styles.form}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.label}>Description</Text>
        <TextInput
          style={styles.textArea}
          value={description}
          onChangeText={setDescription}
          placeholder="Un zombie ? Un escadron Umbrella Corp ? Nemesis en personne ? Indiquez de quel type d'obstacle il s'agit."
          placeholderTextColor="#999"
          multiline
          numberOfLines={4}
        />

        <Text style={styles.label}>Position GPS</Text>
        <TouchableOpacity 
          style={styles.gpsBtn}
          onPress={getLocation}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.gpsBtnText}>📍 Utiliser ma position</Text>
          )}
        </TouchableOpacity>

        <Text style={styles.subLabel}>ou saisir manuellement:</Text>
        
        <View style={styles.coordsRow}>
          <View style={styles.coordInput}>
            <Text style={styles.smallLabel}>Latitude</Text>
            <TextInput
              style={styles.input}
              value={latitude}
              onChangeText={setLatitude}
              placeholder="Tapez ici..."
              placeholderTextColor="#999"
              keyboardType="numeric"
            />
          </View>
          
          <View style={styles.coordInput}>
            <Text style={styles.smallLabel}>Longitude</Text>
            <TextInput
              style={styles.input}
              value={longitude}
              onChangeText={setLongitude}
              placeholder="Tapez ici..."
              placeholderTextColor="#999"
              keyboardType="numeric"
            />
          </View>
        </View>

        <View style={styles.buttons}>
          <TouchableOpacity 
            style={[styles.btn, styles.cancelBtn]}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.btnText}>Annuler</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.btn, styles.saveBtn]}
            onPress={saveObstacle}
          >
            <Text style={styles.btnText}>Enregistrer</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomSpace} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  header: {
    backgroundColor: '#111',
    padding: 25,
    paddingTop: 55,
    borderBottomWidth: 2,
    borderBottomColor: '#b30000',
    shadowColor: '#b30000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.8,
    shadowRadius: 12,
    elevation: 10,
  },
  backBtn: {
    color: '#ff3333',
    fontSize: 16,
    marginBottom: 15,
    fontWeight: '700',
    backgroundColor: '#260000',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#b30000',
  },
  title: {
    fontSize: 28,
    color: '#e50914',
    fontWeight: '900',
    letterSpacing: 2,
    textTransform: 'uppercase',
    textShadowColor: '#000',
    textShadowOffset: { width: 3, height: 3 },
    textShadowRadius: 6,
    textAlign: 'center',
  },
  form: {
    padding: 25,
    paddingBottom: 40,
  },
  label: {
    fontSize: 18,
    fontWeight: '800',
    color: '#ff4444',
    marginBottom: 12,
    marginTop: 20,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  textArea: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 18,
    height: 120,
    fontSize: 16,
    borderWidth: 2,
    borderColor: '#b30000',
    color: '#f5f5f5',
    textAlignVertical: 'top',
  },
  gpsBtn: {
    backgroundColor: '#8b0000',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 15,
    shadowColor: '#ff1a1a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.9,
    shadowRadius: 10,
    elevation: 6,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  gpsBtnText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  subLabel: {
    fontSize: 15,
    color: '#aaa',
    textAlign: 'center',
    marginTop: 25,
    marginBottom: 15,
    fontWeight: '500',
    fontStyle: 'italic',
  },
  coordsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 15,
  },
  coordInput: {
    flex: 1,
  },
  smallLabel: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 8,
    color: '#eee',
  },
  input: {
    backgroundColor: '#141414',
    borderRadius: 10,
    padding: 16,
    fontSize: 16,
    borderWidth: 2,
    borderColor: '#8b0000',
    color: '#f5f5f5',
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 40,
    gap: 15,
  },
  btn: {
    flex: 1,
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 6,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.7,
    shadowRadius: 8,
  },
  cancelBtn: {
    backgroundColor: '#333',
    borderWidth: 1,
    borderColor: '#666',
  },
  saveBtn: {
    backgroundColor: '#8b0000',
    borderWidth: 1,
    borderColor: '#ff3333',
    shadowColor: '#ff0000',
  },
  btnText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  bottomSpace: {
    height: 30,
  },
});
