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

### Where to buy, cheaply

A home-built Zigbee alarm is inexpensive, and the hardware is good quality for its price, provided you choose carefully.

- **AliExpress is a goldmine**: every type of equipment is there (contact and presence sensors, sirens, badge keypads, shutter modules, plugs) at very low prices. As a guide, a Zigbee contact sensor costs around [7 to 11 US dollars](https://smarthomescene.com/reviews/aliexpress-zigbee-door-sensors-tested/) there (2026 figures, varying by country and promotions).
- **Amazon** sells this kind of product too, often a bit more expensive, with faster delivery and easier returns.

Before ordering:

- Look up the exact model in the [Zigbee2MQTT supported devices list](https://www.zigbee2mqtt.io/supported-devices/) (or check ZHA support). Two identical-looking products can have different electronics.
- Make sure you pick the **Zigbee** version, not Wi-Fi or 433 MHz.
- Start with one or two units, then order the rest once they work well at home.
- Orders from outside the European Union carry [customs fees](https://www.douane.gouv.fr/petits-colis-ce-qui-change-pour-vos-achats-en-ligne) since 2026 (3 €, then 2 € more per item category): check the total at checkout.
- For **smoke detectors**, only buy certified models (CE, EN 14604).

### The sensors

| Sensor | Where | Tips |
|---|---|---|
| **Contact sensor** (door/window) | Every outside door, French window, sliding door, reachable ground-floor window, garage door | Small, coin cell (CR2032), magnet on the moving part. Aqara, Sonoff, Tuya Zigbee… Check the maximum magnet gap on sliding doors |
| **Presence sensor** (motion) | Hall, corridor, living area: where an intruder has to walk | A classic PIR is enough for an alarm and reacts fast. Radar (mmWave) sensors also see a still person, handy for lighting but more prone to false alarms. Do not aim at a window or a radiator. With pets, pick a "pet immune" model and keep PIRs out of Night mode |
| **Indoor siren** | Corridor or hall, up high | Zigbee, mains-powered if possible (it also relays). Check the stated loudness (90 dB or more) |
| **Outdoor siren** | A wall visible from the street | Solar models with a flash deter. Beware: some have their own radar and sound on their own; in this example the siren is armed only when a camera sees a *person* |
| **Outdoor cameras** | Entrance, garage, garden, back of the house | Pick cameras that detect *people* (not just motion) and that Home Assistant supports. See [section 6](#6-cameras) |
| **Smart speaker** | Living area, near the front door | It says out loud what the alarm is doing: "You have 60 seconds to leave", "Disarm the alarm", "Alarm disarmed". Google Cast, AirPlay, Sonos, Alexa, DLNA… nearly all of them work. See [Voice announcements](#voice-announcements) |

**The bare minimum** for a real alarm: the Home Assistant box, the Zigbee stick, **contact sensors** on the reachable doors and windows, and **one siren**. Everything else (presence sensors, cameras, speaker, keypad, lock, gate, garage) comes on top, whenever you like.

For an average house, plan roughly: 1 Zigbee stick, 10 to 25 contact sensors, 2 or 3 presence sensors, 1 or 2 indoor sirens, 1 outdoor siren, 2 to 4 cameras and 1 speaker.

### Going further

- **Zigbee roller-shutter modules**: shutters close in Away and Night, and opening one in the morning ends Night mode. The Shutters dashboard controls them all ([section 7](#shutters-dashboard)).
- **Zigbee smoke and leak sensors**: critical phone alert, even when the alarm is off.
- **A Zigbee keypad with an RFID badge reader** by the front door: arm with one press, disarm with a code or a badge, SOS button.
- **A smart lock**: locks itself in Away, alerts if left unlocked.
- **A motorised gate and garage door**: controlled from Home Assistant, closed automatically in Away, watched by the alarm.

All of this is detailed in [section 8](#8-advanced-hardware).

### Example hardware

| Role | Example | Note |
|---|---|---|
| Openings | Zigbee door/window contacts (Aqara, Sonoff…) | `binary_sensor.*_contact` |
| Motion | 3 Zigbee presence sensors | `binary_sensor.presence_*_occupancy` |
| Shutters | Zigbee roller-shutter modules | `cover.volet_*` |
| Indoor sirens | Zigbee sirens | `siren.*` |
| Outdoor siren | Tuya solar siren with radar | `select.*_alarm_mode` (arm/disarm), no "sound" command |
| Cameras | Eufy SoloCam + HomeBase | `camera.*`, `select.homebase_arming_mode` |
| Announcements | Soundbar (DLNA or Cast), any smart speaker works | `media_player.barre_de_son` |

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

   - The **hallway motion sensor** sees the person leaving. Tick "Allow open initially" (`allow_open`) and give it the exit and entry delays like the front door, otherwise arming is refused.
   - A **garden shed door** too far from the mesh can be disabled without deleting it (no modes).
   - The outdoor sirens' radars are **not** Alarmo sensors: they see animals.
5. **User**: create a user with a code, required **only to disarm**. Arming is one tap. You can create one user per person (each with their own code, and the logbook says who disarmed); an RFID badge is also a user "code" ([section 8](#8-advanced-hardware)).

### Alarmo in pictures

The screenshots come from a demo Home Assistant running the fictional house. Alarmo opens from the sidebar.

**1. Modes and delays** (*General* tab > *Modes*, then expand each mode): enable Away, Home and Night, with a 1 min exit delay, 1 min entry delay and 3 min trigger time.

<img src="../captures/config/alarmo-modes.en.jpg" alt="Modes and delays" width="600">

**2. The sensor list** (*Sensors* tab): add your sensors and check each one's modes. Motion sensors are left out of Night.

<img src="../captures/config/alarmo-capteurs.en.jpg" alt="Sensor list" width="600">

**3. One sensor in detail**: click a row, then *Advanced settings*. Here the front door, type "Door", with exit and entry delays.

<img src="../captures/config/alarmo-capteur.en.jpg" alt="Front door settings" width="600">

**4. The code** (*Codes* tab): a code required only to disarm, *Pincode* format, then one user per person.

<img src="../captures/config/alarmo-codes.en.jpg" alt="Codes and users" width="600">

An RFID badge is a user like any other, allowed to disarm only:

<img src="../captures/config/alarmo-badge.en.jpg" alt=""Badge bleu" (blue badge) user" width="600">

> **The area name gives the entity id.** The examples use `alarm_control_panel.alarmo` (the area keeps its original name "Alarmo"). If you rename the area "House", the entity becomes `alarm_control_panel.house`: replace it everywhere in the automations and dashboards, otherwise Home Assistant shows "Unknown entity".

### Alarmo states

Every automation in the repository reacts to these states of `alarm_control_panel.alarmo`:

| State | When | What happens in the example |
|---|---|---|
| `disarmed` | Disarmed | "Alarm disarmed" announcement, outdoor siren disarmed |
| `arming` | Exit delay (60 s) | "You have 60 seconds to leave" announcement; at Night "Do not open any door or window" |
| `armed_away`, `armed_home`, `armed_night` | Armed in Away, Home or Night | Shutters closed (Away, Night), cameras in the right mode, "Alarm armed" announcement |
| `pending` | Entry delay (60 s): the front door just opened | "Disarm the alarm within 60 seconds" announcement |
| `triggered` | Alarm triggered, for the siren duration (180 s) | Sirens, critical notification, announcement of what was opened |

If arming is refused (something is open), Alarmo stays `disarmed` and fires the `alarmo_failed_to_arm` event: the force-on-2nd-try automation (3) listens to it. During `triggered`, the `open_sensors` attribute says which sensor tripped.

### Alarmo settings worth knowing

In Alarmo, **Sensors** tab, each sensor has these options:

| Option | What it does | In the example |
|---|---|---|
| Use exit delay | The sensor may be open during the exit delay | Front door, garage door, hallway motion sensor |
| Use entry delay | Opened while armed: entry delay instead of an immediate trigger | Same sensors |
| Allow open initially (`allow_open`) | Arming is not refused if the sensor is already open or active | Hallway motion sensor only |
| Always on | Triggers even when disarmed. Alarmo uses it with the "Tamper" and "Environmental" types | For a tamper sensor (`*_tamper`), not for a door |
| Arm after closing | Arms as soon as the door closes during the exit delay | Not used |
| Trigger when unavailable | A sensor that drops off the network triggers the alarm | Not used: a Zigbee sensor dropping out would sound for nothing. Prefer a notification when a sensor stays unavailable for 30 min |

**General** tab: the **trigger time** (180 s) is how long the `triggered` state lasts, hence the indoor sirens. Then Alarmo goes back to armed (or disarms if you tick "Disarm after triggering"). A sensor left open does not retrigger in a loop.

**Actions** and **Notifications** tabs: Alarmo can also switch sirens on and send notifications by itself. This repository uses Home Assistant automations instead, easier to read, test and copy; do not use both for the same thing, or everything happens twice.

## 3. Custom cards

Since Home Assistant 2026.11, the former HACS is built into Home Assistant as the **Marketplace**. The repository is ready for it: all cards are bundled in one file, `dist/alarm-home-assistant.js`, described by `hacs.json`.

**With the Marketplace (recommended)**
1. Marketplace > ⋮ > Custom repositories: add this repository's address, type **Dashboard**.
2. Search for "Alarm Home Assistant cards", install, then reload the page. The resource is added for you, and repository updates come through the Marketplace.

**By hand**
1. Copy `dist/alarm-home-assistant.js` to `/config/www/`.
2. Settings > Dashboards > ⋮ > Resources > Add: `/local/alarm-home-assistant.js` (JavaScript module).
3. Reload the page (clear the browser cache if needed).

The resource shows in *Settings > Dashboards > ⋮ > Resources*:

<img src="../captures/config/ha-ressources.en.jpg" alt="The JavaScript resource" width="600">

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

Once created, they look like this in *Settings > Devices & services > Helpers*:

<img src="../captures/config/ha-entrees.en.jpg" alt="The helpers" width="600">

## 5. Automations

In `config/automations.yaml`:

| # | Automation | What it does |
|---|---|---|
| 1 | Close shutters | Away or Night → every shutter closes |
| 2 | Indoor sirens | Alarm triggered → sirens on, then off |
| 3 | Force on 2nd try | Home refused → asking again within 2 min arms anyway and closes the affected shutters |
| 4 | Notifications | Trigger (critical alert, stored for the alerts dashboard) and refused arming, saying what is open |
| 5 | Voice announcements | Arming, armed, entry, triggered, disarmed, arming refused, on the speaker of your choice ([details](#voice-announcements); French texts, translate them) |
| 6 | End Night mode in the morning | Disarms at 7:00, when a shutter starts opening, or on motion between 6:00 and 7:00, silently |
| 7 | Outdoor siren | Armed only during an alarm, or for 3 min after a camera saw a person in Away |
| 8 | HomeBase follows the alarm | Away/Home → away, Night → custom2, Disarmed → schedule |
| 9 | Displayed camera mode | Keeps "Schedule" displayed when the HomeBase changes by itself |
| 10 | Smoke or water leak | Critical alert 24/7, even when disarmed; stored for the alerts dashboard |

Adapt in each block: entity_ids, `notify.mobile_app_mon_telephone`, `media_player.barre_de_son`, the `tts.*` voice.

### Installing the automations

**Recommended: the package** (section 4). Nothing to paste one by one, and `!secret` works.

**Otherwise, one by one**: *Settings > Automations & scenes > Create automation > Create new automation > ⋮ > Edit in YAML*, paste one block **without its leading dash**, then save.

> **Beware of `!secret`.** Do not paste the `code: !secret alarmo_code` line into `automations.yaml` or into the editor: Home Assistant's editor cannot read it, and **every** automation in that file then shows "error 500" when opened. Use the package, or replace the line with your code (and never publish that file).

Once installed, you should see all 10 automations enabled:

<img src="../captures/config/ha-automatisations.en.jpg" alt="The 10 automations" width="800">

### Each automation in detail

| # | Trigger | Condition | Actions | Adapt |
|---|---|---|---|---|
| 1 Shutters | Alarm `armed_away` or `armed_night` | none | `cover.close_cover` | Shutter list |
| 2 Sirens | Alarm enters or leaves `triggered` | none | `siren.turn_on` or `siren.turn_off` | Siren list |
| 3 Forcing | `alarmo_failed_to_arm` event (open sensor) | 2nd try in Home within 2 min | `alarmo.arm` with `force: true`, closes the shutters of ignored openings | Sensor → shutter table |
| 4 Notifications | `triggered`, or arming refused | none | Stores the alert, critical notification | `notify.mobile_app_*` |
| 5 Announcements | Each state change and the refusal | none | Volume then `tts.speak` | Speaker, voice, sentences, durations |
| 6 Morning | 7:00, a shutter opening, motion | Night mode; motion only 6:00–7:00 | Mutes announcements, `alarmo.disarm`, unmutes | Times, shutters, sensors, code |
| 7 Outdoor siren | Person seen, alarm change, startup, every 5 min | Person counts in Away only | `select.select_option` arm / disarm | "Person" sensor, siren |
| 8 and 9 Cameras | Alarm or camera mode change | none | HomeBase mode, displayed mode | Eufy only |
| 10 Smoke and leaks | Sensor turns `on` | none, even when disarmed | Stores, critical notification | Sensors, phones |

The sirens (automation 2) in the editor:

<img src="../captures/config/ha-sirenes.en.jpg" alt="Siren automation" width="600">

### Sirens: how they go off

```
sensor opened ──► Alarmo: triggered ──► automation 2: siren.turn_on (indoor sirens)
  (front door: pending 60 s first)     automation 7: outdoor siren armed (except at Night)
                                       automation 4: critical notification
                                       automation 5: speaker announcement
end of the 180 s or code typed ──► Alarmo leaves triggered ──► automation 2: siren.turn_off
```

- **Indoor sirens** (automation 2): they sound as long as Alarmo is `triggered`. Alarmo sets the duration (180 s); as soon as you disarm, they stop. Put all your indoor `siren.*` there.
- **Siren settings**: with Zigbee2MQTT, each siren often has volume, melody and maximum duration entities (`select.*_volume`, `select.*_melody`, `number.*_max_duration`). Set the siren's maximum duration to at least Alarmo's (180 s), or it stops early. Then hide those entities to keep only the siren.
- **Outdoor radar siren** (automation 7): it has no "sound" command, only armed or disarmed. It is armed during an alarm (except at Night, as it beeps at every change), or for 3 min after a camera saw a *person* in Away. The rest of the time it is disarmed: a cat sets nothing off. If your outdoor siren is a regular `siren.*`, just add it to automation 2.
- **Know when a siren sounds**: automation 4 already notifies on trigger. If your sirens can sound by themselves (radar, button), add an automation "a `siren.*` turns `on` → notification".
- **Test without alarming the neighbours**: lower the siren volume (or unplug it), arm in Home, open a window, check siren, notification and announcement, then disarm. Warn the neighbours before a real test.

### Voice announcements

This is what makes the alarm pleasant every day: it **says** what it is doing, on any smart speaker in the house. Nobody needs to look at a screen to know whether the alarm is on.

| Moment | Example announcement (automation 5, in French in the file) |
|---|---|
| Arming (exit delay) | "Arming the alarm in 60 seconds. You have 60 seconds to leave."; at Night: "… Do not open any door or window." |
| Armed | "Alarm armed." |
| Arming refused | "Alarm not armed. Open: kitchen window." |
| Entry (entry delay) | "Hello. Disarm the alarm within 60 seconds." |
| Triggered | "Alarm triggered. Intrusion detected: garage door." |
| Disarmed | "Alarm disarmed." |

**What you need**:
1. **A voice** (TTS): Google Translate (`tts.google_translate_en_com`, free, needs Internet), Piper (local, works offline), or the Home Assistant Cloud voice.
2. **A speaker** that Home Assistant sees as a `media_player`, then replace `media_player.barre_de_son` in automation 5. Test first in Developer tools > Actions with `tts.speak`.
3. Optional: a fixed volume for announcements (the first action of automation 5 sets it to 50%). To restore the previous volume, store `volume_level` in a variable before the announcement, wait for playback to end, then set it back.

**Depending on your speaker**:

| Speaker | How it reaches Home Assistant | What changes |
|---|---|---|
| **Google Nest / Chromecast, "Chromecast built-in" speakers and soundbars** | Google Cast integration, discovered automatically | The simplest. Some soundbars cut the last word and stop the music playing |
| **Sonos** | Sonos integration, discovered automatically | Very reliable; resumes the music after the announcement |
| **Apple HomePod / HomePod mini, AirPlay speakers** | Apple TV integration (it also finds HomePods) or Music Assistant (AirPlay players) | Works, but an announcement may start 1–2 s late or fail after a long sleep: test it |
| **Amazon Echo (Alexa)** | Alexa Devices integration (built into Home Assistant) or Alexa Media Player (Marketplace) | Does not use `tts.speak`: send the text with `notify.send_message` to the `notify.<echo>_speak` entity (or `_announce`, with a chime). The voice is Alexa's |
| **Network soundbars and amplifiers (DLNA / UPnP)** | DLNA Digital Media Renderer integration | Often more reliable than Cast for announcements on a soundbar |
| **Cheap speaker (jack or Bluetooth)** | Plugged into a small network receiver (Chromecast, Wi-Fi / AirPlay receiver), an ESPHome media player, or Home Assistant Voice, which has its own speaker | Direct Bluetooth from the Home Assistant box is unreliable: go through a Wi-Fi receiver |

Example for an Echo, instead of the `tts.speak` action of automation 5:

```yaml
- action: notify.send_message
  target: { entity_id: notify.echo_salon_speak }
  data:
    message: "{{ texte }}"
```

Several speakers: list them in `media_player_entity_id` (same protocol), or duplicate the action. Avoid a bedroom speaker for night announcements.

The disarm code (#6) comes from `secrets.yaml`: copy `config/secrets.example.yaml` to `/config/secrets.yaml` with your code. `!secret` only works in YAML files; if you create the automation in the visual editor you will have to type the code there, and never publish that automation.


The announcement automation in the editor, with its 6 triggers:

<img src="../captures/config/ha-annonces.en.jpg" alt="Announcement automation" width="600">

First test the voice on its own in *Developer tools > Actions* (YAML mode):

<img src="../captures/config/ha-tester-voix.en.jpg" alt="Testing tts.speak" width="600">

### More than an alarm

The optional package [`config/materiel-avance/au-dela-de-l-alarme.yaml`](../config/materiel-avance/au-dela-de-l-alarme.yaml) goes into `/config/packages/`, next to `alarme.yaml`. Keep only the parts you need. It was tested on a demo house with a simulated light and lock.

**Gentle night: lights blink instead of the siren**

1. Replace `light.chambre_parents` with the light in the **parents' bedroom, meaning the room where they sleep**: that is what wakes them. `light.bureau` (office) is a second adults' room, to replace or remove. Do not add any child's bedroom.
2. Turn on the "Alarme – nuit sans sirène" switch (`input_boolean.alarme_nuit_sans_sirene`).
3. In Night mode, a trigger then blinks those lights for up to 1 minute, with no siren and no announcement, and restores them afterwards. Disarming stops everything. The phone notification is still sent.

Automations 2 (sirens) and 5 (announcements) check this switch: use their current version. Without the switch, nothing changes for them.

> A silent alarm relies on an adult waking up. Try it at night, and keep the siren if you sleep heavily. Smoke detectors are not affected: they still sound.

**The lock arms and disarms the alarm**

- **Arm**: the door is locked **and** `zone.home` is 0 (nobody left). This needs the Home Assistant app on the phones and one "Person" per resident; someone without a tracked phone does not count.
- **Disarm**: only if the lock says **who** unlocked (`changed_by`) and that name is on the list. Not every lock does (with Zigbee2MQTT it is often a separate sensor, such as `…_action_user`): check in *Developer tools > States* before turning it on.
- A key or the indoor knob disarms nothing: the entry delay still applies.

> Disarming from the lock turns the lock into a key to the alarm. Keep Alarmo's code for everything else, protect the lock account with two-factor authentication, and never do the reverse (unlock the door because the alarm is disarmed).

**Other ideas**: every light on for a daytime intrusion, heating lowered in Away, a few lamps coming on in the evening during holidays. The principle is always the same: a trigger on `alarm_control_panel.alarmo`, then the action you want.

### The "Panic" script

It turns the sirens on and sends a critical alert, from a keypad's SOS button or a dashboard button. Copy [`config/scripts.yaml`](../config/scripts.yaml), or create it in *Settings > Automations & scenes > Scripts*:

<img src="../captures/config/ha-script-panique.en.jpg" alt="Panic script" width="600">

It does not stop by itself: disarming only silences the sirens if the alarm was triggered. Keep a `siren.turn_off` button at hand.

### Home Assistant settings to do

| Where | What | Why |
|---|---|---|
| `configuration.yaml` | `homeassistant: packages: !include_dir_named packages` | For the package (section 4) |
| `secrets.yaml` | `alarmo_code: "…"` | Automatic morning disarm |
| *Settings > Devices & services* | Add **Alarmo** and a voice (**Google Translate**, Piper…) | Provides `tts.*` |
| Mobile app on the phone | Signed in to your Home Assistant, notifications allowed (critical alerts on iPhone) | Provides `notify.mobile_app_*`; the name depends on the phone |
| *Settings > Areas* | One area per sensor | Readable dashboards and lists |
| `recorder:` (optional) | `purge_keep_days` | Keep alert history beyond 10 days |

After any YAML change: *Developer tools > YAML > Check configuration*, then restart.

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

## 8. Advanced hardware

Sensors, sirens, cameras and a speaker already make a complete alarm. What follows rounds it off, like a professional installation: a keypad at the entrance, a smart lock, the gate and the garage door. Each one is optional.

### Zigbee keypad and RFID badges

A **wall keypad** by the front door replaces the phone to arm and disarm, like a shop-bought alarm:

- **arm with one press** on Away, Home or Night, no code;
- **disarm** with a code or by showing an **RFID badge** (key fob or card), handy for children, a home help or a neighbour;
- **LEDs and beeps**: the keypad shows the alarm state and beeps during the entry delay;
- **SOS (panic) button** that starts the sirens and an alert;
- **tamper**: the keypad reports being pulled off the wall (`binary_sensor.*_tamper`).

**Hardware**: a Zigbee keypad supported by Zigbee2MQTT or ZHA, with a built-in RFID reader (for example the frient KEPZB-110, sold with badges). It runs on batteries; check on its Zigbee2MQTT device page that it reports `action`, `action_code` and `arm_mode`.

**How it works**:

```
key / code / badge ──► Zigbee2MQTT: action + action_code ──► blueprint or automation ──► Alarmo
                                                                                            │
keypad LEDs and beeps ◄── Zigbee2MQTT: arm_mode ◄── blueprint (follows Alarmo's state) ◄───┘
```

**Setup (Zigbee2MQTT)**:

1. Pair the keypad and give it a simple name in Zigbee2MQTT, for example "Clavier entrée" (its topic becomes `zigbee2mqtt/Clavier entrée`).
2. Install a **keypad + Alarmo blueprint**, for example [frient keypad with Alarmo](https://github.com/Bygood91/frient_keypad_alarmo) (others exist for other keypads). It checks typed codes and sends Alarmo's state back to the keypad (LEDs, entry-delay beeps, "cannot arm"). It also has slots to run actions on arming, disarming and the SOS button.
3. Add the automations from [`config/materiel-avance/clavier-zigbee.yaml`](../config/materiel-avance/clavier-zigbee.yaml), replacing "Clavier entrée" with your keypad's name:
   - **A. Arm without a code**: a press on Away, Home or Night arms Alarmo, as on the dashboard;
   - **B. A badge disarms**: the badge read is passed to Alarmo as the code;
   - **C. Panic script** for the SOS button: sirens and a critical notification.
4. **Register a badge**: show it to the keypad, then read the id received (it starts with `+`) in the `sensor.<keypad>_action_code` entity or in the Zigbee2MQTT logs. In Alarmo > Codes, create a user (for example "Blue badge") with that id as its code, allowed to disarm. Lost badge: delete or disable its user and it no longer disarms.
5. Optional: add `binary_sensor.<keypad>_tamper` to Alarmo as an **Always on** sensor, to trigger if someone rips the keypad off.

**Security**: never put a real code in the blueprint or in a published file. Codes and badges live in the Alarmo users. A badge is easier to copy than a code: keep it for disarming a house that also has cameras and sirens, and keep the code for anything else.

Other keypads: other Zigbee keypads (sometimes without an RFID reader) or Z-Wave ones work with Alarmo the same way, with their own blueprint. A wall tablet showing the Alarm dashboard can also act as a keypad.

### Smart lock

A motorised lock on the front door (Zigbee, Z-Wave, Matter, or Wi-Fi / Bluetooth through a bridge) shows up as `lock.*` in Home Assistant: locked, unlocked, jammed.

- **Lock when leaving**: automation D in [`config/materiel-avance/serrure-portail-garage.yaml`](../config/materiel-avance/serrure-portail-garage.yaml) (a package, to copy into `/config/packages/`) locks the door when the alarm switches to Away.
- **Get told**: automation E notifies if the lock jams, or stays unlocked for 10 min while the alarm is armed.
- **Do not unlock automatically on disarm**: a badge or code that disarms the alarm should not open the door as well. Keep the two actions separate.
- If the lock has its own keypad, its codes stay in the lock; do not copy them into Home Assistant.
- Keep the **contact sensor** on the door anyway: the lock says whether it is locked, not whether the door is open.

### Motorised gate and garage door

- **Garage door**: a garage-door module (Wi-Fi, Zigbee or Matter) or the opener's own integration makes it controllable as a `cover.*` with `device_class: garage`. Add a contact sensor if the module has none, and declare it in Alarmo as a **door** (Away, and Night if nobody goes through it at night).
- **Gate**: most gate motors only have a "push-button" input (open, stop, close on each press). A **Zigbee dry-contact relay module** wired to that input, in pulse mode (0.5 s), plus a **contact sensor** on the gate, make a real `cover.portail`: the example package creates it with a template (`template: cover`). The gate is still driven by its remote and video intercom; the sensor follows the real state.
- **In Away**, automation D closes the garage door and the gate if they were left open. Automation E warns if they open while the alarm is armed.
- **Safety**: check that the opener has its photocell (stop on obstacle) before any automatic closing, and never open remotely without seeing the gate (camera).
- **On the dashboards**: add them to the Control centre (door or shutter badge) and, if you like, one more card in the shutters dashboard (`custom:volets-piece` accepts any `cover.*`).

## 9. Lessons learned

- **Few things, easy to read**: no warning banners, no sirens or automations on the everyday dashboard; keep those for an admin dashboard. One room per heading, never grouped rooms.
- **The logbook** drowns under motion sensors: keep only the alarm and the openings.
- **A leak sensor** that never reported stays "unknown": show OK, and red only when "on".
- **Zigbee shutters**: a shutter stopped halfway down reports "open". To detect someone getting up, listen for "opening".
- **Announcements over Google Cast**: some soundbars cut the last word and stop the music; DLNA works better. Announcements are what the family likes most: you know without looking whether the alarm is on.
- **Solar radar sirens**: once armed they sound on their own radar. Arm them only when needed (automation 7). They beep at every mode change: avoid them at Night.
- **Forcing**: Home mode only. In Away and Night everything must be closed.

## 10. Troubleshooting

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

## 11. Before publishing your own changes

Check that none of these remain in your files or screenshots: first names in room names, address or domain name (DuckDNS…), IP addresses, alarm codes, keypad codes and RFID badge ids, camera serial numbers, Eufy credentials, access tokens, camera pictures, licence plates, the real floor plan of the house.
