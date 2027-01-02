# Construire son alarme avec Home Assistant

🇫🇷 Français · [🇬🇧 English](README.en.md)

On parle souvent de Home Assistant pour allumer des lumières ou piloter le chauffage. Ce dépôt sert à autre chose : **construire une vraie alarme maison**, pas à pas, avec [Alarmo](https://github.com/nielsfaber/alarmo), des capteurs bon marché et un **beau tableau de bord simple à utiliser, quel que soit l'âge**.

Il s'adresse à ceux qui veulent aller plus loin qu'une alarme classique, avec **une alarme sur mesure**, vraiment adaptée à leurs besoins. Et toujours sans abonnement à une société de télésurveillance, simple à utiliser pour toute la famille : on voit d'un coup d'œil si l'alarme est activée et si quelque chose est ouvert, on change de mode avec un seul bouton, et chaque mode explique en quelques mots ce qu'il fait.

![Tableau Alarme sur ordinateur](captures/alarme-ordinateur.jpg)

## Bien plus qu'une alarme classique

Une alarme du commerce détecte et sonne. Avec Home Assistant, l'alarme **commande aussi le reste de la maison**, et le reste de la maison peut la commander.

| Ce que ça fait | Comment | Dans ce dépôt |
|---|---|---|
| 🪟 **Les volets se ferment** quand on part ou la nuit | Alarmo passe en Absent ou Nuit | En place, [automatisation 1](config/automations.yaml) |
| 🗣️ **L'alarme parle** : délais, fenêtre restée ouverte, intrusion | Enceinte connectée | En place, [voir plus bas](#lalarme-qui-parle--les-annonces-sur-une-enceinte) |
| 🌙 **Nuit douce** : pas de sirène qui réveille les enfants en sursaut, la lumière de la **chambre des parents, là où ils dorment**, clignote 1 minute (ici avec celle du bureau) ; les chambres des enfants restent éteintes | Mode Nuit + un interrupteur | En place chez l'auteur, [version à copier](config/materiel-avance/au-dela-de-l-alarme.yaml) |
| 🌅 **Le mode Nuit s'arrête tout seul** le matin | 7 h, un volet ouvert, ou quelqu'un qui se lève | En place, [automatisation 6](config/automations.yaml) |
| 🔒 **La serrure se verrouille** quand l'alarme passe en Absent | Serrure connectée | [Exemple à adapter](config/materiel-avance/serrure-portail-garage.yaml) |
| 🔑 **Verrouiller la porte arme l'alarme** (s'il n'y a plus personne), **la déverrouiller la désarme** (personne identifiée seulement) | Serrure connectée | [Exemple à adapter](config/materiel-avance/au-dela-de-l-alarme.yaml) |
| 🚗 **Portail et garage se ferment** en Absent | Relais ou module motorisé | [Exemple à adapter](config/materiel-avance/serrure-portail-garage.yaml) |

« En place » : utilisé dans la maison qui a servi de modèle. « Exemple à adapter » : à brancher sur votre matériel ; il n'a pas été éprouvé dans une vraie maison.

**Et au-delà** : allumer toutes les lumières en cas d'intrusion la journée, couper le chauffage quand on part, simuler une présence avec quelques lampes en vacances. Tout ce que Home Assistant pilote peut réagir à l'état de l'alarme. Détails et précautions (serrure surtout) dans le [guide](docs/guide.fr.md#bien-plus-quune-alarme).

## Ce qu'il faut acheter

### L'essentiel d'une alarme

| Matériel | Pourquoi | Combien |
|---|---|---|
| **Une box Home Assistant** | Le cerveau de l'alarme (Home Assistant Green, Raspberry Pi, mini-PC…) | 1 |
| **Une clé ou passerelle Zigbee** | Fait parler Home Assistant avec les capteurs, sans Wi-Fi ni cloud | 1 |
| **Détecteurs d'ouverture** | Un par porte extérieure, porte-fenêtre, baie vitrée et fenêtre accessible. C'est la base : on sait ce qui est ouvert avant d'armer, et une effraction déclenche tout de suite | 1 par ouverture |
| **Détecteurs de présence (mouvement)** | Dans les pièces de passage (entrée, couloir, salon) : ils attrapent quelqu'un qui serait entré sans ouvrir une porte surveillée | 2 ou 3 |
| **Sirènes** | Sans bruit, une alarme ne fait pas fuir. Au moins une sirène intérieure, idéalement une extérieure | 1 à 3 |
| **Caméras extérieures** | Voir ce qui se passe, détecter une *personne* (pas un chat), enregistrer. Elles suivent le mode de l'alarme | 2 à 4 |
| **Enceinte connectée** | L'alarme parle : « Vous avez 60 secondes pour sortir », « Désarmez l'alarme », « Alarme déclenchée », « Alarme désactivée ». On sait où en est l'alarme sans regarder un écran. Google Cast, AirPlay (HomePod), Sonos, Alexa, DLNA… | 1 ou plus |

**Le strict minimum** : la box, la clé Zigbee, des détecteurs d'ouverture et une sirène. C'est déjà une vraie alarme. Le reste s'ajoute quand vous voulez.

Pourquoi **Zigbee** : les capteurs tiennent 1 à 2 ans sur une pile bouton, fonctionnent même si Internet est coupé, coûtent peu, et les appareils branchés sur le secteur (modules de volets, prises) renforcent le réseau. Préférez des capteurs Zigbee à des capteurs Wi-Fi sur pile, qui se vident vite et dépendent souvent d'un cloud.

### Pour aller plus loin

| Matériel | Ce que ça ajoute |
|---|---|
| **Modules de volets roulants** | Les volets se ferment tout seuls quand on part ou la nuit, et un tableau Volets les pilote tous |
| **Détecteurs de fumée et de fuite d'eau** | Alerte sur le téléphone, 24 h/24 |
| **Clavier Zigbee avec lecteur de badges RFID** | Armer d'un appui à l'entrée, désarmer avec un code ou un badge, bouton SOS, voyants et bips du délai d'entrée |
| **Serrure connectée** | Se verrouille toute seule en Absent, alerte si elle reste ouverte ou se bloque |
| **Portail et porte de garage motorisés** | Pilotés depuis Home Assistant, fermés automatiquement en Absent, surveillés par l'alarme |

Le [guide](docs/guide.fr.md#1-le-matériel-à-acheter) détaille quoi choisir.

## Les étapes

1. **Installer le matériel** : clé Zigbee, puis appairer les capteurs pièce par pièce ([guide, section 1](docs/guide.fr.md#1-le-matériel-à-acheter)).
2. **Configurer l'alarme avec Alarmo** : modes Absent, Partiel, Nuit, délais d'entrée et de sortie, code pour désarmer ([section 2](docs/guide.fr.md#2-alarmo)).
3. **Installer le tableau de bord** : cartes personnalisées et tableaux d'exemple ([sections 3 et 7](docs/guide.fr.md#3-les-cartes-personnalisées)).
4. **Ajouter les automatismes** : sirènes, notifications, annonces vocales sur l'enceinte, volets ([section 5](docs/guide.fr.md#5-les-automatisations)).
5. **Brancher les caméras** ([section 6](docs/guide.fr.md#6-les-caméras)).
6. *Si vous voulez* : **clavier à badges, serrure, portail, porte de garage** ([section 8](docs/guide.fr.md#8-matériel-avancé)).

## Ce que fait l'ensemble

| Brique | Rôle | Matériel de l'exemple |
|---|---|---|
| **Alarmo** | Le cerveau : modes Absent, Partiel, Nuit, délais d'entrée et de sortie, code pour désarmer | Intégration du Marketplace |
| **Capteurs d'ouverture** | Portes, fenêtres, portes-fenêtres, baies vitrées | Zigbee |
| **Détecteurs de mouvement** | Présence dans la maison (Absent et Partiel) | Zigbee |
| **Sirènes** | Intérieures pendant une alarme ; extérieure à radar armée seulement si une *personne* est vue | Zigbee, sirène solaire |
| **Notifications** | Alerte critique sur le téléphone, armement refusé avec ce qui est ouvert ; un appui ouvre le tableau des alertes | Appli Home Assistant |
| **Caméras extérieures** | Suivent l'alarme, détectent les personnes | Eufy + HomeBase via un pont (voir plus bas) ; autres caméras possibles |
| *Option* **Volets roulants** | Se ferment tout seuls en Absent et en Nuit ; leur ouverture le matin arrête le mode Nuit | Modules Zigbee pour volets |
| **Annonces vocales** | L'alarme dit ce qu'elle fait : armement, délai d'entrée, déclenchement, désarmement, ce qui est ouvert | Toute enceinte connectée : Google Cast, AirPlay, Sonos, Alexa, DLNA… |
| *Option* **Fumée et fuites** | Affichées sur le tableau, alerte critique 24 h/24, hors alarme, et dans l'historique des alertes | Zigbee |
| *Option* **Clavier et badges** | Armer, désarmer avec un code ou un badge RFID, bouton SOS | Clavier Zigbee avec lecteur RFID |
| *Option* **Serrure, portail, garage** | Verrouillage et fermeture en Absent, alerte s'ils s'ouvrent alarme armée | Serrure connectée, relais Zigbee, module de porte de garage |

## La configuration d'Alarmo en images

Modes et délais, liste des capteurs, réglages d'un capteur et codes. Le [guide](docs/guide.fr.md#alarmo-en-images) explique chaque écran.

<a href="captures/config/alarmo-modes.jpg"><img src="captures/config/alarmo-modes.jpg" alt="Modes et délais" width="400" valign="top"></a>
<a href="captures/config/alarmo-capteur.jpg"><img src="captures/config/alarmo-capteur.jpg" alt="Réglages d'un capteur" width="400" valign="top"></a>
<a href="captures/config/alarmo-capteurs.jpg"><img src="captures/config/alarmo-capteurs.jpg" alt="Liste des capteurs" width="400" valign="top"></a>
<a href="captures/config/alarmo-codes.jpg"><img src="captures/config/alarmo-codes.jpg" alt="Codes et utilisateurs" width="400" valign="top"></a>

## L'alarme qui parle : les annonces sur une enceinte

« Vous avez 60 secondes pour sortir », « Alarme non activée. Ouvert : fenêtre de la cuisine », « Désarmez l'alarme ». Google Cast, AirPlay (HomePod), Sonos, Alexa, DLNA : presque toute enceinte connectée convient. La configuration tient en 4 étapes.

**1. Ajouter une voix.** *Paramètres > Appareils et services > Ajouter une intégration > Google Translate text-to-speech*, langue française. On obtient `tts.google_translate_fr_fr`. (Piper fonctionne aussi, sans Internet.)

<a href="captures/config/tts-integration.jpg"><img src="captures/config/tts-integration.jpg" alt="Intégration de synthèse vocale" width="600"></a>

**2. Ajouter l'enceinte.** La plupart sont découvertes toutes seules et apparaissent comme un `media_player`, ici `media_player.barre_de_son`.

**3. Installer l'automatisation** « Alarme – annonces vocales » ([automatisation 5](config/automations.yaml), déjà dans le package) et y mettre votre enceinte. L'action qui parle :

```yaml
- action: tts.speak
  target: { entity_id: tts.google_translate_fr_fr }     # la voix
  data:
    media_player_entity_id: media_player.barre_de_son   # votre enceinte
    message: "{{ texte }}"                              # la phrase selon l'état de l'alarme
```

<a href="captures/config/tts-action.jpg"><img src="captures/config/tts-action.jpg" alt="L'action Parler dans l'automatisation des annonces" width="800"></a>

Avec une Echo (Alexa), on remplace cette action par `notify.send_message` vers `notify.<votre_echo>_speak`.

**4. Tester** dans *Outils de développement > Actions* avant de compter dessus.

<a href="captures/config/ha-tester-voix.jpg"><img src="captures/config/ha-tester-voix.jpg" alt="Tester la voix" width="500"></a>

Les phrases de chaque moment, le tableau par type d'enceinte et le réglage du volume sont dans le [guide](docs/guide.fr.md#les-annonces-vocales).

## Les tableaux de bord

### 1. Tableau Alarme

Le tableau de tous les jours, en 3 blocs : **Alarme**, **Caméras**, **Capteurs**. Sur téléphone, les blocs se suivent.

| Désarmée | Nuit, 2 ouvertures | Ce que fait chaque mode |
|---|---|---|
| ![Alarme désarmée](captures/etat-desarme-telephone.jpg) | ![Mode Nuit](captures/etat-nuit-ouvertures-telephone.jpg) | ![Rappel des modes](captures/rappel-des-modes-telephone.jpg) |

- **Bandeau d'état** : vert désarmée, rouge activée, orange qui pulse pendant l'activation. En dessous, ce qui est ouvert et depuis combien de temps.
- **4 boutons** : Absent, Partiel, Nuit, Désarmé. Armer se fait d'un appui ; un pavé numérique apparaît pour désarmer.
- **Ce que fait chaque mode** : ce qui est surveillé, les délais, les volets, les sirènes, les caméras. Le mode en cours est encadré.
- **Forçage au 2e essai (Partiel seulement)** : si une fenêtre bloque l'armement, redemander Partiel dans les 2 minutes arme quand même et ferme le volet de cette fenêtre. En Absent et en Nuit, tout doit être fermé.
- **Mode Nuit qui s'arrête tout seul** le matin : à 7 h, quand un volet s'ouvre, ou quand quelqu'un se lève entre 6 h et 7 h. Sans annonce, pour ne réveiller personne.

### 2. Caméras

| Bloc caméras (images floutées) | Réglages avancés dépliés |
|---|---|
| ![Caméras](captures/cameras-telephone.jpg) | ![Paramètres de la HomeBase](captures/alarme-parametres-homebase.jpg) |

- Une vignette par caméra avec sa batterie ; un appui ouvre le direct.
- Un bandeau dit le **mode réel des caméras** (Absent, Nuit, Programme, Facteur, Désarmé), même quand le programme Eufy change de lui-même.
- Les caméras **suivent l'alarme** : Absent ou Partiel → Absent, Nuit → un mode Nuit qui enregistre sans sonner, Désarmé → Programme.
- Les réglages manuels sont repliés sous « Paramètres avancés », pour ne pas être touchés par erreur.

### 3. Capteurs

![Capteurs par pièce](captures/capteurs-telephone.jpg)

- Une section par pièce, jamais de pièces regroupées : chaque ouverture à gauche, son volet à droite. Vert fermé, orange fenêtre ouverte, rouge porte ouverte, gris hors ligne.
- Puis mouvements, fumée et fuites, et un lien vers le tableau Maintenance pour les piles.

### 4. Journal des événements

![Journal 48 h](captures/journal-ordinateur.jpg)

L'historique des 48 dernières heures : armements, désarmements, déclenchements, et chaque porte ou fenêtre ouverte puis fermée. Les détecteurs de mouvement en sont exclus, sinon ils noient tout le reste. La carte `journal-fiable` évite que le journal reste vide dans l'appli mobile ([dépannage](docs/guide.fr.md#10-dépannage)).

### 5. Tableau des alertes

| Sur ordinateur (exemple fictif) | Sur téléphone |
|---|---|
| ![Tableau Alertes](captures/alertes-ordinateur.jpg) | ![Alertes sur téléphone](captures/alertes-telephone.jpg) |

Un tableau à part, celui qu'ouvre un appui sur une notification d'alerte. Il répond à deux questions : « que s'est-il passé ? » et « quand ? ».

- **Bandeau de la dernière alerte** : rouge pour une intrusion, orange pour de la fumée, bleu pour une fuite d'eau, avec le détail (quelle porte, quel détecteur), la date et « il y a 47 min ». Il reste coloré 24 h, puis repasse au vert « Tout est calme ». Pendant une alarme en cours, ou si un détecteur de fumée ou de fuite est encore actif, il clignote.
- **Dernière alerte de chaque type** : intrusion, fumée, fuite d'eau, chacune avec sa date et son détail, ou « Aucune alerte » en vert.
- **Historique** : toutes les alertes des 10 derniers jours, regroupées par jour (Aujourd'hui, Hier, puis la date).

**Comment ça marche** : à chaque alerte, l'automatisation qui envoie la notification écrit aussi une ligne `31/12/2026 17:40|Porte d'entrée` dans une entrée texte, une par type (`input_text.derniere_alerte_intrusion`, `_fumee`, `_fuite_d_eau`). La dernière alerte de chaque type reste donc gardée **sans limite de durée**, même après un redémarrage. L'historique, lui, relit les valeurs passées de ces entrées dans l'historique de Home Assistant (l'enregistreur), qui les garde 10 jours par défaut (`purge_keep_days`). Rien d'autre à installer : pas de base de données, pas d'intégration. Les essais dont le texte commence par « TEST » sont masqués. Le détail est dans le [guide](docs/guide.fr.md#le-tableau-des-alertes).

L'ancienne version, sans carte perso (markdown + Mushroom, sans historique), est gardée dans `dashboards/alertes-v1.yaml`.

### 6. Centre de contrôle

![Centre de contrôle](captures/centre-de-controle.jpg)

Le plan de la maison, avec **une pastille en direct pour chaque appareil** : portes et fenêtres, volets, mouvements, fumée, fuites, sirènes, caméras, barre de son. Un appui sur une pastille ouvre le détail. En haut : l'état de l'alarme et des caméras, la date, et un bouton vers le tableau Alarme (qui affiche alors un bouton « Retour »). Le plan est celui de votre maison (la capture montre une maison fictive). Donnez une photo de votre plan à Claude pour qu'il le redessine en vectoriel, puis placez vos capteurs et caméras avec la page `tools/plan/placer-pastilles.html`, qui génère le code ([guide](docs/guide.fr.md#le-centre-de-contrôle--votre-plan-avec-les-pastilles)).

### 7. Tableau des volets

| Sur ordinateur (maison fictive) | Sur téléphone |
|---|---|
| ![Tableau Volets](captures/volets-ordinateur.jpg) | ![Volets sur téléphone](captures/volets-telephone.jpg) |

Pour aller plus loin, si vous avez des volets roulants motorisés : un tableau pour les piloter tous, dans le même style que le tableau Alarme. Violet pour la nuit (fermé), orange pour le jour (ouvert), en teintes douces.

- **Bandeau** : combien de volets sont ouverts ou fermés (« Tous les volets sont fermés », « 3 ouverts, 2 fermés »), l'heure du lever et du coucher du soleil. Il pulse quand un volet bouge.
- **Tout ouvrir / Tout fermer** : deux grands boutons pour toute la maison, et « Tout arrêter » pendant un mouvement.
- **Une carte par pièce** : chaque volet avec son état (Ouvert, Fermé, Ouvert à 50 %, Ne répond pas) et depuis quand, et ses boutons ▲ ■ ▼. La flèche inutile est grisée (▲ sur un volet déjà ouvert). Un appui sur le nom ouvre le détail du volet.
- **La pastille de la pièce est un bouton** : si tout est fermé, elle ouvre la pièce, sinon elle la ferme.

Les cartes `volets-etat` et `volets-piece` sont dans le même fichier que les autres (`dist/alarm-home-assistant.js`), en français et en anglais. Exemple prêt à coller : `dashboards/volets.yaml` ([guide](docs/guide.fr.md#le-tableau-des-volets)). La fermeture automatique en Absent et en Nuit reste faite par l'automatisation 1.

## Les caméras : Eufy, ou d'autres

**Eufy (configuration de l'exemple)** : caméras Eufy SoloCam reliées à une HomeBase 3. Home Assistant leur parle par un **pont Eufy** :
- l'add-on [eufy-sdk bridge](https://github.com/mega-yfue/ha-eufy-sdk-addon) et l'intégration [ha-eufy-sdk](https://github.com/mega-yfue/ha-eufy-sdk), utilisés ici ;
- ou le couple plus répandu [eufy-security-ws](https://github.com/bropat/eufy-security-ws) + [eufy_security](https://github.com/fuatakgun/eufy_security).

Le pont se connecte avec un **compte Eufy secondaire**, invité par le compte principal. Il donne les images, la détection de personne, la batterie et le mode de la HomeBase (Absent, Programme, modes personnalisés).

**Autres caméras** : rien n'oblige à prendre Eufy. Toute caméra reconnue par Home Assistant convient : caméras Wi-Fi grand public (Reolink, Tapo, Ezviz…), caméras ONVIF ou RTSP, [Frigate](https://frigate.video) pour la détection de personnes, ou appareils Zigbee/Matter. Il suffit de remplacer :
- les entités `camera.*` des vignettes ;
- le capteur « personne détectée » dans l'automatisation de la sirène extérieure ;
- les 2 automatisations de la HomeBase, à supprimer ou à adapter à votre système.

## Contenu du dépôt

| Dossier | Contenu |
|---|---|
| `dist/` | `alarm-home-assistant.js` : toutes les cartes en un seul fichier, installable par le Marketplace (`hacs.json`) |
| `www/` | Sources des cartes : `alarme-moderne.js` (état, modes, rappel, caméras ; français et anglais), `alertes-moderne.js` (tableau des alertes), `volets-moderne.js` (tableau des volets), `carte-si-url.js`, `journal-fiable.js` |
| `dashboards/` | Tableaux d'exemple : `alarme.yaml`, `alertes.yaml` (et l'ancienne `alertes-v1.yaml`), `centre-de-controle.yaml`, `volets.yaml` |
| `captures/config/` | Captures des réglages d'Alarmo et de Home Assistant (reprises dans le guide) |
| `config/` | `packages/alarme.yaml` (tout en un : entrées + automatisations), `automations.yaml` (10 automatisations), `scripts.yaml` (script Panique), `helpers.yaml`, `secrets.example.yaml`, `materiel-avance/` (clavier à badges, serrure, portail, garage, nuit douce et serrure qui arme) |
| `themes/` | `alarme.yaml` : mêmes couleurs partout |
| `tools/plan/` | Outils du Centre de contrôle : `placer-pastilles.html` (placer capteurs et caméras sur votre plan, génère le YAML), `dessiner-plan.py` (plan vectoriel d'exemple) |
| `plans/` | `plan-exemple.svg`, un plan fictif simple |
| `docs/` | Guide pas à pas ([français](docs/guide.fr.md), [English](docs/guide.en.md)) |

Toutes les entités des exemples sont celles d'une **maison fictive** (`binary_sensor.fenetre_salon_contact`, `cover.volet_chambre_1`…). Remplacez-les par les vôtres.

## Démarrage rapide

1. Installez **Alarmo**, **Mushroom** et **expander-card** depuis le **Marketplace** (le magasin intégré à Home Assistant depuis la version 2026.11, qui remplace HACS).
2. Ajoutez ce dépôt comme dépôt personnalisé du Marketplace (type Tableau de bord) et installez « Alarm Home Assistant cards ». Ou copiez `dist/alarm-home-assistant.js` dans `/config/www/` et ajoutez-le comme ressource.
3. Copiez `config/packages/alarme.yaml` dans `/config/packages/` (entrées + automatisations) et remplacez les entités par les vôtres.
4. Créez un tableau vide et collez `dashboards/alarme.yaml` dans l'éditeur de configuration brute.
5. Dessinez votre plan et placez vos capteurs avec `tools/plan/placer-pastilles.html`.

Le détail est dans le [guide](docs/guide.fr.md).

## Prérequis

- Home Assistant 2025.x ou plus récent (vues « sections ») ; 2026.11 ou plus pour l'installation par le Marketplace
- [Alarmo](https://github.com/nielsfaber/alarmo)
- [Mushroom](https://github.com/piitaya/lovelace-mushroom) v5
- [expander-card](https://github.com/MelleD/lovelace-expander-card) (seulement pour la partie caméras)
- Facultatif : caméras (Eufy avec pont, ou autres), enceinte pour les annonces

## Licence

MIT, voir [LICENSE](LICENSE).
