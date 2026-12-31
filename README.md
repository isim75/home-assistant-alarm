# Alarme maison pour Home Assistant : un ensemble de sécurité complet

🇫🇷 Français · [🇬🇧 English](README.en.md)

Une **configuration d'alarme complète** pour Home Assistant, construite sur [Alarmo](https://github.com/nielsfaber/alarmo), avec des tableaux de bord **simples à utiliser, quel que soit l'âge**.

L'idée : une alarme maison que tout le monde dans la famille sait utiliser sans explication. On voit d'un coup d'œil si l'alarme est activée et si quelque chose est ouvert, on change de mode avec un seul gros bouton, et chaque mode explique en quelques mots ce qu'il fait. Tout le reste se fait tout seul.

![Tableau Alarme sur ordinateur](captures/alarme-ordinateur.jpg)

## Un ensemble de sécurité, pas seulement une alarme

| Brique | Rôle | Matériel de l'exemple |
|---|---|---|
| **Alarmo** | Le cerveau : modes Absent, Partiel, Nuit, délais d'entrée et de sortie, code pour désarmer | Intégration HACS |
| **Capteurs d'ouverture** | Portes, fenêtres, portes-fenêtres, baies vitrées | Zigbee (Aqara, Sonoff…) |
| **Détecteurs de mouvement** | Présence dans la maison (Absent et Partiel) | Zigbee |
| **Volets roulants** | Se ferment tout seuls en Absent et en Nuit ; leur ouverture le matin arrête le mode Nuit | Modules Zigbee pour volets |
| **Caméras extérieures** | Suivent l'alarme, détectent les personnes | Eufy + HomeBase, via un pont Eufy (voir plus bas) ; autres caméras possibles |
| **Sirènes** | Intérieures pendant une alarme ; extérieure à radar armée seulement si une *personne* est vue | Zigbee, Tuya solaire |
| **Annonces vocales** | « Vous avez 60 secondes pour sortir », « Alarme désactivée », ce qui est ouvert | Barre de son, enceinte connectée (DLNA, Cast…) |
| **Notifications** | Alerte critique sur le téléphone, armement refusé avec ce qui est ouvert | Appli Home Assistant |
| **Fumée et fuites** | Affichées sur le tableau, hors alarme | Zigbee |

## Les tableaux de bord

### 1. Tableau Alarme

Le tableau de tous les jours, en 3 blocs : **Alarme**, **Caméras**, **Capteurs**. Sur téléphone, les blocs se suivent.

| Désarmée | Nuit, 2 ouvertures | Ce que fait chaque mode |
|---|---|---|
| ![Alarme désarmée](captures/etat-desarme-telephone.jpg) | ![Mode Nuit](captures/etat-nuit-ouvertures-telephone.jpg) | ![Rappel des modes](captures/rappel-des-modes-telephone.jpg) |

- **Bandeau d'état** : vert désarmée, rouge activée, orange qui pulse pendant l'activation. En dessous, ce qui est ouvert et depuis combien de temps.
- **4 gros boutons** : Absent, Partiel, Nuit, Désarmé. Armer se fait d'un appui ; un pavé numérique apparaît pour désarmer.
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

### 3. Capteurs et volets

| Une section par pièce | Tableau Volets |
|---|---|
| ![Capteurs par pièce](captures/capteurs-telephone.jpg) | ![Volets](captures/volets-ordinateur.jpg) |

- Une section par pièce, jamais de pièces regroupées : chaque ouverture à gauche, son volet à droite. Vert fermé, orange fenêtre ouverte, rouge porte ouverte, gris hors ligne.
- Puis mouvements, fumée et fuites, et un lien vers le tableau Maintenance pour les piles.
- Le tableau **Volets** a deux très gros boutons « Ouvrir tous » et « Fermer tous », puis chaque volet par pièce.

### 4. Journal des événements

![Journal 48 h](captures/journal-ordinateur.jpg)

