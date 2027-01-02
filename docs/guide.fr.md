# Construire son alarme, pas à pas

🇫🇷 Français · [🇬🇧 English](guide.en.md)

Ce guide reprend, dans l'ordre, la mise en place d'une alarme complète sur Home Assistant avec Alarmo. Le but est que toute la famille puisse s'en servir sans mode d'emploi. Les exemples utilisent une maison fictive : entrée, salon (fenêtre + baie vitrée), cuisine, 2 chambres, bureau, salle de bain, garage.

## 1. Le matériel à acheter

### La base : Home Assistant et Zigbee

- **Home Assistant** : une box dédiée (Home Assistant Green ou Yellow), un Raspberry Pi 4/5 ou un mini-PC. Branchez-la en Ethernet et, si possible, sur un petit onduleur : une alarme doit tenir une coupure de courant.
- **Une clé Zigbee** (coordinateur) : par exemple Home Assistant Connect ZBT-1/ZBT-2 ou une clé Sonoff Zigbee 3.0. Branchez-la sur une **rallonge USB** de 50 cm à 1 m, loin de la box et du Wi-Fi, sinon les capteurs décrochent.
- **Le logiciel Zigbee** : ZHA (intégré à Home Assistant, le plus simple) ou Zigbee2MQTT (plus de réglages, utilisé dans cet exemple). Les deux fonctionnent avec Alarmo.
- **Le réseau Zigbee maillé** : chaque appareil branché sur le secteur (module de volet, prise, sirène sur secteur) relaie le signal. Si un capteur est loin (garage, abri de jardin), ajoutez une prise Zigbee à mi-chemin.

### Où acheter, à petit prix

Une alarme Zigbee faite soi-même revient peu cher, et le matériel est de bonne qualité pour son prix, à condition de bien choisir.

