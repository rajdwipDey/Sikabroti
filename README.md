# Sikabroti – Teaching Portal (React Native / Expo)

A mobile teaching portal built with **Expo SDK 58 · React Native 0.88 · React 19 · TypeScript**.

## Features

| Section | What it does |
|---|---|
| **Student login** | Sign up and sign in with **email ID** + password (email is case-insensitive), optional mobile number and class, show/hide password, Bengali & English, profile page (edit name/mobile/class), sign out from the menu or profile. Each student has their own enrollments, purchases and progress. Demo student (development builds, created with `npm run seed -- --demo` in the backend): `student@demo.com` / `student123` |
| **Home** | Dashboard: enrolled counts, upcoming/live classes for your batches, "continue watching" |
| **Courses** | Browse & search courses, filter by subject, syllabus, price, buy or enroll free, "My Learning" |
| **Batches** | Batch list (schedule, timing, mode, seats left, ongoing/starting soon), join batch, class timetable |
| **Document purchase** | Store of notes, e-books, question banks, test series; checkout with coupons (`LEARN10`, `STUDENT20`), GST and **Razorpay** (UPI, cards, net banking); "My Library" to open/download purchased PDFs |
| **Online classes** | Upcoming/Completed, grouped by day, live countdown, "LIVE NOW" status, join via Zoom/Meet link (unlocks 10 min before start), reminders, attendance mark |
| **Recordings** | Lectures unlocked by course/batch enrollment, subject filter, search, bookmarks, video player (expo-video) with ±10s, 0.75×–2× speed, picture-in-picture, auto-resume from last position, watch progress, timestamped notes, "Up next" |

Courses, batches, documents, live classes, recordings, student accounts, enrollments and purchases come from the **Sikkhabroti backend** (`../sikkhabroti_backend`, MongoDB). Bookmarks, watch progress and class reminders are saved on the device with AsyncStorage.

## Run

Start the backend first (`npm run dev` in `../sikkhabroti_backend`, port 4000). In development the app finds it on the same computer that runs Expo, so Expo Go on a phone on the same Wi-Fi works too (allow port 4000 through the Windows firewall). To use another server, set `EXPO_PUBLIC_API_URL` in `.env`, e.g. `EXPO_PUBLIC_API_URL=https://api.example.com`.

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
  api/          client.ts – backend address and fetch helper
  context/      AuthContext (accounts), DataContext (catalogue from the API), AppContext (enrollments + on-device state)
  data/         types.ts, classStatus.ts
```

## Going to production

- "Forgot password" only shows a message: add email verification and a real password reset on the backend.
- Payments use Razorpay (`src/payments/`). The backend sets the price and creates the order; the app opens Razorpay Checkout (`react-native-razorpay` on phones, checkout.js on web) and sends the signed result to `/api/payments/verify`, which unlocks the item on the student's account. A Razorpay webhook unlocks it too if the app is closed right after paying. The app holds no Razorpay secret: the key ID comes from the server with each order. Setup (keys and webhook) is in the backend README under "Payments (Razorpay)". Razorpay's native SDK isn't in Expo Go: use a development or release build.
- Paid content links (PDF URLs, meeting links, video links) are currently sent to everyone; the server should only reveal them to students who bought the item.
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