L'historique des 48 dernières heures : armements, désarmements, déclenchements, et chaque porte ou fenêtre ouverte puis fermée. Les détecteurs de mouvement en sont exclus, sinon ils noient tout le reste. La carte `journal-fiable` évite que le journal reste vide dans l'appli mobile ([dépannage](docs/guide.fr.md#9-dépannage)).

### 5. Centre de contrôle

![Centre de contrôle](captures/centre-de-controle.jpg)

Le plan de la maison, avec **une pastille en direct pour chaque appareil** : portes et fenêtres, volets, mouvements, fumée, fuites, sirènes, caméras, barre de son. Un appui sur une pastille ouvre le détail. En haut : l'état de l'alarme et des caméras, la date, la météo, et un bouton vers le tableau Alarme (qui affiche alors un bouton « Retour »). Le plan est un SVG dessiné pour la maison ; un plan fictif d'exemple est fourni dans `plans/`.

## Les caméras : Eufy, ou d'autres

**Eufy (configuration de l'exemple)** : caméras Eufy SoloCam reliées à une HomeBase 3. Home Assistant leur parle par un **pont Eufy** :
- l'add-on [eufy-sdk bridge](https://github.com/mega-yfue/ha-eufy-sdk-addon) et l'intégration HACS [ha-eufy-sdk](https://github.com/mega-yfue/ha-eufy-sdk), utilisés ici ;
- ou le couple plus répandu [eufy-security-ws](https://github.com/bropat/eufy-security-ws) + [eufy_security](https://github.com/fuatakgun/eufy_security).

Le pont se connecte avec un **compte Eufy secondaire**, invité par le compte principal. Il donne les images, la détection de personne, la batterie et le mode de la HomeBase (Absent, Programme, modes personnalisés).

**Autres caméras** : rien n'oblige à prendre Eufy. Toute caméra reconnue par Home Assistant convient : caméras Wi-Fi grand public (Reolink, Tapo, Ezviz…), caméras ONVIF ou RTSP, [Frigate](https://frigate.video) pour la détection de personnes, ou appareils Zigbee/Matter. Il suffit de remplacer :
- les entités `camera.*` des vignettes ;
- le capteur « personne détectée » dans l'automatisation de la sirène extérieure ;
- les 2 automatisations de la HomeBase, à supprimer ou à adapter à votre système.

## Contenu du dépôt

| Dossier | Contenu |
|---|---|
| `www/` | Cartes perso : `alarme-moderne.js` (état, modes, rappel, caméras ; français et anglais), `gros-bouton.js`, `carte-si-url.js`, `journal-fiable.js` |
| `dashboards/` | Tableaux d'exemple : `alarme.yaml`, `volets.yaml`, `centre-de-controle.yaml` |
| `config/` | `automations.yaml` (9 automatisations), `helpers.yaml`, `secrets.example.yaml` |
| `themes/` | `alarme.yaml` : mêmes couleurs partout |
| `plans/` | `plan-exemple.svg`, un plan fictif pour le Centre de contrôle |
| `docs/` | Guide d'installation pas à pas ([français](docs/guide.fr.md), [English](docs/guide.en.md)) |

Toutes les entités des exemples sont celles d'une **maison fictive** (`binary_sensor.fenetre_salon_contact`, `cover.volet_chambre_1`…). Remplacez-les par les vôtres.

## Démarrage rapide

1. Installez **Alarmo**, **Mushroom** et **expander-card** depuis HACS.
2. Copiez les fichiers de `www/` dans `/config/www/` et ajoutez-les comme ressources (type module).
3. Créez les entrées de `config/helpers.yaml`, puis les automatisations de `config/automations.yaml`.
4. Créez un tableau vide et collez `dashboards/alarme.yaml` dans l'éditeur de configuration brute.

Le détail est dans le [guide](docs/guide.fr.md).

## Prérequis

- Home Assistant 2025.x ou plus récent (vues « sections »)
- [Alarmo](https://github.com/nielsfaber/alarmo)
- [Mushroom](https://github.com/piitaya/lovelace-mushroom) v5
- [expander-card](https://github.com/MelleD/lovelace-expander-card) (seulement pour la partie caméras)
- Facultatif : caméras (Eufy avec pont, ou autres), enceinte pour les annonces

## Licence

MIT, voir [LICENSE](LICENSE).
