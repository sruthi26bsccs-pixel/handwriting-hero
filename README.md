# Handwriting Hero

A calm, child-friendly handwriting practice app built with **React Native + Expo** for **Android tablets and phones** (with optional browser preview for quick development).

> **Standalone & Educational Only:** This folder contains only the Handwriting Hero educational app. It does not include any background monitoring or keylogger code.

---

## Features Implemented

1. **Child-Friendly Auth & Profiles**
   - Welcome, Login, and Register screens with inline validation
   - Offline local user profiles stored via `AsyncStorage` (session persists across restarts)
   - *Note:* Prototype local authentication is **not** secure production authentication
2. **Child Dashboard**
   - Personalised greeting, live daily practice goal & stars, quick actions, and Parent / Teacher Area
3. **Practice Setup & Interactive Writing Canvas**
   - Uppercase (`A–Z`), lowercase (`a–z`), digits (`0–9`), and short words across 3 difficulty levels
   - Responsive SVG canvas supporting finger and stylus input (`Undo`, `Clear`, `Check Writing`)
   - Toggle between **Trace Guide** (faint letter, numbered green start dots, direction arrows) and **Write Alone**
   - Automatically locks page scrolling while drawing
4. **Letter Formation Analysis** (`src/analysis/letterFormationAnalysis.js`)
   - Compares normalized user strokes against letter/digit templates for shape accuracy, coverage, stroke count, start position, and reversed direction
5. **Spacing Analysis** (`src/analysis/spacingAnalysis.js`)
   - Groups strokes into letter clusters for short words and identifies balanced, tight, wide, or inconsistent gaps (never guesses a score for single letters or unclear samples)
6. **Stylus Pressure Analysis** (`src/analysis/pressureAnalysis.js`)
   - Analyses real `force` / `pressure` readings when supplied by compatible stylus hardware
   - Gracefully marks the feature as unsupported when hardware does not supply pressure — **never invents readings**
7. **Gentle Feedback & Attempt Review**
   - Encouraging summary highlighting what went well plus 1–2 calm tips
8. **Personalised Worksheets** (`src/analysis/worksheetGenerator.js`)
   - Dynamically generates tracing, direction-arrow, spacing, and (only when supported) pressure worksheets based on each child's own saved attempts
9. **Progress Charts, Practice History & Parent/Teacher View**
   - Weekly practice bar chart, recent formation trend bars, practised letters, tappable attempt history review, and Parent/Teacher summary with strict per-child isolation

---

## Which Folder to Open in VS Code

Open **this exact folder** in VS Code:
```text
Handwriting-Hero
```
(Full path: `c:\Users\~ ADMIN~KING ~\OneDrive\Desktop\mobile app\Handwriting-Hero`)

---

## Running Locally on Windows

Because Windows PowerShell blocks `npm.ps1` by default on many machines, use `npm.cmd` and `npx.cmd`:

```powershell
cd Handwriting-Hero
npm.cmd install
npm.cmd test
npx.cmd expo start --web
```

To preview on an Android tablet or phone on the same Wi-Fi, install **Expo Go** from Google Play and run:
```powershell
npx.cmd expo start
```

---

## Building an Installable Android APK on Windows

### Option A — Cloud Build with EAS (Recommended, no Android Studio required)
1. Create a free Expo account at https://expo.dev
2. Log in and trigger the APK preview build configured in `eas.json`:
   ```powershell
   npx.cmd eas-cli login
   npx.cmd eas-cli build -p android --profile preview
   ```
3. When finished, Expo prints a direct download link for the installable `.apk` file. Download it to your Android tablet/phone and install it.

### Option B — Local Build (Requires Android Studio + Android SDK + Java 17)
```powershell
npx.cmd expo prebuild --platform android
cd android
.\gradlew.bat assembleRelease
```
The release APK will be generated at:
`android\app\build\outputs\apk\release\app-release.apk`

---

## Preparing for GitHub (Do Not Push Until Ready)

This folder includes a clean `.gitignore` (excludes `node_modules/`, `.expo/`, `android/`, `ios/`, `*.apk`, secrets).

When you are ready to upload **only** Handwriting Hero to your own GitHub repository:
```powershell
cd Handwriting-Hero
git init
git add .
git commit -m "feat: initial standalone Handwriting Hero app"
git remote add origin https://github.com/<your-username>/<your-repo>.git
git branch -M main
git push -u origin main
```

---

## Known Limitations & Hardware Notes

- **Stylus Pressure:** Most web browsers (mouse/touch) and budget Android tablets do not expose real stylus pressure events. In those cases, Handwriting Hero displays **"Not supported on device"** and lets practice continue normally without inventing values.
- **Word Formation:** Single-letter formation scoring applies to individual letters (`A–Z`, `a–z`) and digits (`0–9`). Multi-letter words are evaluated for spacing and completion rather than individual glyph outlines.
- **Local Prototype Auth:** Profiles and practice records stay strictly on-device in `AsyncStorage` without a cloud backend. Guidance scores are educational support, not a medical or developmental diagnosis.