- **AliExpress est une mine d'or** : on y trouve tous les types d'équipements (détecteurs d'ouverture et de présence, sirènes, claviers à badges, modules de volets, prises) à très bas prix. À titre indicatif, un détecteur d'ouverture Zigbee y coûte de l'ordre de [7 à 11 dollars](https://smarthomescene.com/reviews/aliexpress-zigbee-door-sensors-tested/) (relevé de 2026, variable selon le pays et les promotions).
- **Amazon** propose aussi ce genre de produits, souvent un peu plus cher, avec une livraison plus rapide et des retours plus simples.

Avant de commander :

- Cherchez la référence exacte dans la [liste des appareils compatibles Zigbee2MQTT](https://www.zigbee2mqtt.io/supported-devices/) (ou vérifiez sa compatibilité ZHA). Deux produits d'apparence identique peuvent avoir une électronique différente.
- Choisissez bien la version **Zigbee**, pas Wi-Fi ni 433 MHz.
- Commencez par un ou deux exemplaires, puis commandez le reste s'ils fonctionnent bien chez vous.
- En commandant hors de l'Union européenne, des [frais douaniers s'ajoutent](https://www.douane.gouv.fr/petits-colis-ce-qui-change-pour-vos-achats-en-ligne) depuis 2026 (3 € puis 2 € de plus par catégorie d'article) : regardez le total au paiement.
- Pour les **détecteurs de fumée**, ne prenez que des modèles certifiés CE EN 14604.

### Les capteurs

| Capteur | Où | Conseils |
|---|---|---|
| **Détecteur d'ouverture** (contact de porte/fenêtre) | Chaque porte extérieure, porte-fenêtre, baie vitrée, fenêtre accessible du rez-de-chaussée, porte de garage | Petit, à pile bouton (CR2032), aimant sur l'ouvrant. Aqara, Sonoff, Tuya Zigbee… Vérifiez l'écart maximal entre aimant et capteur sur les baies coulissantes |
| **Détecteur de présence** (mouvement) | Entrée, couloir, pièce de vie : là où un intrus passe forcément | Un PIR classique suffit pour une alarme ; il réagit vite. Les radars (mmWave) voient aussi une personne immobile, utile pour l'éclairage mais plus sensibles aux faux positifs. Évitez de viser une fenêtre ou un radiateur. Si vous avez des animaux, choisissez un modèle « pet immune » et laissez les PIR hors du mode Nuit |
| **Sirène intérieure** | Couloir ou entrée, en hauteur | Zigbee, alimentée sur secteur de préférence (elle sert aussi de relais). Vérifiez la puissance annoncée (90 dB et plus) |
| **Sirène extérieure** | Façade visible depuis la rue | Les modèles solaires avec flash dissuadent. Attention : certaines ont leur propre radar qui sonne tout seul ; dans cet exemple, la sirène n'est armée que si une caméra voit une *personne* |
| **Caméras extérieures** | Entrée, garage, jardin, arrière de la maison | Choisissez des caméras qui détectent les *personnes* (pas seulement le mouvement) et qui sont reconnues par Home Assistant. Voir la [section 6](#6-les-caméras) |
| **Enceinte connectée** | Pièce de vie, près de l'entrée | Elle dit à voix haute ce que fait l'alarme : « Vous avez 60 secondes pour sortir », « Désarmez l'alarme », « Alarme désactivée ». Google Cast, AirPlay, Sonos, Alexa, DLNA… presque toutes conviennent. Voir [Les annonces vocales](#les-annonces-vocales) |

**Le strict minimum** pour une vraie alarme : la box Home Assistant, la clé Zigbee, des **détecteurs d'ouverture** sur les portes et fenêtres accessibles, et **une sirène**. Tout le reste (détecteurs de présence, caméras, enceinte, clavier, serrure, portail, garage) vient en plus, quand vous voulez.

Pour une maison de taille moyenne, comptez environ : 1 clé Zigbee, 10 à 25 détecteurs d'ouverture, 2 ou 3 détecteurs de présence, 1 ou 2 sirènes intérieures, 1 sirène extérieure, 2 à 4 caméras et 1 enceinte.

### Pour aller plus loin

- **Modules de volets roulants** Zigbee : les volets se ferment en Absent et en Nuit, et leur ouverture le matin arrête le mode Nuit. Le tableau Volets les pilote tous ([section 7](#le-tableau-des-volets)).
- **Détecteurs de fumée et de fuite** Zigbee : alerte critique sur le téléphone, même alarme désarmée.
- **Un clavier Zigbee avec lecteur de badges RFID** près de la porte d'entrée : armer d'un appui, désarmer avec un code ou un badge, bouton SOS.
- **Une serrure connectée** : se verrouille toute seule en Absent, alerte si elle reste ouverte.
- **Un portail et une porte de garage motorisés** : pilotés depuis Home Assistant, fermés automatiquement en Absent, surveillés par l'alarme.

Tout cela est détaillé dans la [section 8](#8-matériel-avancé).

### Le matériel de l'exemple

| Rôle | Exemple | Remarque |
|---|---|---|
| Ouvertures | Capteurs Zigbee porte/fenêtre (Aqara, Sonoff…) | `binary_sensor.*_contact` |
| Mouvements | 3 détecteurs de présence Zigbee | `binary_sensor.presence_*_occupancy` |
| Volets | Modules Zigbee pour volets roulants | `cover.volet_*` |
| Sirènes intérieures | Sirènes Zigbee | `siren.*` |
| Sirène extérieure | Sirène solaire Tuya avec radar | `select.*_alarm_mode` (arm/disarm), pas de commande « sonner » |
| Caméras | Eufy SoloCam + HomeBase | `camera.*`, `select.homebase_arming_mode` |
| Annonces | Barre de son (DLNA ou Cast), toute enceinte connectée convient | `media_player.barre_de_son` |

Astuce : avec Zigbee2MQTT, activez la **disponibilité** (Paramètres > Disponibilité). Un capteur à pile qui ne répond plus passe alors en « indisponible », et le tableau affiche « Hors ligne » au lieu d'un faux « Fermé ».

## 2. Alarmo

1. Installez Alarmo depuis le Marketplace (ex-HACS), puis ajoutez l'intégration.
2. **Zone** : une seule zone « Maison » suffit. L'entité s'appelle `alarm_control_panel.<nom>` ; les exemples utilisent `alarm_control_panel.alarmo`.
3. **Modes** activés : Absent, Partiel (« à la maison »), Nuit.
   - Délai de sortie : 60 s dans les 3 modes.
   - Délai d'entrée : 60 s.
   - Durée de la sirène : 180 s.
4. **Capteurs** :

| Capteur | Type Alarmo | Modes | Délai d'entrée |
|---|---|---|---|
| Porte d'entrée, porte du garage | Porte | Absent, Partiel, Nuit | Oui |
| Fenêtres, portes-fenêtres, baies | Fenêtre | Absent, Partiel, Nuit | Non (immédiat) |
| Détecteurs de présence | Mouvement | Absent, Partiel | Non, sauf celui de l'entrée |

   - Le **détecteur de l'entrée** voit la personne qui sort. Cochez « Autoriser l'ouverture lors de l'activation » (`allow_open`) et donnez-lui les délais de sortie et d'entrée, comme la porte. Sinon l'armement est refusé.
   - Une **porte d'abri de jardin** trop loin du réseau peut être désactivée sans être supprimée (modes vides).
   - Les radars des sirènes extérieures **ne sont pas** des capteurs Alarmo : ils voient les animaux.
5. **Utilisateur** : créez un utilisateur avec un code, exigé **seulement pour désarmer**. Armer se fait d'un appui. Vous pouvez créer un utilisateur par personne (chacun son code, le journal dit qui a désarmé) ; un badge RFID est lui aussi un « code » d'utilisateur ([section 8](#8-matériel-avancé)).

### Alarmo en images

Les captures viennent d'un Home Assistant de démonstration avec la maison fictive. Alarmo s'ouvre dans la barre latérale.

**1. Les modes et les délais** (onglet *Généraux* > *Modes*, puis dépliez chaque mode) : activez Absent (« absence »), Partiel (« présence ») et Nuit, avec 1 min pour sortir, 1 min pour entrer et 3 min de déclenchement.

<img src="../captures/config/alarmo-modes.jpg" alt="Réglage des modes et délais" width="600">

**2. La liste des capteurs** (onglet *Capteurs*) : ajoutez vos détecteurs et vérifiez les modes de chacun. En Nuit, les détecteurs de mouvement sont décochés.

<img src="../captures/config/alarmo-capteurs.jpg" alt="Liste des capteurs" width="600">

**3. Un capteur en détail** : cliquez sur une ligne, puis sur *Paramètres avancés*. Ici la porte d'entrée, de type « Porte », avec les délais de sortie et d'entrée.

<img src="../captures/config/alarmo-capteur.jpg" alt="Réglages de la porte d'entrée" width="600">

**4. Le code** (onglet *Codes*) : un code pour désarmer seulement, format *Pincode*, puis un utilisateur par personne.

<img src="../captures/config/alarmo-codes.jpg" alt="Codes et utilisateurs" width="600">

Un badge RFID est un utilisateur comme les autres, qui peut seulement désarmer :

<img src="../captures/config/alarmo-badge.jpg" alt="Utilisateur « Badge bleu »" width="600">

> **Nom de la zone = nom de l'entité.** Les exemples utilisent `alarm_control_panel.alarmo` (la zone garde son nom d'origine « Alarmo »). Si vous renommez la zone « Maison », l'entité devient `alarm_control_panel.maison` : remplacez-la partout dans les automatisations et les tableaux, sinon Home Assistant affiche « Entité inconnue ».

### Les états d'Alarmo

Toutes les automatisations du dépôt réagissent à ces états de `alarm_control_panel.alarmo` :

| État | Quand | Ce qui se passe dans l'exemple |
|---|---|---|
| `disarmed` | Désarmée | Annonce « Alarme désactivée », sirène extérieure désarmée |
| `arming` | Délai de sortie (60 s) | Annonce « Vous avez 60 secondes pour sortir » ; en Nuit « N'ouvrez plus de porte ni de fenêtre » |
| `armed_away`, `armed_home`, `armed_night` | Armée en Absent, Partiel ou Nuit | Volets fermés (Absent, Nuit), caméras dans le bon mode, annonce « Alarme activée » |
| `pending` | Délai d'entrée (60 s) : la porte d'entrée vient de s'ouvrir | Annonce « Désarmez l'alarme dans les 60 secondes » |
| `triggered` | Alarme déclenchée, pendant la durée de la sirène (180 s) | Sirènes, notification critique, annonce de ce qui a été ouvert |

Si l'armement est refusé (quelque chose est ouvert), Alarmo reste `disarmed` et envoie l'événement `alarmo_failed_to_arm` : c'est lui qu'écoute le forçage au 2e essai (automatisation 3). Pendant `triggered`, l'attribut `open_sensors` dit quel capteur a déclenché.

### Les réglages d'Alarmo à connaître

Dans Alarmo, onglet **Capteurs**, chaque capteur a ces options :

| Option | Rôle | Dans l'exemple |
|---|---|---|
| Utiliser le délai de sortie | Le capteur peut être ouvert pendant le délai de sortie | Porte d'entrée, porte du garage, détecteur de l'entrée |
| Utiliser le délai d'entrée | Ouvert alors que l'alarme est armée : délai d'entrée au lieu d'un déclenchement immédiat | Mêmes capteurs |
| Autoriser l'ouverture lors de l'activation (`allow_open`) | L'armement n'est pas refusé si le capteur est déjà ouvert ou actif | Détecteur de l'entrée seulement |
| Toujours en service | Déclenche même alarme désarmée. Alarmo l'applique avec les types « Effraction » et « Environnemental » | Pour un détecteur d'arrachement (`*_tamper`), pas pour une porte |
| Activer après fermeture | Arme dès que la porte se referme pendant le délai de sortie | Non utilisé |
| Déclenchement lorsqu'il n'est pas disponible | Un capteur qui disparaît du réseau déclenche l'alarme | Non utilisé : un capteur Zigbee qui décroche ferait sonner pour rien. Préférez une notification quand un capteur reste indisponible 30 min |

Onglet **Général** : la **durée de déclenchement** (180 s) est la durée de l'état `triggered`, donc des sirènes intérieures. Ensuite, Alarmo revient au mode armé (ou se désarme si vous cochez « Désarmer après déclenchement »). Un capteur resté ouvert ne redéclenche pas en boucle.

Onglets **Actions** et **Notifications** : Alarmo sait aussi allumer des sirènes et envoyer des notifications lui-même. Ce dépôt passe par des automatisations Home Assistant, plus faciles à lire, à tester et à copier ; n'utilisez pas les deux pour la même chose, sinon tout part en double.

## 3. Les cartes personnalisées

Depuis Home Assistant 2026.11, l'ancien HACS est intégré à Home Assistant sous le nom de **Marketplace**. Le dépôt est prêt pour lui : toutes les cartes sont réunies dans un seul fichier, `dist/alarm-home-assistant.js`, décrit par `hacs.json`.

**Avec le Marketplace (conseillé)**
1. Marketplace > ⋮ > Dépôts personnalisés : ajoutez l'adresse de ce dépôt, type **Tableau de bord** (Dashboard).
2. Cherchez « Alarm Home Assistant cards », installez, puis rechargez la page. La ressource est ajoutée toute seule, et les mises à jour du dépôt arrivent par le Marketplace.

**À la main**
1. Copiez `dist/alarm-home-assistant.js` dans `/config/www/`.
2. Paramètres > Tableaux de bord > ⋮ > Ressources > Ajouter : `/local/alarm-home-assistant.js` (module JavaScript).
3. Rechargez la page (videz le cache du navigateur si besoin).

La ressource apparaît dans *Paramètres > Tableaux de bord > ⋮ > Ressources* :

<img src="../captures/config/ha-ressources.jpg" alt="La ressource JavaScript" width="600">

Les sources lisibles de chaque carte sont dans `www/`. Après une modification, `python3 tools/build.py` refait `dist/alarm-home-assistant.js`.

### Référence des cartes

**`custom:alarme-etat`**

| Option | Défaut | Rôle |
|---|---|---|
| `entite` | `alarm_control_panel.alarmo` | Panneau Alarmo |
| `exclure` | `[]` | Capteurs `*_contact` à ignorer (ex. un capteur défectueux) |
| `lien_ouvertures` | aucun | Page ouverte par « Détail › » |
| `afficher_cameras` | `true` | Pastille caméras dans le bandeau (masquée si les entités n'existent pas) |
| `cameras_affiche` | `input_select.homebase_mode_affiche` | Mode des caméras affiché |
| `cameras_reel` | `select.homebase_arming_mode` | Mode réel de la HomeBase |
| `motif_portes` | `porte\|door\|baie_vitree\|sliding` | Les capteurs dont l'id correspond sont des portes (rouge), les autres des fenêtres (orange) |
| `langue` | langue de l'utilisateur | `fr` ou `en` |

La carte liste tous les `binary_sensor.*_contact` ouverts. Si vos capteurs ont un autre suffixe, renommez-les ou adaptez `_ouvertures()` dans le fichier.

**`custom:alarme-cameras`** : mêmes options `cameras_affiche`, `cameras_reel`, `langue`.

**`custom:alarme-modes`** : `entite`, `langue`. Le pavé numérique s'affiche si Alarmo demande un code pour désarmer.

**`custom:alarme-rappel`** : `entite`, `titre`, `modes` (liste). Chaque mode : `etat` (`armed_away`, `armed_home`, `armed_night`, `disarmed`), `nom`, `icone`, `couleur`, `puces` (petites étiquettes à droite), `lignes` (`icone` + `texte`, HTML simple autorisé : `<b>`, `<u>` qui s'affiche en couleur).


**`custom:carte-si-url`** : `parametre`, `valeur`, `card`. N'affiche la carte que si l'adresse contient `?parametre=valeur`. Exemple : un bouton « Retour au Centre de contrôle » visible seulement quand on vient de là.

**`custom:rangee-cartes`** : `cards`. Plusieurs cartes sur une ligne dans un seul cadre.

**`custom:journal-fiable`** : `card` (une carte `logbook`). Enveloppe le Journal pour qu'il ne reste pas vide dans l'appli mobile (voir Dépannage). Mettez `grid_options` sur l'enveloppe, pas sur la carte logbook.

**`custom:alertes-derniere`** et **`custom:alertes-historique`** (`www/alertes-moderne.js`, tableau des alertes)

| Option | Défaut | Rôle |
|---|---|---|
| `types` | intrusion, fumée, fuite d'eau | Liste de `{ entite, nom, icone, couleur }`, une par type d'alerte (entrées `input_text`) |
| `alarme` | `alarm_control_panel.alarmo` | (dernière) Bandeau qui clignote pendant une alarme en cours |
| `en_cours` | `[]` | (dernière) Capteurs dont l'état « on » veut dire alerte en cours (fumée, fuite) |
| `recent_heures` | `24` | (dernière) Durée pendant laquelle le bandeau garde la couleur de la dernière alerte |
| `jours` | `10` | (historique) Nombre de jours relus dans l'historique de HA |
| `ignorer` | `^TEST` | Textes d'alerte à masquer (expression régulière) |
| `langue` | langue de l'utilisateur | `fr` ou `en` |

**`custom:volets-etat`** et **`custom:volets-piece`** (`www/volets-moderne.js`, tableau des volets)

| Option | Carte | Défaut | Rôle |
|---|---|---|---|
| `volets` | état | obligatoire | Tous les volets de la maison (`cover.*`), pour le bandeau et Tout ouvrir / Tout fermer |
| `lever`, `coucher` | état | `sensor.sun_next_rising`, `sensor.sun_next_setting` | Heures du soleil (intégration Soleil, présente par défaut) |
| `nom`, `icone` | pièce | « Pièce », `mdi:home` | Nom et icône de la pièce |
| `volets` | pièce | obligatoire | Volets de la pièce : liste d'entités, ou de `{ entite, nom }` pour un nom court (« Fenêtre », « Baie vitrée ») |
| `langue` | les deux | langue de l'utilisateur | `fr` ou `en` |

## 4. Les entrées (helpers)

**Le plus rapide : le package.** `config/packages/alarme.yaml` réunit en un seul fichier toutes les entrées et les automatisations. Copiez-le dans `/config/packages/`, ajoutez dans `configuration.yaml` :

```yaml
homeassistant:
  packages: !include_dir_named packages
```

remplacez les entités de la maison fictive par les vôtres, puis redémarrez. Vous pouvez alors sauter le reste des sections 4 et 5.

**Sinon, une par une** : créez-les dans Paramètres > Appareils et services > Entrées, avec les mêmes noms que `config/helpers.yaml` :

- `input_select.homebase_mode_affiche` : options `away`, `schedule`, `custom1`, `custom2`, `disarmed`
- `input_text.alarme_mode_refuse`
- `timer.alarme_forcage_armement_possible` : 2 min
- `timer.sirenes_exterieures_armees_personne_vue` : 3 min
- `input_text.derniere_alerte_intrusion`, `input_text.derniere_alerte_fumee`, `input_text.derniere_alerte_fuite_d_eau` : 255 caractères max (tableau des alertes)

Une fois créées, elles apparaissent ainsi dans *Paramètres > Appareils et services > Entrées* :

<img src="../captures/config/ha-entrees.jpg" alt="Les entrées créées" width="600">

## 5. Les automatisations

Dans `config/automations.yaml` :

| N° | Automatisation | Ce qu'elle fait |
|---|---|---|
| 1 | Fermer les volets | Absent ou Nuit → tous les volets se ferment |
| 2 | Sirènes intérieures | Alarme déclenchée → sirènes allumées, puis éteintes |
| 3 | Forçage au 2e essai | Partiel refusé → redemander dans les 2 min arme quand même et ferme les volets concernés |
| 4 | Notifications | Déclenchement (alerte critique, mémorisée pour le tableau des alertes) et armement refusé, avec ce qui est ouvert |
| 5 | Annonces vocales | Armement, armée, entrée, déclenchement, désarmement, armement refusé, sur l'enceinte de votre choix ([détails](#les-annonces-vocales)) |
| 6 | Fin du mode Nuit le matin | Désarme à 7 h, à l'ouverture d'un volet, ou sur un mouvement entre 6 h et 7 h, sans annonce |
| 7 | Sirène extérieure | Armée seulement pendant une alarme, ou 3 min après qu'une caméra a vu une personne en Absent |
| 8 | HomeBase selon l'alarme | Absent/Partiel → away, Nuit → custom2, Désarmé → schedule |
| 9 | Mode caméras affiché | Garde « Programme » affiché quand la HomeBase change d'elle-même |
| 10 | Fumée ou fuite d'eau | Alerte critique 24 h/24, même alarme désarmée ; mémorisée pour le tableau des alertes |

À adapter dans chaque bloc : les entity_id, `notify.mobile_app_mon_telephone`, `media_player.barre_de_son`, la voix `tts.*`.

### Installer les automatisations

**Conseillé : le package** (section 4). Rien à coller un par un, et `!secret` fonctionne.

**Sinon, une par une** : *Paramètres > Automatisations et scènes > Créer une automatisation > Créer une nouvelle automatisation > ⋮ > Modifier en YAML*, collez un bloc **sans son tiret de tête**, puis enregistrez.

> **Attention à `!secret`.** Ne collez pas la ligne `code: !secret alarmo_code` dans `automations.yaml` ou dans l'éditeur : l'éditeur de Home Assistant ne sait pas la lire, et **toutes** les automatisations de ce fichier affichent alors « Erreur lors du chargement de l'automatisation (500) ». Utilisez le package, ou remplacez la ligne par votre code (et ne publiez jamais ce fichier).

Après installation, vous devez voir les 10 automatisations activées :

<img src="../captures/config/ha-automatisations.jpg" alt="Les 10 automatisations" width="800">

### Chaque automatisation en détail

| N° | Déclencheur | Condition | Actions | À adapter |
|---|---|---|---|---|
| 1 Volets | Alarme `armed_away` ou `armed_night` | aucune | `cover.close_cover` | Liste des volets |
| 2 Sirènes | Alarme passe à `triggered`, ou en sort | aucune | `siren.turn_on` ou `siren.turn_off` | Liste des sirènes |
| 3 Forçage | Événement `alarmo_failed_to_arm` (capteur ouvert) | 2e essai en Partiel dans les 2 min | `alarmo.arm` avec `force: true`, ferme les volets des ouvertures ignorées | Table capteur → volet |
| 4 Notifications | `triggered`, ou armement refusé | aucune | Mémorise l'alerte, notification critique | `notify.mobile_app_*` |
| 5 Annonces | Chaque changement d'état et le refus | aucune | Volume puis `tts.speak` | Enceinte, voix, phrases, durées |
| 6 Matin | 7 h, un volet qui s'ouvre, une présence | Mode Nuit ; présence entre 6 h et 7 h seulement | Coupe les annonces, `alarmo.disarm`, les rallume | Heures, volets, détecteurs, code |
| 7 Sirène extérieure | Personne vue, changement d'alarme, démarrage, toutes les 5 min | Personne comptée en Absent seulement | `select.select_option` arm / disarm | Capteur « personne », sirène |
| 8 et 9 Caméras | Changement d'alarme ou de mode caméras | aucune | Mode de la HomeBase, mode affiché | Seulement avec Eufy |
| 10 Fumée et fuites | Détecteur à `on` | aucune, même désarmée | Mémorise, notification critique | Détecteurs, téléphones |

Les sirènes (automatisation 2), vues dans l'éditeur :

<img src="../captures/config/ha-sirenes.jpg" alt="Automatisation des sirènes" width="600">

### Les sirènes : comment elles se déclenchent

```
capteur ouvert ──► Alarmo : triggered ──► automatisation 2 : siren.turn_on (sirènes intérieures)
   (porte d'entrée : pending 60 s d'abord)  automatisation 7 : sirène extérieure armée (sauf en Nuit)
                                            automatisation 4 : notification critique
                                            automatisation 5 : annonce sur l'enceinte
fin des 180 s ou code tapé ──► Alarmo quitte triggered ──► automatisation 2 : siren.turn_off
```

- **Sirènes intérieures** (automatisation 2) : elles sonnent tant qu'Alarmo est `triggered`. C'est Alarmo qui fixe la durée (180 s) ; dès qu'on désarme, elles se taisent. Mettez-y toutes vos `siren.*` intérieures.
- **Réglages de la sirène** : avec Zigbee2MQTT, chaque sirène a souvent des entités de volume, de mélodie et de durée maximale (`select.*_volume`, `select.*_melody`, `number.*_max_duration`). Réglez la durée maximale de la sirène au moins égale à celle d'Alarmo (180 s), sinon elle s'arrête avant. Masquez ensuite ces entités pour ne garder que la sirène.
- **Sirène extérieure à radar** (automatisation 7) : elle n'a pas de commande « sonner », seulement armée ou désarmée. Elle est armée pendant une alarme (sauf en Nuit, car elle bipe à chaque changement), ou 3 min après qu'une caméra a vu une *personne* en Absent. Le reste du temps elle est désarmée : un chat ne fait rien sonner. Si votre sirène extérieure est une `siren.*` classique, ajoutez-la simplement à l'automatisation 2.
- **Prévenir quand une sirène sonne** : l'automatisation 4 notifie déjà au déclenchement. Si vos sirènes peuvent sonner seules (radar, bouton), ajoutez une automatisation « une `siren.*` passe à `on` → notification ».
- **Tester sans affoler le quartier** : baissez le volume de la sirène (ou débranchez-la), armez en Partiel, ouvrez une fenêtre, vérifiez sirène, notification et annonce, puis désarmez. Prévenez les voisins avant un vrai essai.

### Les annonces vocales

C'est ce qui rend l'alarme agréable au quotidien : elle **dit** ce qu'elle fait, sur n'importe quelle enceinte connectée de la maison. Personne n'a besoin de regarder un écran pour savoir si l'alarme est partie.

| Moment | Annonce de l'exemple (automatisation 5) |
|---|---|
| Armement (délai de sortie) | « Activation de l'alarme dans 60 secondes. Vous avez 60 secondes pour sortir. » ; en Nuit : « … N'ouvrez plus de porte ni de fenêtre. » |
| Alarme armée | « Alarme activée. » |
| Armement refusé | « Alarme non activée. Ouvert : fenêtre de la cuisine. » |
| Entrée (délai d'entrée) | « Bonjour. Désarmez l'alarme dans les 60 secondes. » |
| Déclenchement | « Alarme déclenchée. Intrusion détectée : porte du garage. » |
| Désarmement | « Alarme désactivée. » |

**Ce qu'il faut** :
1. **Une voix** (TTS) : Google Traduire (`tts.google_translate_fr_fr`, gratuit, besoin d'Internet), Piper (locale, fonctionne sans Internet), ou la voix de Home Assistant Cloud.
2. **Une enceinte** que Home Assistant voit comme un `media_player`, puis remplacez `media_player.barre_de_son` dans l'automatisation 5. Testez d'abord dans Outils de développement > Actions avec `tts.speak`.
3. Facultatif : un volume fixe pour les annonces (la 1re action de l'automatisation 5 le règle à 50 %). Pour remettre le volume d'avant, mémorisez `volume_level` dans une variable avant l'annonce, attendez la fin de la lecture, puis remettez-le.

**Selon votre enceinte** :

| Enceinte | Comment elle arrive dans Home Assistant | Ce qui change |
|---|---|---|
| **Google Nest / Chromecast, enceintes et barres « Chromecast built-in »** | Intégration Google Cast, découverte toute seule | Le plus simple. Certaines barres de son coupent le dernier mot et arrêtent la musique en cours |
| **Sonos** | Intégration Sonos, découverte toute seule | Très fiable ; reprend la musique après l'annonce |
| **Apple HomePod / HomePod mini, enceintes AirPlay** | Intégration Apple TV (elle voit aussi les HomePod) ou Music Assistant (lecteurs AirPlay) | Fonctionne, mais une annonce peut partir avec 1 à 2 s de retard ou échouer après une longue veille : testez |
| **Amazon Echo (Alexa)** | Intégration Alexa Devices (intégrée à Home Assistant) ou Alexa Media Player (Marketplace) | N'utilise pas `tts.speak` : on envoie le texte avec `notify.send_message` vers l'entité `notify.<echo>_speak` (ou `_announce`, avec carillon). La voix est celle d'Alexa |
| **Barres de son et amplis réseau (DLNA / UPnP)** | Intégration DLNA Digital Media Renderer | Souvent plus fiable que Cast pour les annonces sur une barre de son |
| **Enceinte bon marché (jack ou Bluetooth)** | Branchée sur un petit récepteur réseau (Chromecast, récepteur Wi-Fi / AirPlay), ou sur un lecteur ESPHome, ou Home Assistant Voice qui a son propre haut-parleur | Le Bluetooth direct depuis la box Home Assistant est peu fiable : passez par un récepteur Wi-Fi |

Exemple pour une Echo, à la place de l'action `tts.speak` de l'automatisation 5 :

```yaml
- action: notify.send_message
  target: { entity_id: notify.echo_salon_speak }
  data:
    message: "{{ texte }}"
```

Plusieurs enceintes : listez-les dans `media_player_entity_id` (même protocole), ou dupliquez l'action. Évitez une enceinte dans une chambre pour les annonces de nuit.

Le code de désarmement (n° 6) vient de `secrets.yaml` : copiez `config/secrets.example.yaml` dans `/config/secrets.yaml` avec votre code. `!secret` ne marche que dans les fichiers YAML ; si vous créez l'automatisation dans l'éditeur visuel, il faudra y écrire le code, et ne jamais publier cette automatisation.


L'automatisation des annonces dans l'éditeur, avec ses 6 déclencheurs :

<img src="../captures/config/ha-annonces.jpg" alt="Automatisation des annonces" width="600">

Testez d'abord la voix seule dans *Outils de développement > Actions* (mode YAML) :

<img src="../captures/config/ha-tester-voix.jpg" alt="Tester tts.speak" width="600">

### Bien plus qu'une alarme

Le package facultatif [`config/materiel-avance/au-dela-de-l-alarme.yaml`](../config/materiel-avance/au-dela-de-l-alarme.yaml) se copie dans `/config/packages/`, à côté de `alarme.yaml`. Gardez seulement les parties qui vous servent. Il a été testé sur une maison de démonstration avec des lumières et une serrure simulées.

**Nuit douce : les lumières clignotent au lieu de la sirène**

1. Remplacez `light.chambre_parents` par la lumière de la **chambre des parents, c'est-à-dire la pièce où ils dorment** : c'est elle qui les réveille. `light.bureau` est une seconde pièce d'adultes, à remplacer ou à retirer. N'y mettez aucune chambre d'enfant.
2. Activez l'interrupteur « Alarme – nuit sans sirène » (`input_boolean.alarme_nuit_sans_sirene`).
3. En mode Nuit, un déclenchement fait alors clignoter ces lumières 1 minute au plus, sans sirène ni annonce, puis les remet comme avant. Désarmer arrête tout. La notification sur le téléphone part toujours.

Les automatisations 2 (sirènes) et 5 (annonces) vérifient cet interrupteur : prenez leur version à jour. Sans l'interrupteur, rien ne change pour elles.

> Une alarme silencieuse repose sur un adulte qui se réveille. Faites un essai de nuit, et gardez la sirène si vous avez le sommeil lourd. Les détecteurs de fumée ne sont pas concernés : ils continuent de sonner.

**La serrure arme et désarme l'alarme**

- **Armer** : la porte est verrouillée **et** `zone.home` vaut 0 (plus personne). Il faut l'appli Home Assistant sur les téléphones et une « Personne » par habitant ; quelqu'un sans téléphone suivi ne compte pas.
- **Désarmer** : seulement si la serrure indique **qui** a déverrouillé (`changed_by`) et que ce nom est dans la liste. Toutes les serrures ne le donnent pas (avec Zigbee2MQTT, c'est souvent un autre capteur, par exemple `…_action_user`) : vérifiez dans *Outils de développement > États* avant de l'activer.
- Une clé ou un bouton intérieur ne désarme rien : le délai d'entrée reste la règle.

> Désarmer par la serrure fait de la serrure une clé de l'alarme. Gardez le code d'Alarmo pour le reste, protégez le compte de la serrure avec une double authentification, et ne faites jamais l'inverse (déverrouiller la porte parce que l'alarme est désarmée).

**D'autres idées** : toutes les lumières allumées lors d'une intrusion en journée, chauffage réduit en Absent, quelques lampes qui s'allument le soir pendant les vacances. Le principe est toujours le même : un déclencheur sur `alarm_control_panel.alarmo`, puis l'action voulue.

### Le script « Panique »

Il allume les sirènes et envoie une alerte critique, depuis le bouton SOS d'un clavier ou un bouton du tableau. Copiez [`config/scripts.yaml`](../config/scripts.yaml), ou créez-le dans *Paramètres > Automatisations et scènes > Scripts* :

<img src="../captures/config/ha-script-panique.jpg" alt="Script Panique" width="600">

Il ne se coupe pas tout seul : désarmer n'éteint les sirènes que si l'alarme était déclenchée. Gardez à portée de main un bouton `siren.turn_off`.

### Les réglages de Home Assistant à faire

| Où | Quoi | Pourquoi |
|---|---|---|
| `configuration.yaml` | `homeassistant: packages: !include_dir_named packages` | Pour le package (section 4) |
| `secrets.yaml` | `alarmo_code: "…"` | Désarmement automatique du matin |
| *Paramètres > Appareils et services* | Ajouter **Alarmo** et une voix (**Google Translate**, Piper…) | Donne `tts.*` |
| Appli mobile sur le téléphone | Connexion à votre Home Assistant, notifications autorisées (alertes critiques sur iPhone) | Donne `notify.mobile_app_*` ; le nom dépend du téléphone |
| *Paramètres > Pièces* | Une pièce par capteur | Tableaux et listes lisibles |
| `recorder:` (facultatif) | `purge_keep_days` | Garder l'historique des alertes plus de 10 jours |

Après toute modification d'un fichier YAML : *Outils de développement > YAML > Vérifier la configuration*, puis redémarrez.

## 6. Les caméras

1. Installez un **pont Eufy** : ici l'add-on [eufy-sdk bridge](https://github.com/mega-yfue/ha-eufy-sdk-addon) (dépôt d'add-ons à ajouter) et l'intégration [ha-eufy-sdk](https://github.com/mega-yfue/ha-eufy-sdk) (dépôt personnalisé du Marketplace), découverte automatiquement ; ou bien [eufy-security-ws](https://github.com/bropat/eufy-security-ws) + [eufy_security](https://github.com/fuatakgun/eufy_security). Les noms d'entités peuvent différer selon le pont. Utilisez un **compte Eufy secondaire** invité par le compte principal (avec les droits admin), réservé au pont.
2. Caméras en H.265 (SoloCam S340 par exemple) : si le direct reste noir dans le navigateur, activez le transcodage H.264 dans les options du pont (coûte du processeur pendant le visionnage).
3. Dans l'appli Eufy :
   - créez un mode personnalisé **Facteur** (seulement garage + porte d'entrée), il devient `custom1` ;
   - créez un mode personnalisé **Nuit** (surveille, enregistre, notifie, sans sirène), il devient `custom2` (vérifiez l'ordre chez vous) ;
   - réglez le **Programme** (par exemple À la maison le jour, Nuit la nuit) ;
   - réglez les délais de départ et d'arrivée du mode Absent (par exemple 3 min et 1 min).
4. Pendant le Programme, l'intégration remplace « schedule » par `home`, `away` ou `custom2` selon l'heure : c'est pour ça que le tableau lit `input_select.homebase_mode_affiche` (automatisation 9) et non le select directement.

Pas de caméras Eufy ? Toute caméra reconnue par Home Assistant convient (Reolink, Tapo, ONVIF/RTSP, Frigate, Zigbee/Matter…). Gardez les vignettes en changeant les `camera.*`, utilisez le capteur « personne » de votre système dans l'automatisation 7, supprimez ou adaptez les automatisations 8 et 9, et mettez `afficher_cameras: false` si vous n'avez pas de mode de caméras à afficher.

## 7. Les tableaux

1. Paramètres > Tableaux de bord > Ajouter un tableau de bord > « Nouveau tableau de bord à partir de zéro ». Nommez-le par exemple « Alarme », adresse `alarme-maison`.
2. Ouvrez-le, ⋮ > Modifier, puis ⋮ > Éditeur de configuration brute, collez `dashboards/alarme.yaml`, enregistrez.
3. Faites de même pour `alertes.yaml` (adresse `alertes-maison`), `centre-de-controle.yaml` (adresse `centre-de-controle`) et, si vous avez des volets roulants, `volets.yaml` (adresse `volets-maison`).
4. Facultatif : thème `themes/alarme.yaml` pour que les boutons natifs d'alarme aient les mêmes couleurs.
5. Pour en faire le tableau d'accueil : dans Paramètres > Tableaux de bord, ouvrez les réglages du tableau et choisissez l'option qui en fait le tableau par défaut (selon la version de HA, ce réglage vaut pour l'appareil, le compte, ou tout le monde). Le profil de chaque utilisateur peut aussi choisir son tableau d'accueil.

### Le tableau des alertes

C'est le tableau qu'ouvre un appui sur une notification d'alerte (`url` / `clickAction` : `/alertes-maison/alertes` dans les automatisations 4 et 10). Il a deux cartes :

1. `custom:alertes-derniere` : un grand bandeau (dernière alerte, ou vert « Tout est calme ») et une vignette par type d'alerte.
2. `custom:alertes-historique` : la liste des alertes des derniers jours, regroupées par jour.

**D'où viennent les données**

```
Alarme déclenchée ──► automatisation 4 ──► notification + input_text.derniere_alerte_intrusion
Fumée / fuite     ──► automatisation 10 ─► notification + input_text.derniere_alerte_fumee / _fuite_d_eau
                                                          │
                     valeur « 31/12/2026 17:40|Porte d'entrée »
                                                          │
             ┌────────────────────────────────────────────┴───────────────────────┐
   valeur actuelle (gardée sans limite)                  valeurs passées (enregistreur de HA, 10 jours)
             │                                                                    │
   bandeau + vignettes (alertes-derniere)                  historique (alertes-historique)
```

- **Format** : `JJ/MM/AAAA HH:MM|texte`. Le texte est ce qui a déclenché : les capteurs ouverts pour une intrusion (attribut `open_sensors` d'Alarmo), le nom du détecteur pour la fumée et les fuites.
- **Dernière alerte** : c'est la valeur actuelle de l'entrée, gardée même après un redémarrage, sans limite de durée.
- **Historique** : la carte demande à Home Assistant (`history/history_during_period`) les valeurs prises par les 3 entrées sur les `jours` derniers jours. L'enregistreur garde 10 jours par défaut ; pour plus, augmentez `purge_keep_days` dans la configuration de `recorder:` et l'option `jours` de la carte. La carte se recharge à chaque nouvelle alerte et quand l'appli revient au premier plan (même précaution que pour le journal).
- **Effacer une alerte** (un essai par exemple) : Paramètres > Entrées > l'entrée > valeur vide. Elle disparaît du bandeau ; dans l'historique elle reste jusqu'à la purge, sauf si son texte commence par « TEST » (option `ignorer`).
- **Ajouter un type d'alerte** (gaz, congélateur…) : une entrée `input_text` de plus, une ligne `input_text.set_value` dans l'automatisation qui alerte, et une ligne dans `types` des deux cartes.

### Le Centre de contrôle : votre plan avec les pastilles

C'est une carte `picture-elements` : une image du plan, et une pastille par appareil posée en pourcentages (porte ou fenêtre, volet, mouvement, fumée, fuite, sirène, caméra, enceinte). Chaque pastille change de couleur selon l'état : verte au repos, rouge ou orange quand c'est ouvert, pleine quand il y a une alerte.

Tout se fait en 3 étapes, à partir du plan de **votre** maison.

**1. Fournir le plan.** Une photo ou un scan du plan papier, un plan d'architecte, une capture d'une appli de plan : n'importe quelle image 2D lisible.

**2. En faire un plan vectoriel propre.** Deux possibilités :
- **Avec Claude** (le plus simple) : donnez-lui l'image avec la demande ci-dessous. Il redessine le plan en SVG, dans le style de `tools/plan/dessiner-plan.py` (murs, cloisons, portes avec leur battant, fenêtres, nom et icône de chaque pièce).
- **À la main** : copiez `tools/plan/dessiner-plan.py` et changez les listes de pièces, murs, portes et fenêtres, ou dessinez le plan dans Inkscape. Une simple image PNG ou JPG fonctionne aussi, elle sera seulement moins nette.

> Voici le plan 2D de ma maison (photo jointe). Redessine-le en SVG vectoriel propre, au format 1400 × 760, dans le style du script `tools/plan/dessiner-plan.py` du dépôt alarm-home-assistant : murs extérieurs épais, cloisons fines continues, chaque porte avec son ouverture et son arc, fenêtres dans les murs, nom et icône MDI de chaque pièce, terrasse et extérieur en pointillés. Garde les pièces à la bonne place et aux bonnes proportions. Ne mets pas de pastilles. Donne-moi le fichier SVG.

**3. Placer les pastilles.** Ouvrez `tools/plan/placer-pastilles.html` dans un navigateur (double-clic, rien à installer, rien n'est envoyé sur Internet) :
1. « Charger mon plan » : choisissez votre SVG (ou « Plan d'exemple » pour essayer).
2. Choisissez un type de pastille, cliquez sur le plan pour la poser, glissez-la pour l'ajuster.
3. Pour chaque pastille, saisissez son entité (`binary_sensor.fenetre_salon_contact`, `camera.jardin`…).
4. « Générer le YAML », puis « Copier ».
5. Copiez le plan dans `/config/www/` (par exemple `/config/www/plan.svg`, adresse `/local/plan.svg`), créez une carte `picture-elements` dans le tableau Centre de contrôle et collez le code dans son éditeur YAML.

« Enregistrer le projet » garde le plan et les pastilles dans un fichier `pastilles.json` pour y revenir plus tard.

**Adaptation à l'écran** : les positions sont en pourcentages de l'image, donc le plan et ses pastilles restent justes sur téléphone, tablette et ordinateur. Pour un écran très large, faites une 2e version du plan plus large et affichez-la avec une condition d'écran (`conditional` + `screen`).

Ne publiez pas le plan réel de votre maison avec l'emplacement des caméras : les captures de ce dépôt montrent une maison fictive.

### Le tableau des volets

`dashboards/volets.yaml` : un bandeau `custom:volets-etat` sur toute la largeur, puis une carte `custom:volets-piece` par pièce, rangées en 3 colonnes sur ordinateur (une seule sur téléphone).

1. Dans le bandeau, listez **tous** vos volets sous `volets:` : c'est ce que commandent Tout ouvrir et Tout fermer, et ce que compte le bandeau.
2. Faites une carte par pièce avec ses volets. Donnez-leur un nom court (`nom: Fenêtre`) : le nom de la pièce est déjà en titre. Deux petites pièces peuvent partager une colonne (deux cartes dans la même section).
3. Les heures du soleil viennent de l'intégration **Soleil**, installée d'office. Sans elle, le bandeau affiche « – ».

Ce que montre chaque volet : Ouvert, Fermé, Ouvert à 50 % (si le module donne sa position), Ouverture… / Fermeture… pendant un mouvement, Ne répond pas s'il est hors ligne (boutons désactivés). La flèche qui ne sert à rien est grisée.

Il n'y a pas de confirmation sur Tout ouvrir / Tout fermer : un volet se rouvre aussi vite qu'il se ferme. Le tableau ne remplace pas les automatisations : la fermeture en Absent et en Nuit (automatisation 1) et la fin du mode Nuit à l'ouverture d'un volet (automatisation 6) continuent de marcher.

## 8. Matériel avancé

Capteurs, sirènes, caméras et une enceinte font déjà une alarme complète. Ce qui suit la complète, comme sur une installation du commerce : un clavier à l'entrée, une serrure connectée, le portail et la porte de garage. Chaque élément est facultatif.

### Clavier Zigbee et badges RFID

Un **clavier mural** près de la porte d'entrée remplace le téléphone pour armer et désarmer, comme sur une alarme du commerce :

- **armer d'un appui** sur Absent, Partiel ou Nuit, sans code ;
- **désarmer** avec un code ou en présentant un **badge RFID** (porte-clés ou carte), pratique pour les enfants, une aide à domicile ou un voisin ;
- **voyants et bips** : le clavier montre l'état de l'alarme et bipe pendant le délai d'entrée ;
- **bouton SOS** (panique) qui lance les sirènes et une alerte ;
- **anti-arrachement** : le clavier signale s'il est décroché du mur (`binary_sensor.*_tamper`).

**Le matériel** : un clavier Zigbee pris en charge par Zigbee2MQTT ou ZHA, avec lecteur RFID intégré (par exemple le frient KEPZB-110, vendu avec des badges). Il fonctionne sur piles ; vérifiez sur la page de l'appareil dans Zigbee2MQTT qu'il remonte bien `action`, `action_code` et `arm_mode`.

**Comment ça marche** :

```
touche / code / badge ──► Zigbee2MQTT : action + action_code ──► blueprint ou automatisation ──► Alarmo
                                                                                                  │
voyants et bips du clavier ◄── Zigbee2MQTT : arm_mode ◄── blueprint (suit l'état d'Alarmo) ◄─────┘
```

**Mise en place (Zigbee2MQTT)** :

1. Appairez le clavier et donnez-lui un nom simple dans Zigbee2MQTT, par exemple « Clavier entrée » (son topic devient `zigbee2mqtt/Clavier entrée`).
2. Installez un **blueprint clavier + Alarmo**, par exemple [frient keypad with Alarmo](https://github.com/Bygood91/frient_keypad_alarmo) (il en existe d'autres pour d'autres claviers). Il vérifie les codes tapés et renvoie l'état d'Alarmo au clavier (voyants, bips du délai d'entrée, « armement impossible »). Il propose aussi des cases pour lancer des actions à l'armement, au désarmement et sur le bouton SOS.
3. Ajoutez les automatisations de [`config/materiel-avance/clavier-zigbee.yaml`](../config/materiel-avance/clavier-zigbee.yaml), en remplaçant « Clavier entrée » par le nom de votre clavier :
   - **A. Armer sans code** : un appui sur Absent, Partiel ou Nuit arme Alarmo, comme sur le tableau ;
   - **B. Un badge désarme** : le badge lu est transmis à Alarmo comme code ;
   - **C. Script Panique** à brancher sur le bouton SOS : sirènes et notification critique.
4. **Enregistrer un badge** : présentez-le au clavier, puis lisez l'identifiant reçu (il commence par `+`) dans l'entité `sensor.<clavier>_action_code` ou dans les journaux de Zigbee2MQTT. Dans Alarmo > Codes, créez un utilisateur (par exemple « Badge bleu ») avec cet identifiant comme code, autorisé à désarmer. Un badge perdu : supprimez ou désactivez son utilisateur, il ne désarme plus.
5. Facultatif : ajoutez `binary_sensor.<clavier>_tamper` dans Alarmo comme capteur **Toujours actif**, pour déclencher si quelqu'un arrache le clavier.

**Sécurité** : ne mettez jamais un vrai code dans le blueprint ou dans un fichier publié. Les codes et les badges vivent dans les utilisateurs Alarmo. Un badge se copie plus facilement qu'un code : réservez-le au désarmement d'une maison qui a aussi caméras et sirènes, et gardez le code pour les autres usages.

Autres claviers possibles : d'autres claviers Zigbee (parfois sans lecteur RFID) ou Z-Wave fonctionnent avec Alarmo sur le même principe, avec leur propre blueprint. Une tablette murale avec le tableau Alarme peut aussi faire office de clavier.

### Serrure connectée

Une serrure motorisée sur la porte d'entrée (Zigbee, Z-Wave, Matter, ou Wi-Fi / Bluetooth avec un pont) apparaît comme `lock.*` dans Home Assistant : verrouillée, déverrouillée, bloquée.

- **Verrouiller en partant** : l'automatisation D de [`config/materiel-avance/serrure-portail-garage.yaml`](../config/materiel-avance/serrure-portail-garage.yaml) (un package, à copier dans `/config/packages/`) verrouille la porte quand l'alarme passe en Absent.
- **Être prévenu** : l'automatisation E notifie si la serrure se bloque, ou si elle reste déverrouillée 10 min alors que l'alarme est armée.
- **Ne déverrouillez pas automatiquement au désarmement** : un badge ou un code qui désarme l'alarme ne doit pas ouvrir la porte en plus. Gardez les deux gestes séparés.
- Si la serrure a son propre clavier, ses codes restent dans la serrure ; ne les recopiez pas dans Home Assistant.
- Gardez de toute façon le **détecteur d'ouverture** sur la porte : la serrure dit si c'est verrouillé, pas si la porte est ouverte.

### Portail et porte de garage motorisés

- **Porte de garage** : un module de porte de garage (Wi-Fi, Zigbee ou Matter) ou l'intégration de la motorisation la rend pilotable comme un `cover.*` avec `device_class: garage`. Ajoutez un détecteur d'ouverture si le module n'en a pas, et déclarez-le dans Alarmo comme une **porte** (Absent, et Nuit si personne n'y passe la nuit).
- **Portail** : la plupart des moteurs n'ont qu'une entrée « bouton » (ouvre, arrête, ferme à chaque appui). Un **module relais sec Zigbee** branché sur cette entrée, en mode impulsion (0,5 s), plus un **détecteur d'ouverture** sur le portail, donnent un vrai `cover.portail` : le package d'exemple le crée avec un modèle (`template: cover`). Le portail reste aussi commandé par sa télécommande et son visiophone ; le détecteur suit l'état réel.
- **En Absent**, l'automatisation D ferme la porte du garage et le portail s'ils sont restés ouverts. L'automatisation E prévient s'ils s'ouvrent alors que l'alarme est armée.
- **Sécurité** : vérifiez que la motorisation a sa cellule photoélectrique (arrêt sur obstacle) avant toute fermeture automatique, et n'ouvrez jamais à distance sans voir le portail (caméra).
- **Sur les tableaux** : ajoutez-les au Centre de contrôle (pastille porte ou volet) et, si vous voulez, une carte de plus dans le tableau des volets (`custom:volets-piece` accepte tout `cover.*`).

## 9. Ce que l'expérience a appris

- **Peu de choses, bien lisibles** : pas de bandeaux d'avertissement, pas de sirènes ni d'automatisations sur le tableau de tous les jours, réservez-les à un tableau d'administration. Une pièce par sous-titre, jamais de pièces regroupées.
- **Le journal** se noie sous les détecteurs de présence : ne mettez que l'alarme et les ouvertures.
- **Un détecteur de fuite** qui n'a jamais rien envoyé reste « inconnu » : affichez OK, et rouge seulement s'il est « on ».
- **Volets Zigbee** : un volet arrêté en cours de descente passe en « open ». Pour détecter un lever, écoutez « opening ».
- **Annonces en Google Cast** : certaines barres de son coupent le dernier mot et la musique en cours ; DLNA fonctionne mieux. Les annonces sont ce que la famille apprécie le plus : on sait sans regarder si l'alarme est partie.
- **Sirènes solaires à radar** : elles sonnent seules sur leur radar quand elles sont armées. Ne les armez que quand il le faut (automatisation 7). Elles bipent à chaque changement de mode : évitez-les en Nuit.
- **Forçage** : seulement en Partiel. En Absent et en Nuit, tout doit être fermé.

## 10. Dépannage

### Le journal (48 h) est vide dans l'appli mobile

**Symptôme** : dans l'appli Home Assistant du téléphone, la carte Journal du tableau Alarme s'affiche souvent vide. Il faut tirer l'écran vers le bas pour rafraîchir et voir les événements.

**Cause probable** : la carte Journal de HA est *virtualisée* : seules les lignes visibles à l'écran sont dessinées. Placée en bas du tableau, elle est hors écran au chargement. Dans l'appli mobile, après un passage en arrière-plan ou un défilement, la liste ne se redessine parfois plus : les données sont chargées mais aucune ligne n'est affichée. Plus rarement, après une longue mise en veille, l'abonnement au journal revient sans données.

**Correctif** : la carte `custom:journal-fiable` (`www/journal-fiable.js`, à ajouter aux ressources) enveloppe la carte Journal. Quand elle devient visible à l'écran, quand l'appli revient au premier plan, ou quand la connexion revient, elle vérifie :
- pas de données : elle recrée la carte (au plus une fois toutes les 20 s) ;
- des données mais aucune ligne dessinée : elle reconstruit la liste.

```yaml
- type: custom:journal-fiable
  grid_options: { columns: full, rows: 8 }
  card:
    type: logbook
    hours_to_show: 48
    target:
      entity_id: [alarm_control_panel.alarmo, binary_sensor.porte_entree_contact]
```

Cette carte s'appuie sur des éléments internes de l'interface de HA. Si une future version les change, elle se comporte simplement comme une carte Journal normale.

## 11. Avant de publier vos propres modifications

Vérifiez qu'aucun de ces éléments ne traîne dans vos fichiers ou vos captures : prénoms dans les noms de pièces, adresse ou nom de domaine (DuckDNS…), adresses IP, codes d'alarme, codes du clavier et identifiants de badges RFID, numéros de série des caméras, identifiants Eufy, jetons d'accès, images des caméras, plaques d'immatriculation, plan réel de la maison.
