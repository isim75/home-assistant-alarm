# Build your own alarm with Home Assistant

[🇫🇷 Français](README.md) · 🇬🇧 English

Home Assistant is usually talked about for smart lights or heating. This repository is about something else: **building a real home alarm**, step by step, with [Alarmo](https://github.com/nielsfaber/alarmo), affordable sensors and a **clean dashboard that is easy to use at any age**.

It is for people who want to go further than a classic alarm, with **a made-to-measure alarm** that truly fits their needs. Still with no monitoring subscription, and easy for the whole family: you see at a glance whether the alarm is on and whether anything is open, you change mode with one button, and each mode says in a few words what it does.

Most screenshots show the English interface; the large desktop screenshots and the Night-mode screenshot are from the French interface. The custom cards switch to English automatically when your Home Assistant user language is English.

![Alarm dashboard on a computer](captures/alarme-ordinateur.jpg)

## Much more than a classic alarm

A shop-bought alarm detects and rings. With Home Assistant the alarm **also drives the rest of the house**, and the rest of the house can drive it.

| What it does | How | In this repository |
|---|---|---|
| 🪟 **Shutters close** when you leave or at night | Alarmo goes to Away or Night | In use, [automation 1](config/automations.yaml) |
| 🗣️ **The alarm talks**: delays, window left open, intrusion | Smart speaker | In use, [see below](#the-alarm-that-talks-announcements-on-a-speaker) |
| 🌙 **Gentle night**: no siren startling the children awake, the light in the **parents' bedroom, where they sleep**, blinks for 1 minute (here along with the office light); the children's rooms stay dark | Night mode + one switch | In use at the author's, [version to copy](config/materiel-avance/au-dela-de-l-alarme.yaml) |
| 🌅 **Night mode ends by itself** in the morning | 7:00, a shutter opening, or someone getting up | In use, [automation 6](config/automations.yaml) |
| 🔒 **The lock locks** when the alarm goes to Away | Smart lock | [Example to adapt](config/materiel-avance/serrure-portail-garage.yaml) |
| 🔑 **Locking the door arms the alarm** (when nobody is left), **unlocking disarms it** (identified person only) | Smart lock | [Example to adapt](config/materiel-avance/au-dela-de-l-alarme.yaml) |
| 🚗 **Gate and garage close** in Away | Relay or motor module | [Example to adapt](config/materiel-avance/serrure-portail-garage.yaml) |

"In use": running in the house this repository is modelled on. "Example to adapt": to wire to your own hardware; it has not been proven in a real house.

**And beyond**: turn every light on for a daytime intrusion, lower the heating when you leave, simulate presence with a few lamps on holiday. Anything Home Assistant controls can react to the alarm state. Details and precautions (the lock above all) in the [guide](docs/guide.en.md#more-than-an-alarm).

## What to buy

### The core of an alarm

| Hardware | Why | How many |
|---|---|---|
| **A Home Assistant box** | The brain of the alarm (Home Assistant Green, Raspberry Pi, mini PC…) | 1 |
| **A Zigbee stick or gateway** | Lets Home Assistant talk to the sensors, with no Wi-Fi and no cloud | 1 |
| **Contact sensors** | One per outside door, French window, sliding door and reachable window. This is the core: you know what is open before arming, and a break-in triggers at once | 1 per opening |
| **Motion (presence) sensors** | In the rooms people walk through (hall, corridor, living room): they catch someone who got in without opening a watched door | 2 or 3 |
| **Sirens** | An alarm that makes no noise scares no one. At least one indoor siren, ideally one outdoors | 1 to 3 |
| **Outdoor cameras** | See what happens, detect a *person* (not a cat), record. They follow the alarm mode | 2 to 4 |
| **Smart speaker** | The alarm talks: "You have 60 seconds to leave", "Disarm the alarm", "Alarm triggered", "Alarm disarmed". You know where the alarm stands without looking at a screen. Google Cast, AirPlay (HomePod), Sonos, Alexa, DLNA… | 1 or more |

**The bare minimum**: the box, the Zigbee stick, contact sensors and one siren. That is already a real alarm. Add the rest whenever you like.

Why **Zigbee**: sensors last 1 to 2 years on a coin cell, keep working when the Internet is down, are cheap, and mains-powered devices (shutter modules, plugs) strengthen the network. Prefer Zigbee sensors over battery Wi-Fi sensors, which drain fast and often depend on a cloud.

### Going further

| Hardware | What it adds |
|---|---|
| **Roller shutter modules** | Shutters close on their own when you leave or at night, and a Shutters dashboard controls them all |
| **Smoke and water leak sensors** | Phone alert, 24/7 |
| **Zigbee keypad with RFID badge reader** | Arm with one press at the entrance, disarm with a code or a badge, SOS button, LEDs and entry-delay beeps |
| **Smart lock** | Locks itself in Away, alerts if left unlocked or jammed |
| **Motorised gate and garage door** | Controlled from Home Assistant, closed automatically in Away, watched by the alarm |

The [guide](docs/guide.en.md#1-what-to-buy) explains what to choose.

## The steps

1. **Install the hardware**: Zigbee stick, then pair the sensors room by room ([guide, section 1](docs/guide.en.md#1-what-to-buy)).
2. **Set up the alarm with Alarmo**: Away, Home, Night modes, entry and exit delays, disarm code ([section 2](docs/guide.en.md#2-alarmo)).
3. **Install the dashboard**: custom cards and example dashboards ([sections 3 and 7](docs/guide.en.md#3-custom-cards)).
4. **Add the automations**: sirens, notifications, voice announcements on the speaker, shutters ([section 5](docs/guide.en.md#5-automations)).
5. **Connect the cameras** ([section 6](docs/guide.en.md#6-cameras)).
6. *If you like*: **badge keypad, lock, gate, garage door** ([section 8](docs/guide.en.md#8-advanced-hardware)).

## What the whole setup does

| Part | Role | Example hardware |
|---|---|---|
| **Alarmo** | The brain: Away, Home, Night modes, entry and exit delays, code to disarm | Marketplace integration |
| **Contact sensors** | Doors, windows, French windows, sliding doors | Zigbee |
| **Motion sensors** | Presence inside (Away and Home) | Zigbee |
| **Sirens** | Indoor during an alarm; outdoor radar siren armed only when a *person* is seen | Zigbee, solar siren |
| **Notifications** | Critical alert on the phone, refused arming with what is open; a tap opens the alerts dashboard | Home Assistant app |
| **Outdoor cameras** | Follow the alarm, detect people | Eufy + HomeBase through a bridge (see below); other cameras work too |
| *Optional* **Roller shutters** | Close on their own in Away and Night; opening one in the morning ends Night mode | Zigbee shutter modules |
| **Voice announcements** | The alarm says what it is doing: arming, entry delay, triggered, disarmed, what is open | Any smart speaker: Google Cast, AirPlay, Sonos, Alexa, DLNA… |
| *Optional* **Smoke and leaks** | Shown on the dashboard, critical phone alert 24/7, outside the alarm, and in the alert history | Zigbee |
| *Optional* **Keypad and badges** | Arm, disarm with a code or an RFID badge, SOS button | Zigbee keypad with RFID reader |
| *Optional* **Lock, gate, garage** | Locked and closed in Away, alert if opened while armed | Smart lock, Zigbee relay, garage-door module |

## Setting up Alarmo, in pictures

Modes and delays, sensor list, one sensor's settings and codes. The [guide](docs/guide.en.md#alarmo-in-pictures) walks through each screen.

<a href="captures/config/alarmo-modes.en.jpg"><img src="captures/config/alarmo-modes.en.jpg" alt="Modes and delays" width="400" valign="top"></a>
<a href="captures/config/alarmo-capteur.en.jpg"><img src="captures/config/alarmo-capteur.en.jpg" alt="Sensor settings" width="400" valign="top"></a>
<a href="captures/config/alarmo-capteurs.en.jpg"><img src="captures/config/alarmo-capteurs.en.jpg" alt="Sensor list" width="400" valign="top"></a>
<a href="captures/config/alarmo-codes.en.jpg"><img src="captures/config/alarmo-codes.en.jpg" alt="Codes and users" width="400" valign="top"></a>

## The alarm that talks: announcements on a speaker

"You have 60 seconds to leave", "Alarm not armed. Open: kitchen window", "Disarm the alarm". Google Cast, AirPlay (HomePod), Sonos, Alexa, DLNA: almost any smart speaker works. Setup takes 4 steps.

**1. Add a voice.** *Settings > Devices & services > Add integration > Google Translate text-to-speech*, your language. You get an entity such as `tts.google_translate_en_com`. (Piper works too, without Internet.)

<a href="captures/config/tts-integration.en.jpg"><img src="captures/config/tts-integration.en.jpg" alt="Text-to-speech integration" width="600"></a>

**2. Add the speaker.** Most are discovered automatically and show up as a `media_player`, here `media_player.barre_de_son`.

**3. Install the automation** "Alarme – annonces vocales" ([automation 5](config/automations.yaml), already in the package) and put your speaker in it. The action that talks:

```yaml
- action: tts.speak
  target: { entity_id: tts.google_translate_fr_fr }     # the voice (French in the example)
  data:
    media_player_entity_id: media_player.barre_de_son   # your speaker
    message: "{{ texte }}"                              # the sentence for the alarm state
```

The sentences in the package are in French: change the voice and rewrite them in your language.

<a href="captures/config/tts-action.en.jpg"><img src="captures/config/tts-action.en.jpg" alt="The Speak action in the announcements automation" width="800"></a>

With an Echo (Alexa), replace this action with `notify.send_message` to `notify.<your_echo>_speak`.

**4. Test** it in *Developer tools > Actions* before relying on it.

<a href="captures/config/ha-tester-voix.en.jpg"><img src="captures/config/ha-tester-voix.en.jpg" alt="Testing the voice" width="500"></a>

The sentence for each moment, the table by speaker type and volume settings are in the [guide](docs/guide.en.md#voice-announcements).

## The dashboards

### 1. Alarm dashboard

The everyday dashboard, in 3 blocks: **Alarm**, **Cameras**, **Sensors**. On a phone the blocks stack.

| Disarmed | Night, 2 things open | What each mode does |
|---|---|---|
| ![Disarmed](captures/etat-desarme-telephone.en.jpg) | ![Night mode](captures/etat-nuit-ouvertures-telephone.jpg) | ![Mode reminder](captures/rappel-des-modes-telephone.en.jpg) |

- **Status banner**: green when disarmed, red when armed, pulsing orange while arming. Below it, what is open and for how long.
- **4 buttons**: Away, Home, Night, Disarmed. Arming is one tap; a keypad appears to disarm.
- **What each mode does**: what is watched, delays, shutters, sirens, cameras. The current mode is outlined.
- **Force on the 2nd try (Home mode only)**: if a window blocks arming, asking for Home again within 2 minutes arms anyway and closes that window's shutter. In Away and Night everything must be closed.
- **Night mode ends by itself** in the morning: at 7:00, when a shutter opens, or when someone gets up between 6:00 and 7:00. Silently, so nobody is woken up.

### 2. Cameras

| Camera block (blurred) | Advanced settings expanded |
|---|---|
| ![Cameras](captures/cameras-telephone.en.jpg) | ![HomeBase settings](captures/alarme-parametres-homebase.en.jpg) |

- One thumbnail per camera with its battery; tap to open the live view.
- A banner shows the **real camera mode** (Away, Night, Schedule, Delivery, Disarmed), even when the Eufy schedule changes it.
- Cameras **follow the alarm**: Away or Home → Away, Night → a Night mode that records without sounding, Disarmed → Schedule.
- Manual settings are folded under "Advanced settings" so they are not changed by mistake.

### 3. Sensors

![Sensors by room](captures/capteurs-telephone.en.jpg)

- One section per room, never grouped rooms: each opening on the left, its shutter on the right. Green closed, orange window open, red door open, grey offline.
- Then motion, smoke and leaks, and a link to the Maintenance dashboard for batteries.

### 4. Event log

![48 h logbook](captures/journal-telephone.en.jpg)

The last 48 hours: arming, disarming, triggers, and every door or window opened and closed. Motion sensors are left out, otherwise they drown everything else. The `journal-fiable` card keeps the log from staying empty in the mobile app ([troubleshooting](docs/guide.en.md#10-troubleshooting)).

### 5. Alerts dashboard

| Desktop (fictional example) | Phone |
|---|---|
| ![Alerts dashboard](captures/alertes-ordinateur.jpg) | ![Alerts on a phone](captures/alertes-telephone.jpg) |

A separate dashboard, the one a tap on an alert notification opens. It answers two questions: "what happened?" and "when?".

- **Latest-alert banner**: red for an intrusion, orange for smoke, blue for a water leak, with the detail (which door, which detector), the date and "47 min ago". It stays coloured for 24 h, then goes back to green "All quiet". During an alarm in progress, or while a smoke or leak detector is still on, it pulses.
- **Latest alert of each type**: intrusion, smoke, water leak, each with its date and detail, or a green "No alert".
- **History**: every alert of the last 10 days, grouped by day (Today, Yesterday, then the date).

**How it works**: on each alert, the automation that sends the notification also writes a line `31/12/2026 17:40|Front door` into a text helper, one per type (`input_text.derniere_alerte_intrusion`, `_fumee` = smoke, `_fuite_d_eau` = water leak). So the latest alert of each type is kept **with no time limit**, even across restarts. The history reads the past values of those helpers from Home Assistant's recorder, which keeps them 10 days by default (`purge_keep_days`). Nothing else to install: no database, no integration. Test alerts whose text starts with "TEST" are hidden. Details in the [guide](docs/guide.en.md#alerts-dashboard).

The previous version, with no custom card (markdown + Mushroom, no history), is kept in `dashboards/alertes-v1.yaml`.

### 6. Control centre

![Control centre](captures/centre-de-controle.en.jpg)

The floor plan with **a live dot for every device**: doors and windows, shutters, motion, smoke, leaks, sirens, cameras, soundbar. Tap a dot for details. On top: alarm and camera status, date, and a button to the Alarm dashboard (which then shows a "Back" button). The plan is your own house (the screenshot shows a fictional one). Give a picture of your plan to Claude to redraw it as a vector plan, then place your sensors and cameras with the `tools/plan/placer-pastilles.html` page, which generates the code ([guide](docs/guide.en.md#control-centre-your-floor-plan-with-badges)).

### 7. Shutters dashboard

| On a computer (fictional house) | On a phone |
|---|---|
| ![Shutters dashboard](captures/volets-ordinateur.en.jpg) | ![Shutters on a phone](captures/volets-telephone.en.jpg) |

Going further, if you have motorised roller shutters: one dashboard to control them all, in the same style as the Alarm dashboard. Purple for night (closed), orange for day (open), in soft tints.

- **Banner**: how many shutters are open or closed ("All shutters are closed", "3 open, 2 closed"), sunrise and sunset times. It pulses while a shutter moves.
- **Open all / Close all**: two big buttons for the whole house, and "Stop all" while something moves.
- **One card per room**: each shutter with its state (Open, Closed, 50 % open, Not responding) and since when, and its ▲ ■ ▼ buttons. The useless arrow is greyed out (▲ on a shutter that is already open). Tap the name for the shutter's details.
- **The room badge is a button**: if everything is closed it opens the room, otherwise it closes it.

The `volets-etat` and `volets-piece` cards are in the same file as the others (`dist/alarm-home-assistant.js`), in French and English. Ready-to-paste example: `dashboards/volets.yaml` ([guide](docs/guide.en.md#shutters-dashboard)). Closing the shutters automatically in Away and Night is still done by automation 1.

## Cameras: Eufy, or anything else

**Eufy (this setup)**: Eufy SoloCam cameras paired with a HomeBase 3. Home Assistant talks to them through a **Eufy bridge**:
- the [eufy-sdk bridge](https://github.com/mega-yfue/ha-eufy-sdk-addon) add-on and the [ha-eufy-sdk](https://github.com/mega-yfue/ha-eufy-sdk) integration (Marketplace), used here;
- or the more common [eufy-security-ws](https://github.com/bropat/eufy-security-ws) + [eufy_security](https://github.com/fuatakgun/eufy_security) pair.

The bridge logs in with a **secondary Eufy account** invited by the main one. It provides pictures, person detection, battery and the HomeBase mode (Away, Schedule, custom modes).

**Other cameras**: Eufy is not required. Any camera Home Assistant supports will do: consumer Wi-Fi cameras (Reolink, Tapo, Ezviz…), ONVIF or RTSP cameras, [Frigate](https://frigate.video) for person detection, or Zigbee/Matter devices. Just replace:
- the `camera.*` entities of the thumbnails;
- the "person detected" sensor in the outdoor-siren automation;
- the 2 HomeBase automations: delete them or adapt them to your system.

## Repository layout

| Folder | Content |
|---|---|
| `dist/` | `alarm-home-assistant.js`: every card in one file, installable from the Marketplace (`hacs.json`) |
| `www/` | Card sources: `alarme-moderne.js` (status, modes, reminder, cameras; French and English), `carte-si-url.js` (show-if-URL + one-line row), `journal-fiable.js` (reliable logbook), `alertes-moderne.js` (alerts dashboard), `volets-moderne.js` (shutters dashboard) |
| `dashboards/` | Example dashboards: `alarme.yaml` (alarm), `alertes.yaml` (alerts, and the older `alertes-v1.yaml`), `centre-de-controle.yaml` (control centre), `volets.yaml` (shutters) |
| `captures/config/` | Screenshots of the Alarmo and Home Assistant settings (used in the guide) |
| `config/` | `packages/alarme.yaml` (all in one: helpers + automations), `automations.yaml` (10 automations), `scripts.yaml` (panic script), `helpers.yaml`, `secrets.example.yaml`, `materiel-avance/` (badge keypad, lock, gate, garage, gentle night and lock that arms) |
| `themes/` | `alarme.yaml`: the same colours everywhere |
| `tools/plan/` | Control centre tools: `placer-pastilles.html` (place sensors and cameras on your plan, generates the YAML), `dessiner-plan.py` (example vector plan) |
| `plans/` | `plan-exemple.svg`, a simple fictional plan |
| `docs/` | Step-by-step guide ([English](docs/guide.en.md), [français](docs/guide.fr.md)) |

Every entity in the examples belongs to a **fictional house** (`binary_sensor.fenetre_salon_contact` = living-room window, `cover.volet_chambre_1` = bedroom 1 shutter…). Replace them with yours. Entity names and labels are in French; the guide has a glossary.

## Quick start

1. Install **Alarmo**, **Mushroom** and **expander-card** from the **Marketplace** (the store built into Home Assistant since 2026.11, which replaces HACS).
2. Add this repository as a Marketplace custom repository (type Dashboard) and install "Alarm Home Assistant cards". Or copy `dist/alarm-home-assistant.js` to `/config/www/` and add it as a resource.
3. Copy `config/packages/alarme.yaml` to `/config/packages/` (helpers + automations) and replace the entities with yours.
4. Create an empty dashboard and paste `dashboards/alarme.yaml` into the raw configuration editor.
5. Draw your plan and place your sensors with `tools/plan/placer-pastilles.html`.

Details are in the [guide](docs/guide.en.md).

## Requirements

- Home Assistant 2025.x or newer ("sections" views); 2026.11 or newer to install from the Marketplace
- [Alarmo](https://github.com/nielsfaber/alarmo)
- [Mushroom](https://github.com/piitaya/lovelace-mushroom) v5
- [expander-card](https://github.com/MelleD/lovelace-expander-card) (camera part only)
- Optional: cameras (Eufy with a bridge, or others), a speaker for announcements

## License

MIT, see [LICENSE](LICENSE).
