# Home alarm for Home Assistant: a complete security setup

[🇫🇷 Français](README.md) · 🇬🇧 English

A **complete alarm configuration** for Home Assistant, built on [Alarmo](https://github.com/nielsfaber/alarmo), with dashboards that are **easy to use at any age**.

The idea: a home alarm that everyone in the family can use without explanations. You see at a glance whether the alarm is on and whether anything is open, you change mode with one big button, and each mode says in a few words what it does. Everything else happens on its own.

The screenshots show the French interface. The custom cards switch to English automatically when your Home Assistant user language is English.

![Alarm dashboard on a computer](captures/alarme-ordinateur.jpg)

## A security system, not just an alarm

| Part | Role | Example hardware |
|---|---|---|
| **Alarmo** | The brain: Away, Home, Night modes, entry and exit delays, code to disarm | HACS integration |
| **Contact sensors** | Doors, windows, French windows, sliding doors | Zigbee (Aqara, Sonoff…) |
| **Motion sensors** | Presence inside (Away and Home) | Zigbee |
| **Roller shutters** | Close on their own in Away and Night; opening one in the morning ends Night mode | Zigbee shutter modules |
| **Outdoor cameras** | Follow the alarm, detect people | Eufy + HomeBase through a Eufy bridge (see below); other cameras work too |
| **Sirens** | Indoor during an alarm; outdoor radar siren armed only when a *person* is seen | Zigbee, Tuya solar |
| **Voice announcements** | "You have 60 seconds to leave", "Alarm disarmed", what is open | Soundbar or smart speaker (DLNA, Cast…) |
| **Notifications** | Critical alert on the phone, refused arming with what is open | Home Assistant app |
| **Smoke and leaks** | Shown on the dashboard, outside the alarm | Zigbee |

## The dashboards

### 1. Alarm dashboard

The everyday dashboard, in 3 blocks: **Alarm**, **Cameras**, **Sensors**. On a phone the blocks stack.

| Disarmed | Night, 2 things open | What each mode does |
|---|---|---|
| ![Disarmed](captures/etat-desarme-telephone.jpg) | ![Night mode](captures/etat-nuit-ouvertures-telephone.jpg) | ![Mode reminder](captures/rappel-des-modes-telephone.jpg) |

- **Status banner**: green when disarmed, red when armed, pulsing orange while arming. Below it, what is open and for how long.
- **4 big buttons**: Away, Home, Night, Disarmed. Arming is one tap; a keypad appears to disarm.
- **What each mode does**: what is watched, delays, shutters, sirens, cameras. The current mode is outlined.
- **Force on the 2nd try (Home mode only)**: if a window blocks arming, asking for Home again within 2 minutes arms anyway and closes that window's shutter. In Away and Night everything must be closed.
- **Night mode ends by itself** in the morning: at 7:00, when a shutter opens, or when someone gets up between 6:00 and 7:00. Silently, so nobody is woken up.

### 2. Cameras

| Camera block (blurred) | Advanced settings expanded |
|---|---|
| ![Cameras](captures/cameras-telephone.jpg) | ![HomeBase settings](captures/alarme-parametres-homebase.jpg) |

- One thumbnail per camera with its battery; tap to open the live view.
- A banner shows the **real camera mode** (Away, Night, Schedule, Delivery, Disarmed), even when the Eufy schedule changes it.
- Cameras **follow the alarm**: Away or Home → Away, Night → a Night mode that records without sounding, Disarmed → Schedule.
- Manual settings are folded under "Advanced settings" so they are not changed by mistake.

### 3. Sensors and shutters

| One section per room | Shutters dashboard |
|---|---|
| ![Sensors by room](captures/capteurs-telephone.jpg) | ![Shutters](captures/volets-ordinateur.jpg) |

- One section per room, never grouped rooms: each opening on the left, its shutter on the right. Green closed, orange window open, red door open, grey offline.
- Then motion, smoke and leaks, and a link to the Maintenance dashboard for batteries.
- The **Shutters** dashboard has two very big "Open all" and "Close all" buttons, then each shutter by room.

### 4. Event log

![48 h logbook](captures/journal-ordinateur.jpg)

The last 48 hours: arming, disarming, triggers, and every door or window opened and closed. Motion sensors are left out, otherwise they drown everything else. The `journal-fiable` card keeps the log from staying empty in the mobile app ([troubleshooting](docs/guide.en.md#9-troubleshooting)).

### 5. Control centre

![Control centre](captures/centre-de-controle.jpg)

The floor plan with **a live dot for every device**: doors and windows, shutters, motion, smoke, leaks, sirens, cameras, soundbar. Tap a dot for details. On top: alarm and camera status, date, weather, and a button to the Alarm dashboard (which then shows a "Back" button). The plan is an SVG drawn for the house; a fictional example is in `plans/`.

## Cameras: Eufy, or anything else

**Eufy (this setup)**: Eufy SoloCam cameras paired with a HomeBase 3. Home Assistant talks to them through a **Eufy bridge**:
- the [eufy-sdk bridge](https://github.com/mega-yfue/ha-eufy-sdk-addon) add-on and the [ha-eufy-sdk](https://github.com/mega-yfue/ha-eufy-sdk) HACS integration, used here;
- or the more common [eufy-security-ws](https://github.com/bropat/eufy-security-ws) + [eufy_security](https://github.com/fuatakgun/eufy_security) pair.

The bridge logs in with a **secondary Eufy account** invited by the main one. It provides pictures, person detection, battery and the HomeBase mode (Away, Schedule, custom modes).

**Other cameras**: Eufy is not required. Any camera Home Assistant supports will do: consumer Wi-Fi cameras (Reolink, Tapo, Ezviz…), ONVIF or RTSP cameras, [Frigate](https://frigate.video) for person detection, or Zigbee/Matter devices. Just replace:
- the `camera.*` entities of the thumbnails;
- the "person detected" sensor in the outdoor-siren automation;
- the 2 HomeBase automations: delete them or adapt them to your system.

## Repository layout

| Folder | Content |
|---|---|
| `www/` | Custom cards: `alarme-moderne.js` (status, modes, reminder, cameras; French and English), `gros-bouton.js` (big button), `carte-si-url.js` (show-if-URL + one-line row), `journal-fiable.js` (reliable logbook) |
| `dashboards/` | Example dashboards: `alarme.yaml` (alarm), `volets.yaml` (shutters), `centre-de-controle.yaml` (control centre) |
| `config/` | `automations.yaml` (9 automations), `helpers.yaml`, `secrets.example.yaml` |
| `themes/` | `alarme.yaml`: the same colours everywhere |
| `plans/` | `plan-exemple.svg`, a fictional floor plan |
| `docs/` | Step-by-step install guide ([English](docs/guide.en.md), [français](docs/guide.fr.md)) |

Every entity in the examples belongs to a **fictional house** (`binary_sensor.fenetre_salon_contact` = living-room window, `cover.volet_chambre_1` = bedroom 1 shutter…). Replace them with yours. Entity names and labels are in French; the guide has a glossary.

## Quick start

1. Install **Alarmo**, **Mushroom** and **expander-card** from HACS.
2. Copy the `www/` files to `/config/www/` and add them as dashboard resources (type module).
3. Create the helpers from `config/helpers.yaml`, then the automations from `config/automations.yaml`.
4. Create an empty dashboard and paste `dashboards/alarme.yaml` into the raw configuration editor.

Details are in the [guide](docs/guide.en.md).

## Requirements

- Home Assistant 2025.x or newer ("sections" views)
- [Alarmo](https://github.com/nielsfaber/alarmo)
- [Mushroom](https://github.com/piitaya/lovelace-mushroom) v5
- [expander-card](https://github.com/MelleD/lovelace-expander-card) (camera part only)
- Optional: cameras (Eufy with a bridge, or others), a speaker for announcements

## License

MIT, see [LICENSE](LICENSE).
