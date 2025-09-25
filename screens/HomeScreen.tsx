import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  FlatList, 
  Alert,
  Linking
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Contact {
  id: string;
  name: string;
  phone: string;
}

interface Obstacle {
  id: string;
  description: string;
  latitude?: number;
  longitude?: number;
  createdAt: string;
}

interface HomeScreenProps {
  navigation: any;
}

const CONTACTS: Contact[] = [
  { id: '1', name: 'Léon KENNEDY', phone: '01-23-45-67-89' },
  { id: '2', name: 'Jill VALENTINE', phone: '01-23-45-67-90' },
  { id: '3', name: 'Barry BURTON', phone: '01-23-45-67-99' },
  { id: '4', name: 'Chris REDFIELD', phone: '01-23-45-67-96' },
  { id: '5', name: 'Albert WESKER', phone: '01-23-45-67-92' }
];

export default function HomeScreen({ navigation }: HomeScreenProps) {
  const [obstacles, setObstacles] = useState<Obstacle[]>([]);
  const [activeTab, setActiveTab] = useState<'obstacles' | 'contacts'>('obstacles');

  const loadObstacles = async () => {
    try {
      const data = await AsyncStorage.getItem('obstacles');
      console.log('Données chargées:', data);
      if (data) {
        const parsedData = JSON.parse(data);
        console.log('Obstacles parsés:', parsedData);
        setObstacles(parsedData);
      }
    } catch (error) {
      console.log('Erreur chargement:', error);
    }
  };

  useEffect(() => {
    loadObstacles();
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadObstacles();
    });
    return unsubscribe;
  }, [navigation]);

  const deleteObstacle = async (id: string) => {
    console.log('DEBUT suppression obstacle:', id);
    console.log('Obstacles actuels:', obstacles);
    
    Alert.alert(
      'Confirmer la suppression',
      'Voulez-vous vraiment supprimer cet obstacle ?',
      [
        {
          text: 'Annuler',
          style: 'cancel',
          onPress: () => console.log('Suppression annulée')
        },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            console.log('Suppression confirmée pour:', id);
            try {
              const newObstacles = obstacles.filter(obs => obs.id !== id);
              console.log('Nouveaux obstacles:', newObstacles);
              
              await AsyncStorage.setItem('obstacles', JSON.stringify(newObstacles));
              console.log('Sauvegardé dans AsyncStorage');
              
              setObstacles(newObstacles);
              console.log('State mis à jour');
              
              Alert.alert('Succès', 'Obstacle supprimé avec succès !');
            } catch (error) {
              console.log('Erreur lors de la suppression:', error);
              Alert.alert('Erreur', 'Impossible de supprimer l\'obstacle');
            }
          }
        }
      ]
    );
  };

  const callContact = (phone: string) => {
    Alert.alert(
      'Appeler un contact',
      `Voulez-vous appeler ${phone} ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        { 
          text: 'Appeler', 
          onPress: () => Linking.openURL(`tel:${phone}`)
        }
      ]
    );
  };

  const renderObstacle = ({ item }: { item: Obstacle }) => {
    console.log('Rendu obstacle:', item);
    
    return (
      <View style={styles.item}>
        <View style={styles.itemContent}>
          <Text style={styles.itemText}>{item.description}</Text>
          {item.latitude && item.longitude ? (
            <Text style={styles.coords}>
              📍 {item.latitude.toFixed(4)}, {item.longitude.toFixed(4)}
            </Text>
          ) : (
            <Text style={styles.noCoords}>
              📍 Coordonnées GPS non renseignées
            </Text>
          )}
        </View>
        <TouchableOpacity 
          style={styles.deleteBtn}
          onPress={() => {
            console.log('CLIC sur bouton suppression, ID:', item.id);
            deleteObstacle(item.id);
          }}
        >
          <Text style={styles.deleteBtnText}>✕</Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderContact = ({ item }: { item: Contact }) => (
    <TouchableOpacity 
      style={styles.item}
      onPress={() => callContact(item.phone)}
    >
      <View style={styles.itemContent}>
        <Text style={styles.itemText}>{item.name}</Text>
        <Text style={styles.phone}>{item.phone}</Text>
      </View>
      <Text style={styles.callIcon}>📞</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Always Updated</Text>
        <Text style={styles.title}>Raccoon City</Text>
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'obstacles' && styles.activeTab]}
          onPress={() => setActiveTab('obstacles')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'obstacles' && styles.activeTabText
          ]}>
            Obstacles ({obstacles.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'contacts' && styles.activeTab]}
          onPress={() => setActiveTab('contacts')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'contacts' && styles.activeTabText
          ]}>
            Contacts ({CONTACTS.length})
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'obstacles' ? (
        <View style={styles.content}>
          {obstacles.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                Aucun obstacle enregistré.{'\n'}
                Appuyez sur + pour en ajouter un.
              </Text>
            </View>
          ) : (
            <FlatList
              data={obstacles}
              renderItem={renderObstacle}
              keyExtractor={(item: Obstacle) => item.id}
              style={styles.list}
            />
          )}
          
          <TouchableOpacity 
            style={styles.addBtn}
            onPress={() => {
              console.log('Navigation vers AddObstacle');
              navigation.navigate('AddObstacle');
            }}
          >
            <Text style={styles.addBtnText}>+</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={CONTACTS}
          renderItem={renderContact}
          keyExtractor={(item: Contact) => item.id}
          style={styles.list}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b0b0b',
  },
  header: {
    backgroundColor: '#1a1a1a',
    padding: 25,
    paddingTop: 55,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: '#8b0000',
    shadowColor: '#8b0000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.6,
    shadowRadius: 10,
    elevation: 12,
  },
  title: {
    fontSize: 28,
    color: '#e50914',
    fontWeight: '900',
    letterSpacing: 2,
    textTransform: 'uppercase',
    textShadowColor: '#000',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 6,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#1a1a1a',
    marginHorizontal: 15,
    marginTop: -15,
    borderRadius: 12,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#8b0000',
  },
  tab: {
    flex: 1,
    padding: 16,
    alignItems: 'center',
    borderRadius: 12,
    margin: 3,
  },
  activeTab: {
    backgroundColor: '#8b0000',
  },
  tabText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#aaa',
  },
  activeTabText: {
    color: '#fff',
  },
  content: {
    flex: 1,
    paddingTop: 20,
  },
  list: {
    flex: 1,
    paddingHorizontal: 5,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
    lineHeight: 28,
    fontWeight: '500',
  },
  item: {
    backgroundColor: '#1a1a1a',
    padding: 20,
    margin: 12,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.6,
    shadowRadius: 10,
    elevation: 6,
    borderLeftWidth: 4,
    borderLeftColor: '#8b0000',
  },
  itemContent: {
    flex: 1,
  },
  itemText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#f5f5f5',
    marginBottom: 2,
  },
  coords: {
    fontSize: 14,
    color: '#ff3333',
    marginTop: 8,
    fontStyle: 'italic',
    fontWeight: '500',
    backgroundColor: '#330000',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  noCoords: {
    fontSize: 14,
    color: '#ffae00',
    marginTop: 8,
    fontStyle: 'italic',
    fontWeight: '500',
    backgroundColor: '#332200',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  phone: {
    fontSize: 15,
    color: '#ff3333',
    marginTop: 6,
    fontWeight: '600',
    backgroundColor: '#330000',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  deleteBtn: {
    backgroundColor: '#8b0000',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 15,
    shadowColor: '#8b0000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.6,
    shadowRadius: 6,
    elevation: 6,
  },
  deleteBtnText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 18,
  },
  callIcon: {
    fontSize: 28,
    marginLeft: 15,
    color: '#e50914',
  },
  addBtn: {
    position: 'absolute',
    right: 25,
    bottom: 25,
    backgroundColor: '#8b0000',
    width: 65,
    height: 65,
    borderRadius: 32.5,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 12,
    shadowColor: '#8b0000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.6,
    shadowRadius: 12,
    borderWidth: 2,
    borderColor: '#222',
  },
  addBtnText: {
    color: 'white',
    fontSize: 32,
    fontWeight: 'bold',
    textShadowColor: '#000',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 3,
  },
});
