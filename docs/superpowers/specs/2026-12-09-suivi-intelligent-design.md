# Suivi intelligent (sans IA) — design court

Validé par : en attente de Kylian (2026-12-09)

## Intention
Kylian ne veut pas d'IA (payante). Il veut que l'appli analyse ses séances, son poids et ses repas, lui dise ce qui bloque et propose quoi ajuster. Rien ne change sans qu'il touche un bouton ; tout se défait.

## Objectifs / non-objectifs / anti-objectifs
- Objectifs : 7 règles ci-dessous, bilan sur « Aujourd'hui » (3 conseils max) et liste complète dans « Progrès », un bouton d'action par conseil quand c'est possible, annulation.
- Non-objectifs : IA, Apple Santé, notifications, changements automatiques.
- Anti-objectifs : conseil tiré de trop peu de données (seuils minimum), avalanche de conseils, objectif calorique sous le métabolisme de base.

## Approches
Une seule sensée : règles pures dans `src/domain/insights.ts`, recalculées à l'affichage depuis les stores existants. Écarté : serveur (données déjà locales), notifications (non demandées), analyse stockée (périmée, plus complexe).

## Règles (seuils = choix de Claude)
1. Exercice qui stagne : ≥ 4 séances ; le meilleur 1RM estimé des 3 dernières ne dépasse pas le meilleur d'avant. Boutons : « Semaine légère » (charges préremplies −10 % pour cet exercice, 7 jours) ou « Changer d'exercice ».
2. Fatigue : sur 7 jours, ≥ 3 exercices dont le 1RM estimé baisse d'au moins 5 % par rapport à leur séance précédente. Bouton : « Semaine de récupération » (toutes les charges préremplies −10 %, 7 jours).
3. Régularité : sur les 3 dernières semaines complètes, moyenne < 70 % des jours du programme suivi. Bouton : ouvrir « Proposer un programme » réglé sur un jour de moins.
4. Équilibre : sur 7 jours avec ≥ 2 séances, un grand groupe (pectoraux, dos, épaules, quadriceps, ischios) < 4 séries faites, ou séries poussée/tirage > 1,5. Bouton : ouvrir le prochain jour du programme.
5. Poids et objectif : ≥ 4 pesées sur ≥ 14 jours ; pente (régression linéaire, 21 derniers jours) en % du poids par semaine. Prise : < +0,1 % → +150 kcal ; > +0,5 % → −150 kcal. Perte : > −0,25 % → −150 kcal (jamais sous le métabolisme de base) ; < −1 % → +150 kcal. Garder : |pente| > 0,25 % → ±150 kcal dans le sens inverse. Bouton : applique le nouvel objectif kcal (valeur manuelle du profil).
6. Protéines : ≥ 4 jours notés sur 7 et moyenne < 85 % de l'objectif. Pas de bouton.
7. Journal incomplet : < 4 jours notés sur 7 → information ; les règles 5 (si elle dépend des calories) et 6 se taisent.

## Affichage et annulation
- « Aujourd'hui » : carte « Bilan », 3 conseils max, par importance (fatigue > poids > stagnation > équilibre > protéines > régularité > journal).
- « Progrès » : tous les conseils.
- « Plus tard » masque un conseil 7 jours.
- Après un bouton : message « Fait » avec « Annuler » qui remet l'état d'avant.

## Laissé au développeur
Forme des cartes, texte exact des conseils, stockage des « semaines légères » et des conseils masqués.
