# Build your alarm, step by step

[🇫🇷 Français](guide.fr.md) · 🇬🇧 English

This guide walks through a complete alarm setup on Home Assistant with Alarmo, in order. The goal is that the whole family can use it without a manual. The examples use a fictional house: hallway, living room (window + sliding door), kitchen, 2 bedrooms, office, bathroom, garage.

## Glossary (French names used in the files)

| French | English | French | English |
|---|---|---|---|
| Absent | Away | porte | door |
| Partiel | Home (partial) | porte-fenêtre | French window |
| Nuit | Night | baie vitrée | sliding glass door |
| Désarmé | Disarmed | fenêtre | window |
| volet | roller shutter | entrée | hallway / front door |
| salon | living room | cuisine | kitchen |
| chambre | bedroom | bureau | office |
| salle de bain | bathroom | présence / mouvement | motion |
| fumée / fuite | smoke / leak | sirène | siren |
| Programme | Schedule (Eufy) | Facteur | Delivery (mail carrier) |
| ouvert(e) / fermé(e) | open / closed | Hors ligne | Offline |

Card option names are French (`entite`, `exclure`…), but English aliases are accepted (`entity`, `exclude`, `open_link`, `show_cameras`, `cameras_display`, `cameras_real`, `title`, `door_pattern`, `lang`). Translate the labels in the YAML (`primary: Fenêtre` → `primary: Window`, etc.) as you like.

## 1. What to buy

### The base: Home Assistant and Zigbee

- **Home Assistant**: a dedicated box (Home Assistant Green or Yellow), a Raspberry Pi 4/5 or a mini PC. Use Ethernet and, if you can, a small UPS: an alarm must survive a power cut.
- **A Zigbee stick** (coordinator): for example Home Assistant Connect ZBT-1/ZBT-2 or a Sonoff Zigbee 3.0 stick. Put it on a 50 cm to 1 m **USB extension cable**, away from the box and the Wi-Fi router, or sensors will drop out.
- **The Zigbee software**: ZHA (built into Home Assistant, the simplest) or Zigbee2MQTT (more settings, used in this example). Both work with Alarmo.
- **The Zigbee mesh**: every mains-powered device (shutter module, plug, mains siren) relays the signal. If a sensor is far away (garage, garden shed), add a Zigbee plug halfway.

### The sensors

