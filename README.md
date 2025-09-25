# AlwaysUpdated - Application Mobile React Native

### Résumé rapide
Mon application est 100% utilisable hors ligne et dispose d'une liste de contacts fixes avec appel direct.
J'ai choisis de thématiser mon application sur l'univers de la saga "Resident Evil".
L'interface est responsive et le thème graphique colle à l'univers.

### Écran principal
- 2 onglets : "Obstacles" et "Contacts"  
- Liste des obstacles avec leurs coordonnées GPS
- Bouton de suppression associé à chaque obstacle
- Bouton "+" pour ajouter un nouvel obstacle

### Écran d'ajout d'obstable
- Champ description
- Bouton GPS pour position automatique
- Saisie manuelle latitude/longitude
- Validation des données

### Fonctionnalités testables
1. Ajouter un obstacle avec description
2. Utiliser le GPS (sur téléphone)
3. Saisir des coordonnées manuellement  
4. Supprimer un obstacle
5. Appeler un contact
6. Vérifier la persistance des données (relancer l'app)

### Technologies utilisées

- **React Native** avec TypeScript
- **Expo** pour le développement
- **AsyncStorage** pour le stockage local
- **Expo Location** pour la géolocalisation
- **React Navigation** pour la navigation
