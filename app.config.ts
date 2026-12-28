import type { ExpoConfig } from 'expo/config';

const APP_IDENTITY = {
  nativeApplicationId: 'com.hima.callingpoc',
} as const;

const config: ExpoConfig = {
  name: 'KANYA',
  slug: 'hima-app-frontend',
  owner: 'anil_kadurka_07',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/kanya-icon.png',
  userInterfaceStyle: 'light',
  ios: {
    supportsTablet: true,
    bundleIdentifier: APP_IDENTITY.nativeApplicationId,
    googleServicesFile: process.env.GOOGLE_SERVICES_PLIST ?? './GoogleService-Info.plist',
    infoPlist: {
      NSCameraUsageDescription: 'Camera access is used for video calls and profile photos.',
      NSMicrophoneUsageDescription: 'Microphone access is used for audio and video calls.',
    },
  },
  android: {
    package: APP_IDENTITY.nativeApplicationId,
    googleServicesFile: process.env.GOOGLE_SERVICES_JSON ?? './google-services.json',
    permissions: [
      'android.permission.CAMERA',
      'android.permission.RECORD_AUDIO',
      'android.permission.MODIFY_AUDIO_SETTINGS',
    ],
    adaptiveIcon: {
      backgroundColor: '#EA0755',
      foregroundImage: './assets/kanya-adaptive-icon.png',
      monochromeImage: './assets/kanya-adaptive-icon.png',
    },
    predictiveBackGestureEnabled: false,
  },
  web: {
    favicon: './assets/kanya-favicon.png',
  },
  plugins: [
    './plugins/withAndroidUniquePackageNames.js',
    './plugins/withAndroidDynamicFeaturePoc',
    './plugins/withCashfreeAndroidCompileSdk.js',
    [
      'expo-build-properties',
      {
        android: {
          compileSdkVersion: 37,
          kotlinVersion: '2.4.0',
          extraMavenRepos: ['https://download.agora.io/maven/'],
        },
      },
    ],
    'expo-router',
    [
      'expo-media-library',
      {
        photosPermission: 'Allow KANYA to save payment receipts to your device.',
        savePhotosPermission: 'Allow KANYA to save payment receipts to your device.',
      },
    ],
    'expo-sharing',
    'expo-status-bar',
    [
      'expo-splash-screen',
      {
        backgroundColor: '#EA0755',
        image: './assets/kanya-native-splash.png',
        imageWidth: 256,
        resizeMode: 'contain',
        dark: {
          backgroundColor: '#EA0755',
          image: './assets/kanya-native-splash.png',
        },
      },
    ],
    './plugins/withKanyaAndroidSplash.js',
    [
      'expo-image-picker',
      {
        photosPermission: 'Allow KANYA to choose a photo for your profile.',
        cameraPermission: 'Allow KANYA to use your camera for video calls and profile photos.',
        microphonePermission: 'Allow KANYA to use your microphone for audio and video calls.',
      },
    ],
    'expo-secure-store',
    '@react-native-firebase/app',
    '@react-native-google-signin/google-signin',
  ],
  scheme: 'hima-app-frontend',
  experiments: {
    typedRoutes: true,
  },
  extra: {
    eas: {
      projectId: '70e05ac8-5cc3-444d-85a1-573a643aceb8',
    },
  },
};

export default config;
