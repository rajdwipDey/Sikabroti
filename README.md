# Sikabroti – Teaching Portal (React Native / Expo)

A mobile teaching portal built with **Expo SDK 58 · React Native 0.88 · React 19 · TypeScript**.

## Features

| Section | What it does |
|---|---|
| **Student login** | Sign up and sign in with **email ID** + password (email is case-insensitive), optional mobile number and class, show/hide password, Bengali & English, profile page (edit name/mobile/class), sign out from the menu or profile. Each student has their own enrollments, purchases and progress. Demo student: `student@demo.com` / `student123` |
| **Home** | Dashboard: enrolled counts, upcoming/live classes for your batches, "continue watching" |
| **Courses** | Browse & search courses, filter by subject, syllabus, price, buy or enroll free, "My Learning" |
| **Batches** | Batch list (schedule, timing, mode, seats left, ongoing/starting soon), join batch, class timetable |
| **Document purchase** | Store of notes, e-books, question banks, test series; checkout with coupons (`LEARN10`, `STUDENT20`), GST, payment method; "My Library" to open/download purchased PDFs |
| **Online classes** | Upcoming/Completed, grouped by day, live countdown, "LIVE NOW" status, join via Zoom/Meet link (unlocks 10 min before start), reminders, attendance mark |
| **Recordings** | Lectures unlocked by course/batch enrollment, subject filter, search, bookmarks, video player (expo-video) with ±10s, 0.75×–2× speed, picture-in-picture, auto-resume from last position, watch progress, timestamped notes, "Up next" |

State (enrollments, purchases, bookmarks, watch progress, reminders) is saved on-device with AsyncStorage.

## Run

```bash
npm install
npx expo start        # scan the QR code with Expo Go, or press a / i for emulator
npx expo run:android  # native dev build (expo-video PiP works best in a dev build)
npx expo run:ios
```

## Project structure

```
App.tsx
src/
  navigation/   bottom tabs + stack (RootNavigator.tsx, types.ts)
  screens/      Home, Courses, CourseDetail, BatchDetail, LiveClasses, LiveRoom,
                Recordings, Player, Documents, DocumentDetail, Checkout
  components/   shared UI (Card, Button, Badge, Segmented, Chips, SearchBar…)
  context/      AppContext – persisted app state
  data/         types.ts + mockData.ts (replace with your API)
```

## Going to production

- **Student accounts are stored on the phone only** (`src/context/AuthContext.tsx`, passwords as salted SHA-256 hashes). A student who signs up on one phone can't sign in on another, and "Forgot password" only shows a message. Before release, connect `login` / `signup` / `updateProfile` to your server (e.g. Firebase Auth or your own API, with email verification and a real password reset) — the screens don't need to change — and remove the demo account.

- Replace `src/data/mockData.ts` with API calls to your backend.
- `CheckoutScreen` simulates payment — plug in Razorpay/Stripe and verify payments server-side.
- Add teacher/admin login and push notifications (`expo-notifications`) for class reminders.
- Serve recordings via signed/HLS URLs to protect paid content.

## Building an installable app

### Option A – Expo cloud build (easiest, no Android Studio needed)

```bash
npm install -g eas-cli
eas login                                   # free Expo account
eas build -p android --profile preview      # → downloadable .apk (install directly on phones)
eas build -p android --profile production   # → .aab for Google Play
eas build -p ios --profile production       # → iOS build (needs Apple Developer account)
```

### Option B – Local APK build (needs JDK 17 + Android SDK)

```bash
npx expo prebuild --platform android
cd android
./gradlew assembleRelease
# APK: android/app/build/outputs/apk/release/app-release.apk
```

The release build is signed with the debug key by default; create your own keystore before publishing to the Play Store.
