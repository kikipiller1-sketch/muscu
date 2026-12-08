# Cahier des charges : appli salle de sport (copie, validé le 2026-12-08)

Source : https://claude.ai/artifact/5gjtJzeWcvhUBBDAGieQFN

## But
Une seule application iPhone qui réunit la préparation des séances, leur suivi et l'alimentation, et qui remplace Yazio. D'abord pour un usage personnel, avec une publication possible plus tard.

## Objectifs et limites
L'appli doit : proposer un programme selon l'objectif et les jours disponibles, entièrement modifiable ; permettre de créer un programme de zéro ; noter une séance en direct ; suivre calories et macros ; montrer les progrès.
Pas dans la version 1 : comptes et connexion, paiement, partage social, coach IA, Apple Watch, Android, import Yazio.
Échec si : noter une série prend plus de quelques secondes, l'appli ne marche pas sans réseau à la salle, ou enregistrer un repas habituel est plus long que dans Yazio.

## Fonctions
Programme : objectif (force, muscle, endurance), 2 à 6 jours, durée ; programmes types (corps entier 2-3 j, haut/bas 4 j, PPL 5-6 j) ; reps force 3-6, muscle 6-12, endurance 12-20 ; ~80 exercices + exercices perso.
Séance en direct : séance du jour à l'ouverture ; valeurs de la dernière fois préremplies, validation en un toucher ; chrono de repos qui sonne écran verrouillé ; ajouter/remplacer/passer un exercice ; séance conservée si l'appli est fermée ; suggestion d'augmenter la charge.
Alimentation : scan + recherche Open Food Facts (crédité) ; saisie manuelle ; 4 repas ; favoris, récents, repas enregistrés ; objectif calculé (poids, taille, âge, sexe, activité, but), modifiable, indicatif, pas de régime extrême.
Progrès : charges et records par exercice ; poids du corps ; séances par semaine ; moyennes 7 jours calories et protéines.

## Contraintes
iPhone, français, kg/g ; données sur le téléphone, export/restauration ; hors ligne sauf recherche d'aliments.

## Étapes
1 séances ; 2 programmes proposés ; 3 alimentation ; 4 courbes, sauvegarde, finitions.
