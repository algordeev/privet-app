# The website

## Sections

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

What the page says about lessons, prices, gem rules and devices comes from `src/siteContent.ts`, which reads the app's catalogue, `subscription.ts` and `GEM_RULES`, so the site can't drift from the app (`src/siteContent.test.ts` checks it). The app screenshots in `public/images/screens/` (and the README's in `docs/images/`) come from `npm run capture:screens` ([scripts/capture-screens.mjs](../scripts/capture-screens.mjs)): it sets up a learner with the app's own state code, opens the native browser preview (`?native=1`) at 390×844 in headless Chrome with stress marks off (Chromium places the combining accent beside the vowel), and saves 600 px WebP. Pass screen names to redo only some, e.g. `npm run capture:screens -- home streak`. Sections fade in once as they scroll into view; with reduced motion everything is shown at once and the ticker, printer feed and autoplay stop.

## GitHub Pages

The [Pages workflow](../.github/workflows/pages.yml) tests, builds and deploys `main` to https://privet.algordeev.com/ when pushed, or through workflow dispatch. The repository Pages source must be **GitHub Actions**. This documentation update does not commit, push or deploy anything.

`npm run build:pages` builds for the site root, since the site is served from its own subdomain (privet.algordeev.com). `npm run build` uses the root path for local previews/other hosting. Browser typography uses DM Sans/Manrope from Google Fonts with system fallbacks; native uses local system fonts. The website, including the simulated companion, works without real BLE hardware or paid services.

---

[← Back to the README](../README.md)
