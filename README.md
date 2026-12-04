<div align="center">

<img src="docs/images/banner.webp" alt="Privet: the iPhone app with the coral desk robot, the cat thermal printer and the Privet Mini keychain">

**Learn Russian on your iPhone, with a small robot on your desk that reacts to every answer.**

Short, practical lessons for complete beginners. An optional ESP32 desk robot, a keychain buddy and a pocket thermal printer bring the lessons off the screen.

[![Deploy to Pages](https://github.com/algordeev/privet-app/actions/workflows/pages.yml/badge.svg)](https://github.com/algordeev/privet-app/actions/workflows/pages.yml) ![iOS](https://img.shields.io/badge/iOS-Capacitor_8-119EFF?logo=capacitor&logoColor=white) ![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black) ![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white) ![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white) ![ESP32](https://img.shields.io/badge/ESP32-Arduino-E7352C?logo=espressif&logoColor=white) ![three.js](https://img.shields.io/badge/three.js-3D_figures-000000?logo=threedotjs&logoColor=white)

**[▶ Try the website](https://privet.algordeev.com/)** · [📱 iOS app](#-quick-start) · [🤖 Hardware](docs/hardware.md) · [📖 Docs](#-docs)

<sub>Working prototype · tested on a real iPhone and real hardware · enclosures are still concepts</sub>

</div>

---

## 📸 Screenshots

<table>
  <tr>
    <td align="center" width="33%"><img src="docs/images/screen-home.webp" alt="Home screen" width="220"><br><b>Home</b><br><sub>Up next, chapters and the robot's greeting</sub></td>
    <td align="center" width="33%"><img src="docs/images/screen-lesson.webp" alt="Lesson screen" width="220"><br><b>Lesson</b><br><sub>Short steps with audio and reading aids</sub></td>
    <td align="center" width="33%"><img src="docs/images/screen-review.webp" alt="Review screen" width="220"><br><b>Review</b><br><sub>Due words come back at the right time</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/images/screen-alphabet.webp" alt="Cyrillic guide" width="220"><br><b>АБВ guide</b><br><sub>All 33 letters, with sounds</sub></td>
    <td align="center"><img src="docs/images/screen-streak.webp" alt="Streak screen" width="220"><br><b>Streak</b><br><sub>Calendar, milestones and freezes</sub></td>
    <td align="center"><img src="docs/images/screen-profile.webp" alt="Profile screen" width="220"><br><b>Profile</b><br><sub>Gems, streak and XP</sub></td>
  </tr>
</table>

## ✨ Features

| | Feature | What it does |
| :-: | --- | --- |
| 📚 | **8 lessons in 3 chapters** | Café, introductions, directions, shopping, your day, plans, work and a weekend. Lessons 1–3 are free. |
| 🔤 | **Cyrillic quick start** | An optional alphabet intro, plus an АБВ guide inside every lesson. |
| 🎧 | **Pronunciation help** | Russian audio, stress marks and rough Latin reading aids, each one switchable. |
| 🗣️ | **Speaking steps** | Repeat a word, then reply to the dialogue out loud. |
| 🔁 | **Review** | Words you've learned come back when they're due. |
| 🔥 | **Streaks, XP and gems** | Hearts, combos, a streak calendar with badges, and freezes paid for with gems. |
| 🔔 | **Reminders** | Optional local notifications: a daily nudge and a last call for your streak. |
| 🏝️ | **Live Activities** | Lessons, reviews and printing in the Dynamic Island. |
| ⭐ | **Privet Plus** | A StoreKit 2 subscription that opens every lesson and removes the heart limit. |
| 🤖 | **Physical companions** _(optional)_ | The robot shows faces, learning cards and head moves over Bluetooth. |
| 🖨️ | **Thermal printer** _(optional)_ | Prints word cards, practice strips and progress receipts. |

## 🤖 The Privet family

<table>
  <tr>
    <td align="center" width="33%"><img src="public/images/companion-white.webp" alt="Warm white desk companion concept" width="240"><br><b>Desk companion</b><br><sub>ESP32-S3 · 1.3" OLED · pan/tilt head · sounds · touch and motion reactions</sub></td>
    <td align="center" width="33%"><img src="public/images/companion-mini-white.webp" alt="Warm white Privet Mini concept" width="240"><br><b>Privet Mini</b><br><sub>XIAO ESP32-S3 · 0.96" OLED · buttons, buzzer, battery · a pocket review deck</sub></td>
    <td align="center" width="33%"><img src="public/images/printer-concept.webp" alt="Warm white and mint Privet printer concept" width="240"><br><b>Privet printer</b><br><sub>57 mm Bluetooth thermal "cat" printer · learning cards on paper</sub></td>
  </tr>
</table>

<sub>The electronics work. The enclosures shown are concept illustrations, not photos of finished devices.</sub>

## 🧭 How it works

```mermaid
flowchart LR
  subgraph Phone["📱 iPhone: Privet app"]
    L[Lessons and answer checking]
    P[(Progress, stats,<br>review: on the device)]
    L --> P
  end
  R["🤖 Desk robot / Privet Mini<br>faces · learning cards · motion"]
  T["🖨️ Thermal printer<br>cards and receipts"]
  Phone -- "BLE: reactions + cards" --> R
  R -- "ACK / pocket-deck answers" --> Phone
  Phone -- "BLE: print rows" --> T
```

- The **phone** owns everything that matters: lessons, answer checking, progress and audio.
- The **companions** only show faces, short learning cards and movement. They never give away an answer before you've got it right.
- **Every device is optional.** Lessons work fully without any hardware, and the virtual robot on screen stands in for the real one.

## 📚 The course

| Chapter | Lesson | You'll be able to… |
| --- | --- | --- |
| **1 · First steps** _(free)_ | 01 · Café essentials | Greet, order tea and say thank you |
| | 02 · Nice to meet you | Introduce yourself, ask a name and say goodbye |
| | 03 · Around town | Ask where the metro is and follow simple directions |
| **2 · Everyday life** | 04 · At the shop | Ask a price and buy bread politely |
| | 05 · My day | Describe morning coffee, work and an evening rest |
| | 06 · Making plans | Invite a friend for a walk and agree on tomorrow |
| **3 · Making friends** | 07 · Study and work | Say where you study and ask where someone works |
| | 08 · A Russian weekend | Combine greetings and plans in a museum-and-tea conversation |

Adding a lesson takes one declarative file. See [docs/app.md](docs/app.md#beginner-curriculum).

## 🛠 Tech stack

| Layer | Technology |
| --- | --- |
| App and website | React 19, TypeScript, Vite |
| iOS | Capacitor 8, Swift plugins (StoreKit 2, Live Activities), local notifications |
| Bluetooth | `@capacitor-community/bluetooth-le` and a custom, versioned protocol |
| 3D | three.js figures of every device, loaded only when needed |
| Firmware | ESP32 / ESP32-S3 (Arduino), U8g2 Cyrillic OLED, DFPlayer, MPU6050 |
| Hosting | GitHub Pages through GitHub Actions |

## 🚀 Quick start

**Website** (Node.js 22.18+, Node 24 recommended):

```sh
npm ci
npm run dev        # open the address Vite prints
```

**iOS app** (Xcode and a real iPhone; Bluetooth doesn't work in the simulator):

```sh
npm run sync:ios   # build:native + cap sync ios
npx cap open ios   # then run the App scheme
```

**Firmware:** open the sketch for your board in the Arduino IDE:

| Device | Sketch |
| --- | --- |
| Desk robot (ESP32-S3, current) | [firmware/PrivetBLE_S3_v5](firmware/PrivetBLE_S3_v5/README.md) |
| Privet Mini (XIAO ESP32-S3) | [firmware/PrivetMini_v0.9](firmware/PrivetMini_v0.9/README.md) |
| Original ESP32 board | [firmware/PrivetBLE_Servo_New_Emotions_v2](firmware/PrivetBLE_Servo_New_Emotions_v2/README.md) |

**Tests:**

```sh
npm test                 # Node test suite, including host-compiled firmware checks
npm run test:shells      # rendered browser and native shell checks
npm run test:interactions
```

## 🗂 Project layout

```
src/                 app and website (React + TypeScript)
├─ curriculum/       lesson definitions, catalogue and chapters
└─ *.test.ts         tests
ios/App/             Xcode project, StoreKit plugin, Live Activity widgets
firmware/            ESP32 sketches for the desk robot and Privet Mini, plus robot sounds
public/              icons, screenshots, concept images, privacy and support pages
scripts/             shell and interaction checks, build helpers
docs/                detailed documentation
```

The full file-by-file guide is in [docs/source-map.md](docs/source-map.md).

## ✅ Status

**Working and tested on a real iPhone**
- ✔️ The app on a real iPhone, including lesson reactions on the robot
- ✔️ Buying and cancelling Privet Plus (StoreKit test environment)
- ✔️ Robot connection, reconnecting, staying connected when the phone locks, servo moves and the v4 sounds

**Still to do**
- ⏳ Hardware checks for learning cards, touch, motion and the Mini's features
- ⏳ Fault tests: out of range, power loss, Bluetooth toggling
- ⏳ App Store setup and a learner pilot

Details: [docs/verification.md](docs/verification.md).

## 📖 Docs

| Topic | Link |
| --- | --- |
| The app: course, home, onboarding, rewards, Plus, reminders, saved data | [docs/app.md](docs/app.md) |
| Hardware: companions, firmware versions, printer, concept images | [docs/hardware.md](docs/hardware.md) |
| BLE protocol, reactions and learning cards | [docs/companion-ble.md](docs/companion-ble.md) |
| Thermal printer protocol and cards | [docs/thermal-printer.md](docs/thermal-printer.md) |
| Hearts, XP, gems and streak rules | [docs/learning-rewards.md](docs/learning-rewards.md) |
| Website sections and GitHub Pages | [docs/website.md](docs/website.md) |
| Source map | [docs/source-map.md](docs/source-map.md) |
| Verification, next steps and limits | [docs/verification.md](docs/verification.md) |

## 🔒 Privacy and principles

- 🙅 **No account, no server, no analytics.** Progress stays on the phone.
- 💎 **Gems can't be bought.** Everyone earns them at the same rate, there are no ads, and Plus gives no gem advantage.
- 🔕 **Notifications are opt-in.** The app asks only after your first lesson, and they're planned on the iPhone itself.
- 🧩 **Hardware is optional.** Every lesson works with just the phone.

<div align="center">
<sub>Privet · привет · "hi" in Russian</sub>
</div>
