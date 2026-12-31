# Construire son alarme, pas à pas

🇫🇷 Français · [🇬🇧 English](guide.en.md)

Ce guide reprend, dans l'ordre, la mise en place d'une alarme complète sur Home Assistant avec Alarmo. Le but est que toute la famille puisse s'en servir sans mode d'emploi. Les exemples utilisent une maison fictive : entrée, salon (fenêtre + baie vitrée), cuisine, 2 chambres, bureau, salle de bain, garage.

## 1. Le matériel à acheter

### La base : Home Assistant et Zigbee

- **Home Assistant** : une box dédiée (Home Assistant Green ou Yellow), un Raspberry Pi 4/5 ou un mini-PC. Branchez-la en Ethernet et, si possible, sur un petit onduleur : une alarme doit tenir une coupure de courant.
- **Une clé Zigbee** (coordinateur) : par exemple Home Assistant Connect ZBT-1/ZBT-2 ou une clé Sonoff Zigbee 3.0. Branchez-la sur une **rallonge USB** de 50 cm à 1 m, loin de la box et du Wi-Fi, sinon les capteurs décrochent.
- **Le logiciel Zigbee** : ZHA (intégré à Home Assistant, le plus simple) ou Zigbee2MQTT (plus de réglages, utilisé dans cet exemple). Les deux fonctionnent avec Alarmo.
- **Le réseau Zigbee maillé** : chaque appareil branché sur le secteur (module de volet, prise, sirène sur secteur) relaie le signal. Si un capteur est loin (garage, abri de jardin), ajoutez une prise Zigbee à mi-chemin.

### Les capteurs