| Sensor | Where | Tips |
|---|---|---|
| **Contact sensor** (door/window) | Every outside door, French window, sliding door, reachable ground-floor window, garage door | Small, coin cell (CR2032), magnet on the moving part. Aqara, Sonoff, Tuya Zigbee… Check the maximum magnet gap on sliding doors |
| **Presence sensor** (motion) | Hall, corridor, living area: where an intruder has to walk | A classic PIR is enough for an alarm and reacts fast. Radar (mmWave) sensors also see a still person, handy for lighting but more prone to false alarms. Do not aim at a window or a radiator. With pets, pick a "pet immune" model and keep PIRs out of Night mode |
| **Indoor siren** | Corridor or hall, up high | Zigbee, mains-powered if possible (it also relays). Check the stated loudness (90 dB or more) |
| **Outdoor siren** | A wall visible from the street | Solar models with a flash deter. Beware: some have their own radar and sound on their own; in this example the siren is armed only when a camera sees a *person* |
| **Outdoor cameras** | Entrance, garage, garden, back of the house | Pick cameras that detect *people* (not just motion) and that Home Assistant supports. See [section 6](#6-cameras) |

For an average house, plan roughly: 1 Zigbee stick, 10 to 25 contact sensors, 2 or 3 presence sensors, 1 or 2 indoor sirens, 1 outdoor siren and 2 to 4 cameras.

### Going further

- **Zigbee roller-shutter modules**: shutters close in Away and Night, and opening one in the morning ends Night mode. The Shutters dashboard controls them all ([section 7](#shutters-dashboard)).
- **Zigbee smoke and leak sensors**: critical phone alert, even when the alarm is off.
- **A speaker or soundbar** supported by Home Assistant (DLNA, Cast…) for voice announcements.

### Example hardware

| Role | Example | Note |
|---|---|---|
| Openings | Zigbee door/window contacts (Aqara, Sonoff…) | `binary_sensor.*_contact` |
| Motion | 3 Zigbee presence sensors | `binary_sensor.presence_*_occupancy` |
| Shutters | Zigbee roller-shutter modules | `cover.volet_*` |
| Indoor sirens | Zigbee sirens | `siren.*` |
| Outdoor siren | Tuya solar siren with radar | `select.*_alarm_mode` (arm/disarm), no "sound" command |
| Cameras | Eufy SoloCam + HomeBase | `camera.*`, `select.homebase_arming_mode` |
| Announcements | Soundbar (DLNA or Cast) | `media_player.barre_de_son` |

Tip: with Zigbee2MQTT, turn on **availability** (Settings > Availability). A battery sensor that stops answering then becomes "unavailable" and the dashboard shows "Offline" instead of a false "Closed".

## 2. Alarmo

1. Install Alarmo from the Marketplace (formerly HACS), then add the integration.
2. **Area**: one area "House" is enough. The entity is `alarm_control_panel.<name>`; the examples use `alarm_control_panel.alarmo`.
3. **Modes** enabled: Away, Home, Night.
   - Exit delay: 60 s in all 3 modes.
   - Entry delay: 60 s.
   - Siren duration: 180 s.
4. **Sensors**:

| Sensor | Alarmo type | Modes | Entry delay |
|---|---|---|---|
| Front door, garage door | Door | Away, Home, Night | Yes |
| Windows, French windows, sliding doors | Window | Away, Home, Night | No (immediate) |
| Motion sensors | Motion | Away, Home | No, except the hallway one |

   - The **hallway motion sensor** sees the person leaving. Tick "Allow open while arming" (`allow_open`) and give it the exit and entry delays like the front door, otherwise arming is refused.
   - A **garden shed door** too far from the mesh can be disabled without deleting it (no modes).
   - The outdoor sirens' radars are **not** Alarmo sensors: they see animals.
5. **User**: create a user with a code, required **only to disarm**. Arming is one tap.

## 3. Custom cards

Since Home Assistant 2026.11, the former HACS is built into Home Assistant as the **Marketplace**. The repository is ready for it: all cards are bundled in one file, `dist/alarm-home-assistant.js`, described by `hacs.json`.

**With the Marketplace (recommended)**
1. Marketplace > ⋮ > Custom repositories: add this repository's address, type **Dashboard**.
2. Search for "Alarm Home Assistant cards", install, then reload the page. The resource is added for you, and repository updates come through the Marketplace.

**By hand**
1. Copy `dist/alarm-home-assistant.js` to `/config/www/`.
2. Settings > Dashboards > ⋮ > Resources > Add: `/local/alarm-home-assistant.js` (JavaScript module).
3. Reload the page (clear the browser cache if needed).

The readable source of each card is in `www/`. After a change, `python3 tools/build.py` rebuilds `dist/alarm-home-assistant.js`.

### Card reference

**`custom:alarme-etat`** (status banner)

| Option (alias) | Default | Purpose |
|---|---|---|
| `entite` (`entity`) | `alarm_control_panel.alarmo` | Alarmo panel |
| `exclure` (`exclude`) | `[]` | `*_contact` sensors to ignore (e.g. a faulty one) |
| `lien_ouvertures` (`open_link`) | none | Page opened by "Details ›" |
| `afficher_cameras` (`show_cameras`) | `true` | Camera tile in the banner (hidden if the entities do not exist) |
| `cameras_affiche` (`cameras_display`) | `input_select.homebase_mode_affiche` | Displayed camera mode |
| `cameras_reel` (`cameras_real`) | `select.homebase_arming_mode` | Real HomeBase mode |
| `motif_portes` (`door_pattern`) | `porte\|door\|baie_vitree\|sliding` | Sensors whose id matches are doors (red), the others windows (orange) |
| `langue` (`lang`) | user language | `fr` or `en` |

The card lists every open `binary_sensor.*_contact`. If your sensors use another suffix, rename them or adapt `_ouvertures()` in the file.

**`custom:alarme-cameras`** (camera-mode banner): same `cameras_affiche`, `cameras_reel`, `langue` options.

**`custom:alarme-modes`** (4 buttons): `entite`, `langue`. The keypad appears when Alarmo needs a code to disarm.

**`custom:alarme-rappel`** (mode reminder): `entite`, `titre`, `modes` (list). Each mode: `etat` (`armed_away`, `armed_home`, `armed_night`, `disarmed`), `nom` (name), `icone`, `couleur` (colour), `puces` (small tags on the right), `lignes` (lines: `icone` + `texte`, simple HTML allowed: `<b>`, and `<u>` which shows in the mode colour).


**`custom:carte-si-url`** (show if URL): `parametre`, `valeur`, `card`. Shows the card only when the address contains `?parametre=valeur`. Example: a "Back to control centre" chip, visible only when you came from there.

**`custom:rangee-cartes`** (card row): `cards`. Several cards on one line inside one frame.

**`custom:journal-fiable`** (reliable logbook): `card` (a `logbook` card). Wraps the Logbook so it does not stay empty in the mobile app (see Troubleshooting). Put `grid_options` on the wrapper, not on the logbook card.

**`custom:alertes-derniere`** (latest alert) and **`custom:alertes-historique`** (history) (`www/alertes-moderne.js`, alerts dashboard)

| Option (alias) | Default | Purpose |
|---|---|---|
| `types` | intrusion, smoke, water leak | List of `{ entite, nom, icone, couleur }` (aliases `entity, name, icon, color`), one per alert type (`input_text` helpers) |
| `alarme` (`alarm`) | `alarm_control_panel.alarmo` | (latest) Banner pulses during an alarm in progress |
| `en_cours` (`active`) | `[]` | (latest) Sensors whose "on" state means an alert is happening now (smoke, leak) |
| `recent_heures` (`recent_hours`) | `24` | (latest) How long the banner keeps the colour of the last alert |
| `jours` (`days`) | `10` | (history) Days read back from HA's history |
| `ignorer` (`ignore`) | `^TEST` | Alert texts to hide (regular expression) |
| `langue` (`lang`) | user language | `fr` or `en` |

**`custom:volets-etat`** (banner) and **`custom:volets-piece`** (room) (`www/volets-moderne.js`, shutters dashboard)

| Option (alias) | Card | Default | Purpose |
|---|---|---|---|
| `volets` (`shutters`) | banner | required | Every shutter of the house (`cover.*`), for the banner and Open all / Close all |
| `lever`, `coucher` (`sunrise`, `sunset`) | banner | `sensor.sun_next_rising`, `sensor.sun_next_setting` | Sun times (Sun integration, there by default) |
| `nom`, `icone` (`name`, `icon`) | room | "Room", `mdi:home` | Room name and icon |
| `volets` (`shutters`) | room | required | The room's shutters: list of entities, or of `{ entite, nom }` (aliases `entity, name`) for a short name ("Window", "Sliding door") |
| `langue` (`lang`) | both | user language | `fr` or `en` |

## 4. Helpers

**The fastest way: the package.** `config/packages/alarme.yaml` holds every helper and automation in one file. Copy it to `/config/packages/`, add to `configuration.yaml`:

```yaml
homeassistant:
  packages: !include_dir_named packages
```

replace the fictional house's entities with yours, then restart. You can then skip the rest of sections 4 and 5.

**Otherwise, one by one**: create them in Settings > Devices & services > Helpers, with the names from `config/helpers.yaml`:

- `input_select.homebase_mode_affiche`: options `away`, `schedule`, `custom1`, `custom2`, `disarmed`
- `input_text.alarme_mode_refuse`
- `timer.alarme_forcage_armement_possible`: 2 min
- `timer.sirenes_exterieures_armees_personne_vue`: 3 min
- `input_text.derniere_alerte_intrusion`, `input_text.derniere_alerte_fumee` (smoke), `input_text.derniere_alerte_fuite_d_eau` (water leak): max 255 characters (alerts dashboard)

## 5. Automations

In `config/automations.yaml`:

| # | Automation | What it does |
|---|---|---|
| 1 | Close shutters | Away or Night → every shutter closes |
| 2 | Indoor sirens | Alarm triggered → sirens on, then off |
| 3 | Force on 2nd try | Home refused → asking again within 2 min arms anyway and closes the affected shutters |
| 4 | Notifications | Trigger (critical alert, stored for the alerts dashboard) and refused arming, saying what is open |
| 5 | Voice announcements | "You have 60 seconds to leave", etc.; at Night: "do not open any door or window" (French texts, translate them) |
| 6 | End Night mode in the morning | Disarms at 7:00, when a shutter starts opening, or on motion between 6:00 and 7:00, silently |
| 7 | Outdoor siren | Armed only during an alarm, or for 3 min after a camera saw a person in Away |
| 8 | HomeBase follows the alarm | Away/Home → away, Night → custom2, Disarmed → schedule |
| 9 | Displayed camera mode | Keeps "Schedule" displayed when the HomeBase changes by itself |
| 10 | Smoke or water leak | Critical alert 24/7, even when disarmed; stored for the alerts dashboard |

Adapt in each block: entity_ids, `notify.mobile_app_mon_telephone`, `media_player.barre_de_son`, the `tts.*` voice.

The disarm code (#6) comes from `secrets.yaml`: copy `config/secrets.example.yaml` to `/config/secrets.yaml` with your code. `!secret` only works in YAML files; if you create the automation in the visual editor you will have to type the code there, and never publish that automation.

## 6. Cameras

1. Install a **Eufy bridge**: here the [eufy-sdk bridge](https://github.com/mega-yfue/ha-eufy-sdk-addon) add-on (add its add-on repository) and the [ha-eufy-sdk](https://github.com/mega-yfue/ha-eufy-sdk) integration (Marketplace custom repository), discovered automatically; or [eufy-security-ws](https://github.com/bropat/eufy-security-ws) + [eufy_security](https://github.com/fuatakgun/eufy_security). Entity names may differ with the bridge. Use a **secondary Eufy account** invited by the main one (with admin rights), dedicated to the bridge.
2. H.265 cameras (e.g. SoloCam S340): if the live view stays black in the browser, enable H.264 transcoding in the bridge options (uses CPU while watching).
3. In the Eufy app:
   - create a custom mode **Delivery** (garage + front door only): it becomes `custom1`;
   - create a custom mode **Night** (watch, record, notify, no siren): it becomes `custom2` (check the order on your system);
   - set the **Schedule** (e.g. Home by day, Night at night);
   - set the Away mode leave/arrive delays (e.g. 3 min and 1 min).
4. While on Schedule, the integration reports `home`, `away` or `custom2` instead of "schedule": that is why the dashboard reads `input_select.homebase_mode_affiche` (automation 9) rather than the select itself.

No Eufy cameras? Any camera Home Assistant supports will do (Reolink, Tapo, ONVIF/RTSP, Frigate, Zigbee/Matter…). Keep the thumbnails with your `camera.*` entities, use your system's "person" sensor in automation 7, delete or adapt automations 8 and 9, and set `afficher_cameras: false` if you have no camera mode to show.

## 7. Dashboards

1. Settings > Dashboards > Add dashboard > "New dashboard from scratch". Name it e.g. "Alarme", URL `alarme-maison`.
2. Open it, ⋮ > Edit, then ⋮ > Raw configuration editor, paste `dashboards/alarme.yaml`, save.
3. Same for `alertes.yaml` (URL `alertes-maison`), `centre-de-controle.yaml` (URL `centre-de-controle`) and, if you have roller shutters, `volets.yaml` (URL `volets-maison`).
4. Optional: theme `themes/alarme.yaml` so built-in alarm controls use the same colours.
5. To make it the start page: in Settings > Dashboards, open the dashboard settings and pick the option that makes it the default (depending on your HA version this applies to the device, the account, or everyone). Each user's profile can also choose their start dashboard.

### Alerts dashboard

This is the dashboard a tap on an alert notification opens (`url` / `clickAction`: `/alertes-maison/alertes` in automations 4 and 10). It has two cards:

1. `custom:alertes-derniere`: a big banner (latest alert, or green "All quiet") and one tile per alert type.
2. `custom:alertes-historique`: the list of alerts of the last days, grouped by day.

**Where the data comes from**

```
Alarm triggered ──► automation 4 ──► notification + input_text.derniere_alerte_intrusion
Smoke / leak    ──► automation 10 ─► notification + input_text.derniere_alerte_fumee / _fuite_d_eau
                                                        │
                   value "31/12/2026 17:40|Front door"
                                                        │
             ┌──────────────────────────────────────────┴─────────────────────┐
   current value (kept with no limit)                past values (HA recorder, 10 days)
             │                                                                │
   banner + tiles (alertes-derniere)                   history (alertes-historique)
```

- **Format**: `DD/MM/YYYY HH:MM|text`. The text is what caused it: the open sensors for an intrusion (Alarmo's `open_sensors` attribute), the detector name for smoke and leaks.
- **Latest alert**: the helper's current value, kept across restarts with no time limit.
- **History**: the card asks Home Assistant (`history/history_during_period`) for the values the 3 helpers took over the last `jours` days. The recorder keeps 10 days by default; for more, raise `purge_keep_days` in the `recorder:` configuration and the card's `jours` option. The card reloads on each new alert and when the app comes back to the foreground (same precaution as for the logbook).
- **Clearing an alert** (a test, say): Settings > Helpers > the helper > empty value. It leaves the banner; in the history it stays until purged, unless its text starts with "TEST" (`ignorer` option).
- **Adding an alert type** (gas, freezer…): one more `input_text` helper, one `input_text.set_value` line in the automation that alerts, and one line in `types` of both cards.

### Control centre: your floor plan with badges

It is a `picture-elements` card: an image of the plan, and one badge per device placed in percentages (door or window, shutter, motion, smoke, leak, siren, camera, speaker). Each badge changes colour with the state: green at rest, red or orange when open, filled when there is an alert.

It takes 3 steps, starting from the plan of **your** house.

**1. Provide the plan.** A photo or scan of the paper plan, an architect's drawing, a screenshot from a floor-plan app: any readable 2D image.

**2. Turn it into a clean vector plan.** Two ways:
- **With Claude** (the simplest): give it the image with the request below. It redraws the plan as an SVG, in the style of `tools/plan/dessiner-plan.py` (walls, partitions, doors with their swing, windows, name and icon of each room).
- **By hand**: copy `tools/plan/dessiner-plan.py` and change the lists of rooms, walls, doors and windows, or draw the plan in Inkscape. A plain PNG or JPG image also works, it is just less sharp.

> Here is the 2D floor plan of my house (photo attached). Redraw it as a clean vector SVG, 1400 × 760, in the style of the `tools/plan/dessiner-plan.py` script from the alarm-home-assistant repository: thick outer walls, thin continuous partitions, every door with its opening and swing arc, windows in the walls, name and MDI icon for each room, terrace and outside areas dashed. Keep the rooms in the right place and proportions. Do not add badges. Give me the SVG file.

**3. Place the badges.** Open `tools/plan/placer-pastilles.html` in a browser (double-click, nothing to install, nothing is sent over the Internet):
1. "Load my plan": pick your SVG (or "Example plan" to try it).
2. Pick a badge type, click on the plan to drop it, drag it to adjust.
3. For each badge, type its entity (`binary_sensor.fenetre_salon_contact`, `camera.garden`…).
4. "Generate YAML", then "Copy".
5. Copy the plan to `/config/www/` (for example `/config/www/plan.svg`, path `/local/plan.svg`), create a `picture-elements` card on the Control centre dashboard and paste the code into its YAML editor.

"Save project" keeps the plan and badges in a `pastilles.json` file so you can come back later.

**Screen sizes**: positions are percentages of the image, so the plan and its badges stay right on a phone, a tablet and a computer. For a very wide screen, make a wider second version of the plan and show it with a screen condition (`conditional` + `screen`).

Do not publish your real floor plan with the camera positions: the screenshots in this repository show a fictional house.

### Shutters dashboard

`dashboards/volets.yaml`: a full-width `custom:volets-etat` banner, then one `custom:volets-piece` card per room, in 3 columns on a computer (one on a phone).

1. In the banner, list **every** shutter under `volets:` (alias `shutters:`): that is what Open all and Close all control, and what the banner counts.
2. Make one card per room with its shutters. Give them a short name (`nom: Window`): the room name is already the title. Two small rooms can share a column (two cards in the same section).
3. Sun times come from the built-in **Sun** integration. Without it, the banner shows "–".

What each shutter shows: Open, Closed, 50 % open (when the module reports its position), Opening… / Closing… while moving, Not responding when offline (buttons disabled). The useless arrow is greyed out.

There is no confirmation on Open all / Close all: a shutter reopens as fast as it closes. The dashboard does not replace the automations: closing in Away and Night (automation 1) and ending Night mode when a shutter opens (automation 6) keep working.

## 8. Lessons learned

- **Few things, easy to read**: no warning banners, no sirens or automations on the everyday dashboard; keep those for an admin dashboard. One room per heading, never grouped rooms.
- **The logbook** drowns under motion sensors: keep only the alarm and the openings.
- **A leak sensor** that never reported stays "unknown": show OK, and red only when "on".
- **Zigbee shutters**: a shutter stopped halfway down reports "open". To detect someone getting up, listen for "opening".
- **Announcements over Google Cast**: some soundbars cut the last word and stop the music; DLNA works better.
- **Solar radar sirens**: once armed they sound on their own radar. Arm them only when needed (automation 7). They beep at every mode change: avoid them at Night.
- **Forcing**: Home mode only. In Away and Night everything must be closed.

## 9. Troubleshooting

### The 48 h logbook is empty in the mobile app

**Symptom**: in the Home Assistant phone app, the Logbook card of the Alarm dashboard often shows up empty. You have to pull down to refresh before the events appear.

**Probable cause**: HA's Logbook card is *virtualised*: only the rows on screen are drawn. At the bottom of the dashboard it is off screen when the page loads. In the mobile app, after going to the background or scrolling, the list sometimes never redraws: the data is loaded but no row is shown. Less often, after a long sleep, the logbook subscription comes back without data.

**Fix**: the `custom:journal-fiable` card (`www/journal-fiable.js`, add it to the resources) wraps the Logbook card. When it scrolls into view, when the app returns to the foreground, or when the connection comes back, it checks:
- no data: it rebuilds the card (at most once every 20 s);
- data but no row drawn: it rebuilds the list.

```yaml
- type: custom:journal-fiable
  grid_options: { columns: full, rows: 8 }
  card:
    type: logbook
    hours_to_show: 48
    target:
      entity_id: [alarm_control_panel.alarmo, binary_sensor.porte_entree_contact]
```

This card relies on internal parts of the HA frontend. If a future release changes them, it simply behaves like a plain Logbook card.

## 10. Before publishing your own changes

Check that none of these remain in your files or screenshots: first names in room names, address or domain name (DuckDNS…), IP addresses, alarm codes, camera serial numbers, Eufy credentials, access tokens, camera pictures, licence plates, the real floor plan of the house.
