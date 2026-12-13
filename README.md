# Hima frontend

The Hima frontend is a React Native application built with Expo, TypeScript, and Expo Router.

## Requirements

- Node.js 22 or newer
- Corepack, included with Node.js

## Getting started

Enable the pinned pnpm version and install dependencies:

```sh
corepack enable
pnpm install
```

Copy `.env.example` to `.env` when adding local environment values. Expo automatically loads
variables prefixed with `EXPO_PUBLIC_`; do not put secrets in client-side environment variables.

## Phone authentication setup

Phone OTP uses native React Native Firebase Auth and the backend Firebase token-exchange endpoint.
Copy `google-services.json.example` to `google-services.json` and
`GoogleService-Info.plist.example` to `GoogleService-Info.plist`, then replace them with the matching
files downloaded from Firebase Console. The Android package and iOS bundle identifier both come
from `APP_IDENTITY.nativeApplicationId` in `app.config.ts`. To use another Firebase project, add
Android and iOS apps to that project using this application ID and download each platform's matching
config file. A Firebase project can serve multiple app IDs; do not use a config file registered to a
different package or bundle ID. Enable Phone as a sign-in provider and configure Android SHA
fingerprints and iOS APNs for production phone verification. The real Firebase config files are
intentionally ignored by Git.

Set `EXPO_PUBLIC_API_URL` to the backend `/api/v1` URL. The example uses a localhost URL; for the Android emulator use
`http://10.0.2.2:8000/api/v1`. For a physical device, use the development machine's LAN address
and ensure the backend listens on that interface.

Firebase Auth requires a native development build; it does not run in Expo Go. After replacing the
Firebase files, regenerate/rebuild the native app with the Expo config plugins applied (for example,
`pnpm exec expo prebuild` followed by `pnpm exec expo run:android` or `pnpm exec expo run:ios`).
Preserve any local native project changes when regenerating. The OTP route obtains a Firebase ID
token, exchanges it for HIMA session tokens, and stores the session in SecureStore.

## Google Sign-In setup

In Firebase Console, enable Google in Authentication sign-in providers. For Android, add the
SHA-1 fingerprint of the key signing the installed app to the Firebase Android app
(`com.hima.callingpoc`); include the debug keystore fingerprint when testing a debug build. Create
or verify the Android OAuth client for this package and SHA-1, then download a fresh
`google-services.json`. It should include the Android OAuth client and a Web OAuth client for the
same Firebase project. Update both `google-services.json` and `android/app/google-services.json`.

Set `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` to that Web application client ID. For iOS, also create an
iOS OAuth client and set `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` to its client ID. Set the backend
`GOOGLE_CLIENT_ID` environment variable to the same Web application client ID; the backend verifies
the Google ID token against this audience.

Google Sign-In also requires a native development build. Rebuild after changing OAuth or Firebase
configuration. The app obtains a Google ID token and exchanges it with
`POST /api/v1/auth/google/`; the resulting HIMA session is stored in SecureStore.

## Agora chat and calling

The app uses the backend conversation/message APIs for durable chat history and Agora RTM for live
message updates. iOS calls continue to use the linked React Native Agora RTC SDK. Android selects
the call provider at build time with `EXPO_PUBLIC_CALL_PROVIDER=agora` (the default) or
`EXPO_PUBLIC_CALL_PROVIDER=daily`. Configure the backend with
`AGORA_APP_CERTIFICATE` and an Agora App ID through
`PUT /api/v1/communications/admin/providers/agora/config/`. Keep the Agora chat, audio, and video
provider routes enabled for the deployment environment. The App ID and short-lived provider tokens
are fetched from the authenticated backend; do not put the certificate in the app or an
`EXPO_PUBLIC_` variable.

On Android, `react-native-agora` remains linked for iOS but is excluded from Android autolinking.
Agora RTC 4.6.4 is packaged in the on-demand `feature_agora_rtc` module and uses its native Java
API; Agora RTM remains in the base app. The Android call screen is a feature-owned native Activity.
This keeps Agora RTC native libraries out of the initial base installation, but replaces the
React-Native Agora call view on Android. Both platforms require a custom native build (not Expo Go).
After changing provider environment variables or native dependencies, regenerate and rebuild:

```sh
EXPO_PUBLIC_CALL_PROVIDER=agora \
pnpm exec expo prebuild
pnpm android
```

For Daily's Android POC, set `EXPO_PUBLIC_CALL_PROVIDER=daily` and
`EXPO_PUBLIC_DAILY_ROOM_URL=https://...` before building. The room URL is public client configuration,
not a secret. The Daily path reuses the on-demand Daily feature and its native call screen, but uses
one build-configured public room rather than a per-call room/token from Django. It is for controlled
testing only; do not use it for private or production calls. The backend still tracks HIMA call
lifecycle, while provider credentials are not used by this Daily POC path.

