# Verification, next steps and limits

## Latest checks

Latest local app validation: the full Node test suite, shell checks, web/Pages/native builds, iOS sync and `git diff --check` passed. Isolated Chromium checks at 320×568, 375×667, 390×844 and 430×932 cover lessons, replay, first-time welcome/lesson/offers/replay, Cyrillic reference, letter highlighting and answer concealment, audio-completion safeguards, rewards/Plus and mock BLE navigation. Mouse/touch/keyboard checks also cover repeated sentence words and saved-session restoration. The browser café content is unchanged; current shell checks retain the website layout and demo. An unsigned iOS Simulator build and an unsigned Release device build also passed (compile only). The project owner bought and cancelled Plus on a real iPhone with the Xcode StoreKit test environment; Restore is untested on a device. A font-accurate local U8g2 check confirms every distinct current learning card fits without truncation or overlapping/off-screen lines. The suite also covers negotiated learning-card byte/scalar bounds, transfer deadlines, content-only fallback, cancellation/serialization and exhaustive eight-lesson answer safety, and compiles/runs the actual portable C++ firmware receiver. These are local automated checks with fake BLE/speech, not real-device, real-audio or GitHub CI verification.

The project owner reports real-iPhone discovery/connection/ACKs, disconnect/reconnect, navigation continuity, commands 1–4, lock/background retention and servo movement, and the v4 reaction sounds on the real robot. New states, learning cards, the volume setting, touch and motion still need hardware validation. PrivetBLE_S3_v5 compiles for ESP32S3 Dev Module (Arduino-ESP32 3.3.12); `npm test` also compiles and runs its motion detector and the S3 servo motion on the host. PrivetMini_v0.5, v0.6, v0.8 and v0.9 compile for XIAO_ESP32S3 (Arduino-ESP32 3.3.12); `npm test` compiles v0.6's `MiniFaces.h`, `MiniMotion.h`, `MiniButtons.h` and `PocketWords.h` on the host and checks the app draws the same Mini faces. The Mini's faces, cards, motion, buttons and pocket words, and choosing between two companions in settings, still need hardware validation. After integrating the separate editorial branch, rerun exhaustive safety tests against the final lesson content. No exact device/software versions, timing, range or endurance results were supplied. Earlier milestone checks are historical; the current [protocol checklist](companion-ble.md#verification) distinguishes remaining tests.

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

1. Run longer lock/background sessions and fault tests: out of range, ESP32 power loss while locked, Bluetooth toggling, delayed notifications and force-quit behavior. These remain unverified; see [the hardware checklist](companion-ble.md#remaining-hardware-tests).
2. Validate keyboard/safe areas/accessibility on intended iPhones and review Russian content/pronunciation help with an educator; gather learner feedback before further expansion or claiming learning effectiveness.
3. Develop the enclosure/mount, validate the servo travel and power under the actual screen load, then evaluate buttons and battery design. The current servo sketch uses GPIO25, 1300–1700 µs targets and a 1500 µs center; these are commanded pulses, not measured angles or guarantees of safe mechanical travel.
4. Validate the new learning-card firmware on hardware. Unbounded arbitrary text, BLE audio and stronger authenticated ownership/pairing remain future features; servo movement is chosen locally by firmware, not sent as raw angles/pulses. Automatic fault recovery and process-termination restoration are also unimplemented.
5. Run a learner pilot. The current app does not collect feedback remotely.
6. Finish the App Store setup: Paid Apps agreement, the two subscription products in App Store Connect, a TestFlight build, store listing and review notes. The App Privacy answer is “Data Not Collected”; update `public/privacy.html` first if that ever changes.

---

[← Back to the README](../README.md)
