# Privet — Russian learning app and companion prototype

Privet is a React + TypeScript + Vite learning prototype with a native Capacitor iOS app, an optional ESP32 OLED-and-servo desk companion and a smaller keychain companion, Privet Mini. The project owner has tested the app and electronics on a real iPhone, including lesson reactions and the latest lock/background connection preservation. This is an electronics prototype, not a finished enclosure or production product. Product naming is centralized in `src/config.ts`.

| Part | Current experience |
| --- | --- |
| Browser website | Promo page for the whole project: the course, real app screens, the device family (live 3D figures and printed cards), concept plans, an interactive café lesson inside a decorative phone, a simulated robot and the concept gallery. No real Bluetooth connection. See [Website](#website). |
| Native iOS app | Capacitor selects an app home, profile/statistics and eight full-screen lessons using `Capacitor.isNativePlatform()`. Content is bundled locally. |
| Virtual companion | Coral SVG/CSS robot with predefined greetings and reactions; works independently of physical hardware. |
| Optional physical companion | ESP32 (ESP-32S or ESP32-S3) with an SSD1306 or SH1106 128×64/1.3" OLED and SG90-targeted servo firmware, receiving emotion commands and negotiated, answer-safe learning cards over native iOS BLE. |
| Optional keychain companion | Privet Mini: XIAO ESP32-S3 with a 0.96" SSD1306 I2C OLED and its own face set. Same BLE protocol and learning cards; no servo or sound. |

The **phone** owns lessons, answer checking, progress/statistics and optional synthesized pronunciation. The **ESP32** renders OLED faces, bounded learning text and associated local servo motion; it does not check answers or play audio. Lessons remain fully usable without hardware.

## Beginner curriculum

The native app and native browser preview use one canonical course. The public website retains its café demo and lists the whole course.

| Lesson | Practical outcome |
| --- | --- |
| 01 · Café essentials | Greet, order tea, and say thank you. |
| 02 · Nice to meet you | Introduce yourself, ask a name, and say goodbye. |
| 03 · Around town | Ask where the metro is and understand simple directions. |
| 04 · At the shop | Ask a price and buy bread politely. |
| 05 · My day | Describe morning coffee, work, and an evening rest. |
| 06 · Making plans | Invite a friend for a walk and agree on tomorrow. |
| 07 · Study and work | Say where you study and ask a peer where they work. |
| 08 · A Russian weekend | Combine greetings and plans in a museum-and-tea conversation. |

Each lesson has five or six exercises — vocabulary, choice, sentence-building, typed, listening and matching kinds — its own saved session and completion summary. Home groups the course into chapters (`src/curriculum/chapters.ts`): 1 First steps (lessons 1–3, the free ones), 2 Everyday life (4–6) and 3 Making friends (7–8). The current chapter's heading leads, then the **Up next** card with a small drawn scene of the lesson's situation (`src/lessonArt.ts`; each speech bubble is a phrase the lesson teaches), its phrases, progress and button. The other lessons are slim rows, later chapters below; tapping an open row grows it into the big card in place (passed lessons too) and the previous big card becomes a row again, so only one is big at a time; tapping a big card's picture shrinks it back to a row. Coming back to home (from a lesson, Profile or Settings) restores where it was scrolled, the big card and opened chapters (`src/homeMemory.ts`), except right after a lesson was newly passed: then it opens at the top to show the glide. For a newcomer (no lesson started, quick start never opened or skipped) the big card is the Cyrillic quick start, with its own scene; otherwise it is a slim row at the top. passed lessons sit under “Completed · N”, and a finished chapter folds into one line that opens on tap (`src/HomeLessons.tsx`). The lesson up next is the one in progress, otherwise the first open one not passed (`src/homeOrder.ts`). Coming home after passing a lesson, it first shows the order as last seen, then the lesson glides down to Completed while the others slide up (`src/useHomeReorder.ts`; no movement with Reduce Motion). While words are due, a slim Review bar sits under the robot's greeting. Lessons 1–3 (chapter 1) are free; without Privet Plus, chapters 2 and 3 show as locked rows behind one “Unlock chapters 2 and 3” button. Locked lessons never grow into the big card without Plus: tapping one opens the Plus screen (see *Privet Plus* below). Existing café/introduction IDs and storage keys are unchanged. A completed lesson stays Passed during unfinished replays; Continue practice resumes the current attempt without undoing the saved completion. Home shows the best first-submission score; results and Profile show the latest completed attempt. Older saved results initialize the best score, since overwritten history cannot be recovered.

To add a lesson, create a declarative file in `src/curriculum/lessons/` using `LessonDefinition` from `types.ts`, then register it in `catalog.ts`. Give it a stable unique ID/number, vocabulary, five or six exercises, motivation tags, skills and valid earlier prerequisites. Home, next-lesson navigation, per-lesson persistence and statistics use the catalogue; no engine or screen edit is needed. Run the content, answer-safety and interaction checks before shipping.

`curriculumForMotivation()` is a deterministic, prerequisite-respecting ranking extension point. The current prerequisite chain preserves the canonical order for every motivation. Future optional branches could be ranked by Travel, Conversations, Studies or Culture while retaining stable IDs/progress. Motivation currently neither personalizes the visible order nor hides or locks lessons.

## First-time native welcome

Fresh iOS installs start with Welcome → optional companion connection → motivation and level → a five-step **coffee, please** lesson → completion → offers → Home. Returning learners with saved lessons, statistics or active Plus keep their existing home. Bluetooth setup reuses the physical companion settings; permission is requested only after Connect, and learners can continue with the virtual companion at any point. Established connections carry into the mini-class. The public landing page and ordinary `?native=1` preview still skip this flow. Use `?native=1&onboarding=1` to try the full welcome in a browser, or Settings → Replay onboarding from the phone preview. This mode scopes all local progress, preferences, statistics and Plus state separately; it cannot overwrite the regular browser demo. Bluetooth remains unavailable; device/browser Russian voices are optional.

The introduction reuses the lesson engine, speech controller, Cyrillic guide, hearts and companion events. Its separate `welcome-cafe` session introduces кофе, пожалуйста, ordering “Кофе, пожалуйста” and thanking the barista. Its first completion credits Café essentials once, leaving the existing lesson definitions available for normal practice and Lesson 2 up next. A durable `onboardingAwarded` receipt is stored atomically with statistics; reopening results cannot grant duplicate rewards.

Choosing **New to Russian** adds a skippable, two-screen Cyrillic introduction before the café mini-class: the letters in кофе, four tricky look-alikes, optional whole-word audio, and a reminder about the in-lesson АБВ guide. It adds no rewards or assessment.

Motivation, level, flow stage and completion live under `${PRODUCT.storageKey}-first-run` (currently `privet-demo-v1-first-run`). **Settings → Replay onboarding** uses fresh practice without changing existing lesson sessions, rewards, subscription state or the established BLE connection. Replay XP is labelled a practice score. Settings asks for confirmation before replaying onboarding or resetting local learning data. The reset sheet lists the data removed; Plus, the established BLE connection and welcome-tour state are kept. From native Web Inspector (Debug builds only; Release builds are not inspectable), `window.privetResetOnboarding()` resets only the welcome flow, keeps personalization, and uses replay mode for previously completed onboarding so it cannot mint another reward.

The offers show three cards. **Privet Plus** comes first: a Monthly/Annual switch with App Store prices (the annual saving is worked out from them) and Get Privet Plus; a finished purchase ends the welcome and goes home. The **Privet Companion** card presents the desk robot as a concept, without a price, and its button is a disabled “Future concept”. **Free** continues without buying. Restore purchases, Terms of Use and Privacy Policy sit below the cards. With Plus already active, the Plus card shows the active plan instead.

## Physical ESP32 OLED + servo companion

Open **Physical companion settings** from native home, tap Connect and pick your companion from the list of every one found, then use Test happy reaction. Picking one opens the **companion found** card with a 3D figure of that companion (desk robot or keychain Mini), which wakes up as it connects. Once a connection has succeeded, home also offers a nearby companion in the same card, and the app remembers that companion and reconnects to it by itself whenever it is nearby and the app is open (after a drop, after the Mini wakes, or when the app opens); Disconnect turns that off until you connect again. With sound firmware (v4/v5), a **Robot sound** row below the connection card sets the level (Off, Quiet, Medium, Loud, Max) with a preview chirp; the app saves it and sends it on every connection. Connect through Privet, rather than manually pairing in iPhone Settings. Bluetooth access is requested only after Connect.

For the current robot (ESP32-S3 N16R8, SH1106 display, pan/tilt head) use [PrivetBLE_S3_v5](firmware/PrivetBLE_S3_v5/README.md): reaction sounds from a DFPlayer Mini, touch reactions from a TTP223 pad and motion reactions (picked up, shaken, tipped over, tilted) from an MPU6050. [PrivetBLE_S3_v4](firmware/PrivetBLE_S3_v4/README.md) is the same without the MPU6050, and [PrivetBLE_S3](firmware/PrivetBLE_S3/README.md) the S3 port without sound. Copy the sound files from [firmware/sounds](firmware/sounds/README.md) to the DFPlayer's SD card. The original ESP32 board uses the [new-emotions firmware and setup guide](firmware/PrivetBLE_Servo_New_Emotions_v2/README.md); the BLE protocol, reactions and learning cards are shared by all of them. The original [new-emotions sketch](firmware/PrivetBLE_Servo_New_Emotions/README.md) is preserved as the nine-reaction, face-only variant. The v2/S3 firmware supports nine reaction codes and capability-negotiated learning cards; STREAK is retained for compatibility but opening Profile is silent. The older [servo](firmware/PrivetBLE_Servo/README.md) and [OLED-only](firmware/PrivetBLE_Lessons/README.md) sketches support codes 1–4 and remain available as legacy variants.

For the keychain companion use [PrivetMini_v0.9](firmware/PrivetMini_v0.9/README.md) (Seeed XIAO ESP32-S3, 0.96" SSD1306 and an MPU6050 on one I2C bus, two buttons, a passive buzzer on D10, a 10k/10k battery divider on D0). It shows the battery as an icon in the corner of its face, in the menu and on Status (a bolt while charging, blinking when low). It shares the protocol, reactions and learning cards but draws its own faces (`MiniFaces.h`) and plays its own buzzer sounds (`MiniSound.h`); it has no servo. Its sound level is set from the menu or from the app's Robot sound setting (code 13, like the desk robot). On the Mini itself (the app is never told): the eyes follow its tilt, a shake or a toss gets a reaction, and the right button opens a small menu: **Review** (below), **Flashcards** (the last Russian words the app showed it with their meanings, kept in flash) **Status** and **Sound**; every screen names what the two buttons do. It dims after a minute of no use and deep-sleeps after 5 minutes without a phone; the right button wakes it. It also carries a **pocket review deck**: on each connection the app copies today's due review words onto it (up to 20); off the phone it quizzes you (flip, then knew it / didn't), and the answers come back into the review schedule and streak on the next connection. [PrivetMini_v0.8](firmware/PrivetMini_v0.8/README.md) is the same without the battery icon, [PrivetMini_v0.7](firmware/PrivetMini_v0.7/README.md) without sound either, [PrivetMini_v0.6](firmware/PrivetMini_v0.6/README.md) without the deck either, and [PrivetMini_v0.5](firmware/PrivetMini_v0.5/README.md) the earlier screen-and-BLE-only version. It advertises as `Privet-Mini`, and the app uses that name to tell it from the desk robot (`Privet-ESP32`) before connecting.

Active lesson entry, resume, switching, replay, Continue and retry show THINKING. It persists until replaced. Correct/incorrect answers show HAPPY/ENCOURAGE; final completion sends CELEBRATE once. HINT returns to THINKING after its short cue unless a newer command replaces it. Pronunciation shows LISTENING, with no text, for exactly as long as the audio plays; when it finishes, the companion returns to what it showed before (THINKING and the question's card while unanswered, otherwise IDLE and the last card), with canceled/stale callbacks ignored. Results/failed screens, close, home and ordinary reset use IDLE. Fresh subscribed connections send CONNECTED; foreground reconciliation uses ACK-gated IDLE.

Firmware owns animation timing and servo motion; on older firmware LISTENING/THINKING add no expressive servo movement, while the S3 firmware gives every emotion its own head gesture and adds NOD (match pairs) and ON_FIRE (combos) when it advertises them. Version-1 face commands remain unchanged. Updated firmware can also receive bounded, structured UTF-8 learning cards: discovered vocabulary, safe question prompts, match progress, hint cues and correctly graded phrases with short meanings. Incorrect answers never reveal the solution. Old firmware stays face-only; there is no JSON, raw OLED drawing, BLE audio or raw servo control. An ACK confirms acceptance, not rendering or finished movement. See the [exact protocol, event mapping and lifecycle](docs/companion-ble.md). U8g2 provides Cyrillic rendering, and firmware owns text layout/timing as well as faces/servo. Card failure preserves the accepted face without an extra reaction. Updated firmware must be uploaded separately; new-state hardware verification has not been reported.

### Locking and backgrounding

An established connection is retained on ordinary lock/background transitions and across native screen navigation. Lesson-generated BLE commands and pronunciation audio pause while inactive; pending reactions/ACK waits are discarded. Leaving settings cancels scanning or an unfinished connection/subscription, but preserves an established link. Explicit Disconnect remains available.

On return, the app waits boundedly for any already-submitted native write, checks Bluetooth availability, queries native connected devices for the same service/device, validates the app-owned peripheral's services, then sends one fresh IDLE through the existing notification subscription. It requires that IDLE's accepted ACK before reporting Connected or resuming lesson commands. A lost/unconfirmed link offers manual Connect; old reactions are never replayed.

`bluetooth-central` enables native Core Bluetooth support, not continuous WKWebView JavaScript execution. iOS, range or power loss can interrupt the connection. While the app is in the foreground it reconnects to the last companion by itself when it is nearby (see [docs/companion-ble.md](docs/companion-ble.md), *Automatic reconnect*; Disconnect turns that off until the next connection by hand). There is no background reconnection, polling of a connected companion, heartbeat, background speech or process-termination restoration, and no promise of uninterrupted connectivity or persistence after force-quit/OS termination.

## Thermal printer

The native app can print learning cards on a 57 mm Bluetooth thermal "cat" printer (tested on an SC03h; the same protocol is used by GB01–GB03, GT01, MX05–MX11 and YT01). Connect it in **Settings → Printer** (disconnect it from any other app first: the printer takes one connection at a time). While it is connected, print buttons appear on revealed vocabulary words (a word card), the end-of-lesson summary (a practice strip with fill-in-the-blank items, trace & write and upside-down answers), Profile (a progress receipt with streak, words, accuracy and weekly XP) and Settings → Printer (word of the day, test page). Each print shows a preview and rows-sent progress with Cancel; it always prints at the normal darkness. Like the companions, the app remembers the printer and reconnects to it by itself while it is open (Disconnect turns that off), and home offers a nearby printer in a "printer found" card with a 3D model of it. The printer and a companion can be connected at the same time. See [docs/thermal-printer.md](docs/thermal-printer.md) for the protocol, connection rules, how the cards are built and what has been verified.

## Companion concept illustrations

Warm white and soft coral explorations of each device: the optional desk companion (a possible enclosure and internal arrangement), the Privet Mini keychain, and a Privet concept body for the pocket thermal printer. The ESP32/OLED/servo and Mini electronics prototypes are implemented; the pictured enclosures and internal arrangement remain concepts. These are concept illustrations, not photographs of a completed device. The interactive website companion remains a browser simulation.

| | Warm white | Soft coral |
| --- | --- | --- |
| Desk companion | [![White desk companion concept with enclosed and open rear views](public/images/companion-white.webp)](public/images/companion-white.webp) | [![Coral desk companion concept with enclosed and open rear views](public/images/companion-coral.webp)](public/images/companion-coral.webp) |
| Privet Mini | [![Warm white Privet Mini keychain companion concept with its key ring](public/images/companion-mini-white.webp)](public/images/companion-mini-white.webp) | [![Soft coral Privet Mini keychain companion concept with its key ring](public/images/companion-mini-coral.webp)](public/images/companion-mini-coral.webp) |
| Privet printer | [![Privet printer concept body with its cat face, Privet wordmark and mint shell](public/images/printer-concept.webp)](public/images/printer-concept.webp) | [![Privet printer concept body with its cat face, Privet wordmark and soft coral shell](public/images/printer-concept-coral.webp)](public/images/printer-concept-coral.webp) |

The desk companion pictures were supplied by the project creator. The Mini and printer pictures, in both colours, are rendered from the app's own 3D models (the ones in the "found" cards), so each colour switch shows the same model; the creator's original white Mini illustration is kept as `public/images/companion-mini.webp`. Every 3D model has a warm white and a soft coral version (`src/figureColours.ts`), ready for when a device reports its colour; until then the app shows each model in its usual colour (desk companion coral, Mini white, printer white and mint). The images live in `public/images/`. On the website, the concept gallery shows one card per device with a Warm white / Soft coral switch; click a picture to open a same-page viewer with the same switch. Close with the close button, Escape, or the backdrop; left/right arrow keys move between devices. README image links open the original files.

## Website

The public site (`npm run dev`, GitHub Pages) is one page:

1. **Hero:** the lesson phone, the simulated robot and a small printer feeding out a word card. The simulated robot also reacts to your answers beside the café demo.
2. **Ticker** of what's in the project.
3. **01 Try it:** the interactive café lesson, unchanged.
4. **02 The course:** the Cyrillic quick start and all eight lessons with their line icons, word and step counts, plus the six exercise kinds.
5. **03 How you learn:** alphabet, stress and pronunciation help, grammar, review, exercise kinds and rewards.
6. **04 Inside the app:** six real screens (Home, Lesson, Review, АБВ guide, Profile, Gems) that cycle in a phone while on screen; tabs or arrow keys pick one.
7. **05 The Privet family:** the desk companion, Privet Mini and the printer, each with the app's own 3D figure (three.js, loaded only near the screen), a *Simulate a connection* button that wakes it, what it does, its parts and what is real versus concept. Below, three cards drawn by the app's print renderer (word of the day, practice strip, progress receipt) print out line by line, then the concept gallery: one card per device with a Warm white / Soft coral switch.
8. **06 Plans:** Free, Privet Plus (monthly/annual toggle) and the companion bundle as paper receipts, with the gem rules. All prices are the app's concept prices, marked as such; nothing is sold.
9. **Closing** with the roadmap.

What the page says about lessons, prices, gem rules and devices comes from `src/siteContent.ts`, which reads the app's catalogue, `subscription.ts` and `GEM_RULES`, so the site can't drift from the app (`src/siteContent.test.ts` checks it). The app screenshots in `public/images/screens/` were captured from the native browser preview (`?native=1`) at 390×844 @2x with a seeded learner and stress marks off (Chromium places the combining accent beside the vowel), then saved as 600 px WebP. Sections fade in once as they scroll into view; with reduced motion everything is shown at once and the ticker, printer feed and autoplay stop.

## Run locally

Use Node.js 22.18+ (Node 24 recommended). From the repository root:

```sh
npm ci
npm run dev
```

Open the address printed by Vite. `npm run build` performs TypeScript checks and creates the website in `dist/`; `npm run preview` serves that build. `npm test` runs the Node test suite without an additional npm test dependency. Its portable firmware-receiver regression check also uses a host C++ compiler (`c++`, supplied by Xcode Command Line Tools or GCC).

## Native iOS app

Rebuild bundled assets, sync the existing iOS project, and open Xcode:

```sh
npm run build:native
npx cap sync ios
npx cap open ios
```

Or use `npm run sync:ios` for build plus sync. Select the existing **App** scheme and your real iPhone, then Run with the existing signing settings. BLE is unavailable in the iOS simulator. Reinstall after plist/native changes; a web reload cannot apply the background mode. App ID: `com.algordeev.privet`.

`build:native` outputs `dist-native/` with relative asset paths, system fonts and local content. Capacitor's `webDir` points there; there is no `server.url` or hosted-site dependency. **Do not sync the Pages build into Capacitor.** Both `build` and `build:pages` output the website to `dist/`.

The native root owns safe-area spacing once (`ios.contentInset: never`, `viewport-fit=cover`). VisualViewport handling sizes the app around the keyboard; lesson content scrolls while the main answer action remains outside its scroller. Detailed keyboard, rotation, accessibility and device-specific layout checks remain useful beyond the hardware checks reported below.

## Learning, audio and local state

The native app offers an optional **Cyrillic quick start** before Lesson 1, plus an **АБВ** reference in both lesson headers. The guide starts with letters from the current exercise and can expand to all 33 letters. Quick-start progress is saved separately and clears with the full reset. Its home card stays compact after starting, skipping or completion, and remains available for review. It never changes lesson progress, hearts, XP, gems or streaks. Tap green letters for letter audio; the right-hand speaker plays the example word. Both share the existing optional Russian device speech. Voices may say letter names rather than isolated sounds; Ъ and Ь have no standalone sound. Alphabet examples and quick-start reading words include Latin sound guides. In native lessons, Pronunciation help also shows readings below Russian dialogue and answer options; these are rough reading aids, and audio still speaks Russian.

Lessons use three session hearts, an in-lesson first-try combo and a local XP reward based on the lesson, remaining hearts and best combo. Daily XP appears in the native profile; completed lessons show Passed and the next lesson shows Up next while both remain open. See [Privet learning rewards](docs/learning-rewards.md).

**Privet Plus** is an auto-renewable subscription sold through the App Store with StoreKit 2: `com.algordeev.privet.plus.yearly` ($39.99) and `com.algordeev.privet.plus.monthly` ($4.99) in the “Privet Plus” group, yearly ranked higher. It opens every lesson and removes the heart limit. There is no server and no account: `ios/App/App/PrivetStorePlugin.swift` (registered through `PrivetBridgeViewController`) loads products, buys, reads verified current entitlements with their renewal state, restores and opens Apple's Manage Subscriptions sheet; `src/store.ts` checks what it returns. The app saves the last answer so a launch starts right, and asks StoreKit again on launch, on return to the foreground, when a subscription is due to end, on opening the Plus screen and after the Manage sheet closes. A cancelled plan stays on until the end of the paid period.

Lessons 1–3 are free (`FREE_LESSONS` in `src/access.ts`). A lesson already started or passed stays open if Plus ends. Opening a locked lesson shows the paywall, and buying opens that lesson; reminders and Practice pick the next open lesson. Out of hearts, a lesson offers Try again first, then a gem refill and unlimited hearts with Plus. The Plus screen (Profile → Get/Manage Plus) shows live prices with the yearly plan first, the renewal terms, Restore, Terms of Use and the Privacy Policy, or the active/cancelled plan with Manage subscription. Settings → Help & privacy links the Support and Privacy pages, the support email, the Terms and the app version.

To try purchases from Xcode, the shared App scheme selects `ios/App/App/Privet.storekit` (Run → Options → StoreKit Configuration); Debug → StoreKit → Manage Transactions refunds, expires or deletes test purchases. TestFlight and the App Store use the products created in App Store Connect, with exactly these IDs. The website and browser preview have no App Store: the same screens run on a local demo store that charges nothing.

**Gems** are earned only by learning, at the same rate for everyone. A heart refill costs **20 gems** and a streak freeze costs **30 gems**; gems cannot be bought, there are no ads, and Plus has no gem advantage. Daily awards stay cumulative across replays, while completion screens show only that attempt’s reward. See [the full rules](docs/learning-rewards.md).

The **streak page** opens from the flame badge on home. It shows today's status with the companion, the days to the next weekly gem bonus, streak badges at 7, 30, 100 and 365 days (for pride only, they earn nothing), a month calendar of practised and frozen days, best and current streaks, and the freezes held.

**Reminders** are optional local notifications, planned on the iPhone itself: nothing is sent from a server and no account is needed. After a first finished lesson, home offers them once (a lock-screen preview, then the iOS permission question only if the learner taps Allow; "Not now" never asks again). When on, a reminder arrives at the chosen time (19:00 by default) on days not yet practised, plus a 21:00 last call while a streak is at risk (left out when the reminder is after 20:00). Only the next certain message names the streak. The next seven days are planned whenever the app opens, a lesson is finished or a setting changes, and today's reminders are cancelled once practised. Tapping one opens the next lesson. Settings → Reminders holds the switch, the time and the last call, and explains how to allow notifications if iOS permission was refused.

- Five café steps: reveal vocabulary, choose a meaning, build a sentence by tapping, reply to the barista, and type a translation. Check/retry/explicit Continue, first-attempt results, mistake review, replay and reset are implemented.
- **Native Lesson 02 — Nice to meet you:** five steps for Меня зовут Анна., Как тебя зовут?, А тебя?, Очень приятно! and Пока! Vocabulary, meaning selection, sentence building, a social exchange and typed goodbye use the same check/retry/hint/review flow. Informal address and the example name are explained. All eight lessons are available without a prerequisite lock. The browser keeps its café demo.
- Optional stress marks and pronunciation help keep canonical Russian separate from display aids. Assessed companion prompts do not reveal answers before a correct response or explicit hint.
- Pronunciation uses a Russian system voice when available. Delayed voice loading, errors and a six-second startup timeout have visible feedback; text activities work without audio. No microphone, speech assessment or automatic speech is used.
- One cancellable speech controller replaces old taps and cancels active/pending audio on navigation, close, restart, completion, background and unmount. No automatic replay occurs on foregrounding.
- Native lesson settings apply immediately: Stress marks and Pronunciation help switches, restart, no Done button. Outside click/settings icon/Escape dismiss; reduced motion removes animation.
- The virtual robot follows saved progress, offers a silent predefined tap reply, and reacts beside feedback/completion. Motion pauses offscreen/inactive; stale reaction timers are canceled. It does not depend on BLE.
- Native lessons independently restore partial input, revealed words, hints and progress; display preferences and a single audio controller are shared. The browser demo starts fresh while saving completion/display preferences. State stays in localStorage; blocked storage falls back to session use.
- Native profile shows current/best streak, recorded lesson finishes including replays, last seven days and latest first-attempt result. A completed lesson earns one local-calendar practice day; same-day replays do not extend the streak. Reopening results does not count again. Reset clears saved lesson/preferences/statistics.

Statistics use `privet-demo-v1-native-stats`; resumable sessions have separate keys per lesson (the existing café keys are preserved). Latest results include their lesson title. Saved data is kept across updates. Each saved item has a version (lesson results and attempts: `LESSON_DATA_VERSION` in `src/session.ts`; statistics, review, reminders, quick start, welcome and Plus carry their own); data saved before lesson versions existed reads as version 1. `src/fixtures/storage-1.0.json` freezes what 1.0 saves, and `src/storageCompat.test.ts` checks every reader still restores it without loss. When a saved shape changes, raise its version and convert the older shape in its reader; never edit the fixture or let old data fall back to a fresh start. No account, analytics, backend, personal profile data or feedback upload is required.

## Source map

| Source | Responsibility |
| --- | --- |
| `src/config.ts` | Temporary product name/storage key |
| `src/RuntimeApp.tsx`, `src/App.tsx` | Native runtime selection; browser landing/demo/gallery |
| `src/SiteSections.tsx`, `src/siteContent.ts` | Website course, app screens, device family with 3D figures and printed cards, plans; content built from the app's own data |
| `src/NativeApp.tsx`, `src/native.css`, `src/useNativeViewport.ts` | Native home/navigation, root ownership, safe areas and keyboard layout |
| `src/curriculum/types.ts`, `catalog.ts`, `motivation.ts`, `lessons/*.ts` | Reusable content types, canonical catalogue, future recommendation ranking, and individual lesson data |
| `src/lesson.ts`, `src/lessons.ts`, `src/engine.ts` | Compatibility exports and unchanged answer normalization/checking and reducer transitions |
| `src/CurriculumControllers.tsx` | One stable controller component per catalogue entry, shared speech and preferences |
| `src/LessonPanel.tsx`, `src/useLesson.ts`, `src/session.ts` | Shared exercises, hints/feedback and native session persistence |
| `src/NativeLessonSettings.tsx` | Immediate native learning-aid settings |
| `src/firstRun.ts`, `src/useFirstRun.ts` | Validated native welcome/personalization state and safe replay/reset |
| `src/firstRunLesson.ts`, `src/NativeFirstRun.tsx`, `src/firstRun.css` | Guided café content, native welcome/offer UI and scoped styles |
| `src/cyrillic.ts`, `src/cyrillicProgress.ts`, `src/useCyrillicProgress.ts` | Shared alphabet data and independent validated quick-start progress |
| `src/NativeCyrillic.tsx`, `src/NativeSheet.tsx` | Optional quick start and contextual/full-alphabet dialog |
| `src/pronunciation.ts` | Whole-word Latin reading aids, reusing lesson pronunciation and reviewed alphabet/dialogue examples |
| `src/Companion.tsx`, `src/nativeCompanion.ts`, `src/NativeRobot.tsx`, `src/useNativeCompanion.ts` | Simulated robot, semantic reactions, lifecycle and motion |
| `src/speechController.ts`, `src/useSpeech.ts` | Single guarded pronunciation controller and lifecycle cancellation |
| `src/nativeStats.ts`, `src/gems.ts`, `src/statsStorage.ts`, `src/statsSummary.ts`, `src/useNativeStats.ts`, `src/NativeProfile.tsx`, `src/GemsScreen.tsx` | Authoritative local activity, daily/attempt rewards, freezes, gems and profile |
| `src/streak.ts`, `src/StreakScreen.tsx` | Streak page: today's status, weekly-bonus countdown, badges and the month calendar |
| `src/reminders.ts`, `src/reminderScheduler.ts`, `src/notificationDriver.ts`, `src/useReminders.ts`, `src/ReminderScreens.tsx` | Local reminders: the weekly plan, the iOS scheduling and permission, the invitation and Settings → Reminders |
| `ios/App/App/PrivetStorePlugin.swift`, `ios/App/App/Privet.storekit` | StoreKit 2 plugin (products, purchase, entitlements, restore, Manage Subscriptions) and the local test catalogue |
| `src/store.ts`, `src/useSubscription.ts`, `src/subscription.ts` | Checked StoreKit bridge, active-Plus and price rules; Plus state (StoreKit in the app, demo store in the browser) and its saved copy |
| `src/PlusScreen.tsx`, `src/access.ts` | Paywall, active plan and Restore; which lessons are open |
| `src/HomeLessons.tsx`, `src/curriculum/chapters.ts`, `src/lessonArt.ts`, `src/homeOrder.ts`, `src/useHomeReorder.ts` | Home lessons by chapter: Up next card with its scene, rows, Completed and folded chapters; chapters; the eight scenes and lesson colours; order and the glide |
| `src/HelpSettings.tsx`, `public/privacy.html`, `public/support.html`, `public/pages.css` | Settings → Help & privacy; the Privacy Policy and Support pages published with the website |
| `src/bleProtocol.ts`, `src/learningProtocol.ts`, `src/bleTransport.ts` | Unchanged v1 reactions, SET_VOLUME control, companion model from the advertised name, negotiated card frames/limits and capabilities, bounded serialized jobs and lifecycle |
| `src/pocketProtocol.ts`, `src/pocketSync.ts` | Pocket review deck frames (capability bit 32) and the once-per-connection sync with the keychain Mini; deck choice and answer rules live in `src/review.ts`, the XP/streak credit in `src/nativeStats.ts` |
| `src/companionDisplay.ts` | Pure app-owned answer safety and compact display metadata, independent of lesson prose |
| `src/bleDriver.ts`, `src/usePhysicalCompanion.ts` | Installed BLE plugin adapter and app-wide native lifecycle wiring |
| `src/physicalLessonEvents.ts`, `src/PhysicalCompanionSettings.tsx` | Accepted lesson-to-BLE mapping; connection/test UI, companion list and home status |
| `src/CompanionFoundCard.tsx`, `src/Robot3D.tsx`, `src/robotScene.ts` | "Companion found" card with a lazily loaded three.js figure of the desk robot, the keychain Mini or the thermal printer and its wake-up animation |
| `src/figureColours.ts` | Warm white and soft coral palettes for every 3D figure, and each model's usual colour until a device reports its own |
| `src/printerProtocol.ts`, `src/printerTransport.ts`, `src/printerDriver.ts`, `src/usePrinter.ts` | Thermal printer protocol, paced sending with flow control, plugin adapter and app-wide hook (remembered printer, auto-reconnect); see [docs/thermal-printer.md](docs/thermal-printer.md) |
| `src/bleShared.ts`, `src/bleNative.ts` | The BLE plugin's shared state: one initialization, one shared scan with per-device leases, the Bluetooth-enabled fan-out |
| `src/printContent.ts`, `src/printRender.ts`, `src/PrinterScreen.tsx`, `src/PrinterFoundCard.tsx`, `src/foundCards.ts` | Printed card content and canvas drawing; Settings → Printer and the print sheet; "printer found" card |
| `src/oledFaces.ts`, `src/miniFaces.ts`, `src/OledFace.tsx` | Pixel ports of the desk robot's and the Mini's sleeping/CONNECTED/IDLE faces for the figure; flat face without WebGL |
| `firmware/PrivetBLE_Servo_New_Emotions_v2/PrivetBLE_Servo_New_Emotions_v2.ino` | Commands 1–9, separate capability control, fixed-buffer receiver and U8g2 Cyrillic OLED/servo rendering; cards await hardware verification |
| `firmware/PrivetBLE_S3/PrivetBLE_S3.ino` | Same protocol/commands/cards ported to ESP32-S3 N16R8, SH1106 SPI OLED and a pan/tilt head; servos on direct LEDC PWM |
| `firmware/PrivetBLE_S3_v4/PrivetBLE_S3_v4.ino` | S3 sketch plus DFPlayer reaction sounds, SET_VOLUME (level kept in flash) and TTP223 touch reactions |
| `firmware/PrivetBLE_S3_v5/PrivetBLE_S3_v5.ino`, `MotionSense.h` | Current robot firmware: v4 plus MPU6050 pick-up/shake/tip/tilt reactions; detection is host-tested |
| `firmware/PrivetMini_v0.9/PrivetMini_v0.9.ino`, `MiniFaces.h`, `MiniMotion.h`, `MiniButtons.h`, `PocketWords.h`, `PocketDeck.h`, `MiniPower.h`, `MiniSound.h`, `MiniBattery.h` | Keychain companion: XIAO ESP32-S3, 0.96" I2C OLED, MPU6050, two buttons, a passive buzzer and a battery divider; the battery icon (host-tested), same protocol and cards, its own face set (host-tested against the app), buzzer sounds with a volume setting (menu and app), local motion and button reactions, pocket words, the pocket review deck, dimming and deep sleep |
| `firmware/PrivetMini_v0.8/PrivetMini_v0.8.ino` | Previous keychain firmware: the same without the battery icon |
| `firmware/PrivetMini_v0.7/PrivetMini_v0.7.ino` | Earlier keychain firmware: without sound |
| `firmware/PrivetMini_v0.5/PrivetMini_v0.5.ino` | Earlier keychain firmware: screen and BLE only |
| `firmware/sounds/` | Synthesized robot sounds for the DFPlayer SD card and their generator, `generate_sounds.py` |
| `firmware/PrivetBLE_Servo/PrivetBLE_Servo.ino` | Legacy commands-1–4 servo variant: loop-driven pulse gestures, centering and PWM release |
| `firmware/PrivetBLE_Lessons/PrivetBLE_Lessons.ino` | OLED-only baseline with the same BLE protocol |
| `src/*.test.ts`, `scripts/check-shells.mjs` | Focused regressions and rendered browser/native shell checks |
| `src/styles.css`, `src/iphone.css`, `src/gallery.css`, `src/site.css` | Website layout, decorative phone, gallery, the newer site sections, focus/reduced-motion styles |
| `vite.config.ts`, `capacitor.config.ts` | Separate browser/native builds and local Capacitor content |

Answer normalization ignores case, stress accents, surrounding/repeated spaces and terminal punctuation while preserving letters such as й; incorrect words are not accepted through fuzzy matching.

## Verification

Latest local app validation: the full Node test suite, shell checks, web/Pages/native builds, iOS sync and `git diff --check` passed. Isolated Chromium checks at 320×568, 375×667, 390×844 and 430×932 cover lessons, replay, first-time welcome/lesson/offers/replay, Cyrillic reference, letter highlighting and answer concealment, audio-completion safeguards, rewards/Plus and mock BLE navigation. Mouse/touch/keyboard checks also cover repeated sentence words and saved-session restoration. The browser café content is unchanged; current shell checks retain the website layout and demo. An unsigned iOS Simulator build and an unsigned Release device build also passed (compile only). The project owner bought and cancelled Plus on a real iPhone with the Xcode StoreKit test environment; Restore is untested on a device. A font-accurate local U8g2 check confirms every distinct current learning card fits without truncation or overlapping/off-screen lines. The suite also covers negotiated learning-card byte/scalar bounds, transfer deadlines, content-only fallback, cancellation/serialization and exhaustive eight-lesson answer safety, and compiles/runs the actual portable C++ firmware receiver. These are local automated checks with fake BLE/speech, not real-device, real-audio or GitHub CI verification.

The project owner reports real-iPhone discovery/connection/ACKs, disconnect/reconnect, navigation continuity, commands 1–4, lock/background retention and servo movement, and the v4 reaction sounds on the real robot. New states, learning cards, the volume setting, touch and motion still need hardware validation. PrivetBLE_S3_v5 compiles for ESP32S3 Dev Module (Arduino-ESP32 3.3.12); `npm test` also compiles and runs its motion detector and the S3 servo motion on the host. PrivetMini_v0.5, v0.6, v0.8 and v0.9 compile for XIAO_ESP32S3 (Arduino-ESP32 3.3.12); `npm test` compiles v0.6's `MiniFaces.h`, `MiniMotion.h`, `MiniButtons.h` and `PocketWords.h` on the host and checks the app draws the same Mini faces. The Mini's faces, cards, motion, buttons and pocket words, and choosing between two companions in settings, still need hardware validation. After integrating the separate editorial branch, rerun exhaustive safety tests against the final lesson content. No exact device/software versions, timing, range or endurance results were supplied. Earlier milestone checks are historical; the current [protocol checklist](docs/companion-ble.md#verification) distinguishes remaining tests.

```sh
npm test
npx tsc -b
npm run test:shells
npm run test:interactions
npm run build
npm run build:pages
npm run build:native
npx cap sync ios
git diff --check
```

## Next steps and limits

1. Run longer lock/background sessions and fault tests: out of range, ESP32 power loss while locked, Bluetooth toggling, delayed notifications and force-quit behavior. These remain unverified; see [the hardware checklist](docs/companion-ble.md#remaining-hardware-tests).
2. Validate keyboard/safe areas/accessibility on intended iPhones and review Russian content/pronunciation help with an educator; gather learner feedback before further expansion or claiming learning effectiveness.
3. Develop the enclosure/mount, validate the servo travel and power under the actual screen load, then evaluate buttons and battery design. The current servo sketch uses GPIO25, 1300–1700 µs targets and a 1500 µs center; these are commanded pulses, not measured angles or guarantees of safe mechanical travel.
4. Validate the new learning-card firmware on hardware. Unbounded arbitrary text, BLE audio and stronger authenticated ownership/pairing remain future features; servo movement is chosen locally by firmware, not sent as raw angles/pulses. Automatic fault recovery and process-termination restoration are also unimplemented.
5. Run a learner pilot. The current app does not collect feedback remotely.
6. Finish the App Store setup: Paid Apps agreement, the two subscription products in App Store Connect, a TestFlight build, store listing and review notes. The App Privacy answer is “Data Not Collected”; update `public/privacy.html` first if that ever changes.

## GitHub Pages

The [Pages workflow](.github/workflows/pages.yml) tests, builds and deploys `main` to https://privet.algordeev.com/ when pushed, or through workflow dispatch. The repository Pages source must be **GitHub Actions**. This documentation update does not commit, push or deploy anything.

`npm run build:pages` builds for the site root, since the site is served from its own subdomain (privet.algordeev.com). `npm run build` uses the root path for local previews/other hosting. Browser typography uses DM Sans/Manrope from Google Fonts with system fallbacks; native uses local system fonts. The website, including the simulated companion, works without real BLE hardware or paid services.