Play Feature Delivery works only for Play-installed app bundles. A sideloaded APK or development
client cannot prove on-demand installation. Agora RTC and Daily are separate on-demand modules;
Agora RTM remains in base. The Android DFD migration has not been validated on a connected device
or through a Play internal track yet.

On macOS, use `pnpm ios` to build and run the iOS app. Incoming call invitations are polled while
the app is active; background/terminated-app call notifications require a separate push-notification
integration.

## Android Daily dynamic-feature experiment

The Android DFD screen can install `feature_daily` on demand and open a native Daily call screen
with video and in-call messages. The base app contains only the React Native/Play Feature Delivery
bridge; `co.daily:client` is declared in the feature module, not the base app. This experiment uses
Daily's native Android SDK rather than its React Native SDK or Expo config plugin, so Daily's native
libraries are not autolinked into the base module. It is Android-only and requires a new native
build. Daily's native SDK references the C++ shared runtime; the feature uses the matching shared
runtime already packaged in the base app rather than embedding a conflicting second copy.

Enter an HTTPS public Daily room URL on the DFD screen, install the Daily feature, then open the
call. Camera and microphone permission are requested when the call screen opens. This POC does not
request meeting tokens for private rooms and does not keep calls running in the background.

Daily's in-call `sendAppMessage` is not a persistent chat service: messages are limited to 4 KB,
are delivered only to participants currently in the room, and are not stored or replayed to later
joiners. Use HIMA's backend-backed conversation APIs for durable chat history.

To regenerate and build the Android bundle, point `GOOGLE_SERVICES_JSON` at the matching Firebase
config file and run:

```sh
GOOGLE_SERVICES_JSON=/path/to/google-services.json pnpm exec expo prebuild --platform android
cd android
./gradlew :app:bundleRelease
```

The generated release currently uses the debug signing config. Configure a Play upload key before
uploading to Play Console; on-demand installation must be tested from a Play-installed bundle, not
a sideloaded APK.

## EAS cloud builds

The `eas.json` profiles support:

- `development`: internal Android APK with the Expo development client; start Metro to use it.
- `preview`: standalone internal Android APK for device testing.
- `production`: store-ready Android App Bundle or iOS archive.

Link this app to your Expo account once from this directory:

```sh
pnpm dlx eas-cli@latest login
pnpm dlx eas-cli@latest build:configure
```

Follow the prompts to create or select the Expo project. EAS CLI will add the project ID to the app
configuration only for static app configs. This project uses a dynamic `app.config.ts`, so set the
`owner` and `extra.eas.projectId` values shown by the CLI in that file and keep them in source
control. The current EAS project is already linked in `app.config.ts`.

In the Expo project dashboard, add environment variables for `development`, `preview`, and
`production` as appropriate:

- `EXPO_PUBLIC_API_URL`: publicly reachable backend `/api/v1` URL for that environment.
- `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`: Firebase/Google web OAuth client ID.
- `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`: iOS OAuth client ID, if building for iOS.
- `GOOGLE_SERVICES_JSON`: secret file variable containing the Firebase Android
  `google-services.json`.
- `GOOGLE_SERVICES_PLIST`: secret file variable containing the Firebase iOS
  `GoogleService-Info.plist`.

The app config uses the EAS file variables when present and falls back to local Firebase files for
local builds. Do not commit the real Firebase files or put the Agora certificate in EAS/frontend
variables; the Agora certificate belongs only in the backend environment. Calls also require that
backend's Agora App ID and audio/video routes to be configured.

Build an installable Android test APK with:

```sh
pnpm dlx eas-cli@latest build --platform android --profile preview
```

For active development with USB or a local device, build the development client and run Metro:

```sh
pnpm dlx eas-cli@latest build --platform android --profile development
pnpm exec expo start --dev-client
```

Install the downloaded APK on two devices to test a call between two accounts. EAS can also build
for iOS, but device distribution requires Apple signing credentials and an Apple Developer account.

Start the Expo development server:

```sh
pnpm start
```

Use `pnpm android`, `pnpm ios`, or `pnpm web` to open a platform-specific target.

## Quality checks

| Command             | Purpose                                               |
| ------------------- | ----------------------------------------------------- |
| `pnpm lint`         | Check ESLint rules                                    |
| `pnpm lint:fix`     | Automatically fix ESLint issues                       |
| `pnpm typecheck`    | Run TypeScript without emitting build output          |
| `pnpm format`       | Format supported files with Prettier                  |
| `pnpm format:check` | Check Prettier formatting without changing files      |
| `pnpm check`        | Run TypeScript, ESLint, and formatting checks         |
| `pnpm expo:doctor`  | Check the Expo project configuration and dependencies |

Husky runs lint-staged on staged files before commits and the full `pnpm check` suite before pushes.
GitHub Actions runs the checks and Expo Doctor for pushes and pull requests.

## Project structure

```text
src/
  app/
    _layout.tsx   # Root Expo Router layout
    index.tsx     # Initial route
.vscode/          # Shared editor settings and extension recommendations
.github/
  workflows/      # CI quality checks
```
