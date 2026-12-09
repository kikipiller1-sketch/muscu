# Muscu

Ton appli de salle : programme, séance en direct avec chrono de repos, repas (scan et Open Food Facts) et progrès. Toutes les données restent sur ton iPhone.

## L’essayer sur ton iPhone (gratuit)

Il te faut ton iPhone et ton ordinateur sur le même Wi-Fi.

1. **Sur l’iPhone** : installe **Expo Go** depuis l’App Store.
2. **Sur l’ordinateur** : installe **Node.js** version LTS depuis https://nodejs.org (prends la version recommandée).
3. Décompresse `muscu.zip`, puis ouvre un terminal **dans le dossier `muscu`** :
   - Windows : clic droit dans le dossier → « Ouvrir dans le Terminal ».
   - Mac : clic droit sur le dossier → « Nouveau terminal au dossier ».
4. Tape une seule fois (2 à 3 minutes) :
   ```
   npm install
   ```
5. Puis, à chaque fois que tu veux lancer l’appli :
   ```
   npx expo start
   ```
6. Un QR code s’affiche. Scanne-le avec l’appareil photo de l’iPhone : l’appli s’ouvre dans Expo Go.
7. La première fois, accepte les **notifications** (fin du repos, même écran verrouillé) et la **caméra** (scan des codes-barres).

Si le QR code ne marche pas (Wi-Fi d’école ou d’entreprise), lance plutôt `npx expo start --tunnel` et accepte l’installation proposée.

## Important : à la salle

Avec Expo Go, l’appli est chargée **depuis ton ordinateur**. Il doit rester allumé et sur le même réseau. C’est parfait pour essayer, pas pour la salle.

Pour l’avoir comme une vraie appli sur l’iPhone, utilisable partout sans ordinateur, il faut la « construire » :

- **Compte Apple Developer** (environ 99 $ par an) : on la construit en ligne avec `npx eas-cli build -p ios`, puis tu l’installes avec TestFlight. C’est aussi la voie pour la publier sur l’App Store plus tard.
- **Sans payer** : il faut un **Mac** avec Xcode, et réinstaller l’appli tous les 7 jours.

## Où sont les choses

- `src/domain/` : toutes les règles (programmes types, progression des charges, calories, statistiques). Testées.
- `src/app/` : les écrans (un fichier par écran).
- `src/store/` : les données enregistrées sur le téléphone.
- `npm test` lance les 106 tests, `npx tsc --noEmit` vérifie le code.

## Bon à savoir

- **Bilan** : sur « Aujourd’hui » et « Progrès », l’appli repère un exercice qui stagne, la fatigue, un muscle oublié, un programme trop chargé, un poids qui ne suit pas ton objectif, des protéines trop basses ou un journal incomplet. Chaque conseil a un bouton (semaine légère, nouvel objectif calorique…), rien ne change sans toi et tout s’annule.
- **Sauvegarde** : Profil (icône en haut de « Aujourd’hui ») → Exporter une sauvegarde. Fais-le de temps en temps.
- **Objectif calorique** : calcul indicatif (Mifflin-St Jeor), modifiable à la main, jamais sous ton métabolisme de base. Ce n’est pas un avis médical.
- **Hausse de charge** : quand toutes tes séries prévues ont atteint le haut de la fourchette de répétitions, l’appli propose +2,5 kg (+5 kg aux squats et soulevés de terre à la barre, +2 kg aux haltères).
- **Données alimentaires** : Open Food Facts, licence ODbL. La recherche en ligne est limitée à 10 par minute.