| Capteur | Où | Conseils |
|---|---|---|
| **Détecteur d'ouverture** (contact de porte/fenêtre) | Chaque porte extérieure, porte-fenêtre, baie vitrée, fenêtre accessible du rez-de-chaussée, porte de garage | Petit, à pile bouton (CR2032), aimant sur l'ouvrant. Aqara, Sonoff, Tuya Zigbee… Vérifiez l'écart maximal entre aimant et capteur sur les baies coulissantes |
| **Détecteur de présence** (mouvement) | Entrée, couloir, pièce de vie : là où un intrus passe forcément | Un PIR classique suffit pour une alarme ; il réagit vite. Les radars (mmWave) voient aussi une personne immobile, utile pour l'éclairage mais plus sensibles aux faux positifs. Évitez de viser une fenêtre ou un radiateur. Si vous avez des animaux, choisissez un modèle « pet immune » et laissez les PIR hors du mode Nuit |
| **Sirène intérieure** | Couloir ou entrée, en hauteur | Zigbee, alimentée sur secteur de préférence (elle sert aussi de relais). Vérifiez la puissance annoncée (90 dB et plus) |
| **Sirène extérieure** | Façade visible depuis la rue | Les modèles solaires avec flash dissuadent. Attention : certaines ont leur propre radar qui sonne tout seul ; dans cet exemple, la sirène n'est armée que si une caméra voit une *personne* |
| **Caméras extérieures** | Entrée, garage, jardin, arrière de la maison | Choisissez des caméras qui détectent les *personnes* (pas seulement le mouvement) et qui sont reconnues par Home Assistant. Voir la [section 6](#6-les-caméras) |

Pour une maison de taille moyenne, comptez environ : 1 clé Zigbee, 10 à 25 détecteurs d'ouverture, 2 ou 3 détecteurs de présence, 1 ou 2 sirènes intérieures, 1 sirène extérieure et 2 à 4 caméras.

### Pour aller plus loin

- **Modules de volets roulants** Zigbee : les volets se ferment en Absent et en Nuit, et leur ouverture le matin arrête le mode Nuit. Le tableau Volets les pilote tous ([section 7](#le-tableau-des-volets)).
- **Détecteurs de fumée et de fuite** Zigbee : alerte critique sur le téléphone, même alarme désarmée.
- **Une enceinte ou une barre de son** reconnue par Home Assistant (DLNA, Cast…) pour les annonces vocales.

### Le matériel de l'exemple

| Rôle | Exemple | Remarque |
|---|---|---|
| Ouvertures | Capteurs Zigbee porte/fenêtre (Aqara, Sonoff…) | `binary_sensor.*_contact` |
| Mouvements | 3 détecteurs de présence Zigbee | `binary_sensor.presence_*_occupancy` |
| Volets | Modules Zigbee pour volets roulants | `cover.volet_*` |
| Sirènes intérieures | Sirènes Zigbee | `siren.*` |
| Sirène extérieure | Sirène solaire Tuya avec radar | `select.*_alarm_mode` (arm/disarm), pas de commande « sonner » |
| Caméras | Eufy SoloCam + HomeBase | `camera.*`, `select.homebase_arming_mode` |
| Annonces | Barre de son (DLNA ou Cast) | `media_player.barre_de_son` |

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

   - Le **détecteur de l'entrée** voit la personne qui sort. Cochez « Autoriser ouvert à l'armement » (`allow_open`) et donnez-lui les délais de sortie et d'entrée, comme la porte. Sinon l'armement est refusé.
   - Une **porte d'abri de jardin** trop loin du réseau peut être désactivée sans être supprimée (modes vides).
   - Les radars des sirènes extérieures **ne sont pas** des capteurs Alarmo : ils voient les animaux.
5. **Utilisateur** : créez un utilisateur avec un code, exigé **seulement pour désarmer**. Armer se fait d'un appui.

## 3. Les cartes personnalisées

Depuis Home Assistant 2026.11, l'ancien HACS est intégré à Home Assistant sous le nom de **Marketplace**. Le dépôt est prêt pour lui : toutes les cartes sont réunies dans un seul fichier, `dist/alarm-home-assistant.js`, décrit par `hacs.json`.

**Avec le Marketplace (conseillé)**
1. Marketplace > ⋮ > Dépôts personnalisés : ajoutez l'adresse de ce dépôt, type **Tableau de bord** (Dashboard).
2. Cherchez « Alarm Home Assistant cards », installez, puis rechargez la page. La ressource est ajoutée toute seule, et les mises à jour du dépôt arrivent par le Marketplace.

**À la main**
1. Copiez `dist/alarm-home-assistant.js` dans `/config/www/`.
2. Paramètres > Tableaux de bord > ⋮ > Ressources > Ajouter : `/local/alarm-home-assistant.js` (module JavaScript).
3. Rechargez la page (videz le cache du navigateur si besoin).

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

## 5. Les automatisations

Dans `config/automations.yaml` :

| N° | Automatisation | Ce qu'elle fait |
|---|---|---|
| 1 | Fermer les volets | Absent ou Nuit → tous les volets se ferment |
| 2 | Sirènes intérieures | Alarme déclenchée → sirènes allumées, puis éteintes |
| 3 | Forçage au 2e essai | Partiel refusé → redemander dans les 2 min arme quand même et ferme les volets concernés |
| 4 | Notifications | Déclenchement (alerte critique, mémorisée pour le tableau des alertes) et armement refusé, avec ce qui est ouvert |
| 5 | Annonces vocales | « Vous avez 60 secondes pour sortir », etc. ; en Nuit : « n'ouvrez plus de porte ni de fenêtre » |
| 6 | Fin du mode Nuit le matin | Désarme à 7 h, à l'ouverture d'un volet, ou sur un mouvement entre 6 h et 7 h, sans annonce |
| 7 | Sirène extérieure | Armée seulement pendant une alarme, ou 3 min après qu'une caméra a vu une personne en Absent |
| 8 | HomeBase selon l'alarme | Absent/Partiel → away, Nuit → custom2, Désarmé → schedule |
| 9 | Mode caméras affiché | Garde « Programme » affiché quand la HomeBase change d'elle-même |
| 10 | Fumée ou fuite d'eau | Alerte critique 24 h/24, même alarme désarmée ; mémorisée pour le tableau des alertes |

À adapter dans chaque bloc : les entity_id, `notify.mobile_app_mon_telephone`, `media_player.barre_de_son`, la voix `tts.*`.

Le code de désarmement (n° 6) vient de `secrets.yaml` : copiez `config/secrets.example.yaml` dans `/config/secrets.yaml` avec votre code. `!secret` ne marche que dans les fichiers YAML ; si vous créez l'automatisation dans l'éditeur visuel, il faudra y écrire le code, et ne jamais publier cette automatisation.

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

## 8. Ce que l'expérience a appris

- **Peu de choses, bien lisibles** : pas de bandeaux d'avertissement, pas de sirènes ni d'automatisations sur le tableau de tous les jours, réservez-les à un tableau d'administration. Une pièce par sous-titre, jamais de pièces regroupées.
- **Le journal** se noie sous les détecteurs de présence : ne mettez que l'alarme et les ouvertures.
- **Un détecteur de fuite** qui n'a jamais rien envoyé reste « inconnu » : affichez OK, et rouge seulement s'il est « on ».
- **Volets Zigbee** : un volet arrêté en cours de descente passe en « open ». Pour détecter un lever, écoutez « opening ».
- **Annonces en Google Cast** : certaines barres de son coupent le dernier mot et la musique en cours ; DLNA fonctionne mieux.
- **Sirènes solaires à radar** : elles sonnent seules sur leur radar quand elles sont armées. Ne les armez que quand il le faut (automatisation 7). Elles bipent à chaque changement de mode : évitez-les en Nuit.
- **Forçage** : seulement en Partiel. En Absent et en Nuit, tout doit être fermé.

## 9. Dépannage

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

## 10. Avant de publier vos propres modifications

Vérifiez qu'aucun de ces éléments ne traîne dans vos fichiers ou vos captures : prénoms dans les noms de pièces, adresse ou nom de domaine (DuckDNS…), adresses IP, codes d'alarme, numéros de série des caméras, identifiants Eufy, jetons d'accès, images des caméras, plaques d'immatriculation, plan réel de la maison.
