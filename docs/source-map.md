# Source map

Which file is responsible for what.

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
| `src/nativeStats.ts`, `src/gems.ts`, `src/statsStorage.ts`, `src/statsSummary.ts`, `src/useNativeStats.ts`, `src/NativeProfile.tsx`, `src/ProfileParts.tsx`, `src/WordsScreen.tsx`, `src/knownWords.ts`, `src/profileLines.ts`, `src/profileSky.css`, `src/GemsScreen.tsx` | Authoritative local activity, daily/attempt rewards, freezes, gems and profile |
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
| `src/printerProtocol.ts`, `src/printerTransport.ts`, `src/printerDriver.ts`, `src/usePrinter.ts` | Thermal printer protocol, paced sending with flow control, plugin adapter and app-wide hook (remembered printer, auto-reconnect); see [docs/thermal-printer.md](thermal-printer.md) |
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

---

[← Back to the README](../README.md)
