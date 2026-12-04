# hackaton-aurora-gourmandise-2026

Site de Gourmandises Studio, cellule de communication du CCA, pour le hackathon AURORA (mission SOC-03).

HTML / CSS / JS, sans build : ouvrir `index.html`.

Polices : BBH Hegarty, Anonymous Pro (Google Fonts).

## Journal de bord technique

Les incidents sont dans `journal.js` (tableau `INCIDENTS`, mode d'emploi en tête de fichier).
Pour faire évoluer un incident, ajouter une étape (`detection` → `diagnostic` → `reparation` → `resolu`) ;
à l'étape `resolu`, il passe automatiquement au statut Résolu et les compteurs se mettent à jour.

## Statut de l'équipage

Les données sont dans `data/equipage.json` (une entrée par astronaute). Modifier ce fichier suffit :
le module de l'accueil et du centre de crise le relit toutes les minutes.
`statut` : `service`, `repos`, `eva`, `mission` ou `attente`. `dernierContact` : heure UTC au format ISO.
Ne jamais y mettre de donnée médicale ou personnelle.
