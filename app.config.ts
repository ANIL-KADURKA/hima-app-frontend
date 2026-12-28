import type { ExpoConfig } from 'expo/config';

const APP_IDENTITY = {
  nativeApplicationId: 'com.hima.callingpoc',
} as const;

const config: ExpoConfig = {
  name: 'hima-app-frontend',
  slug: 'hima-app-frontend',
  owner: 'anil_kadurka_07',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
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
      backgroundColor: '#F00087',
      foregroundImage: './assets/android-icon-foreground.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
  },
  web: {
    favicon: './assets/favicon.png',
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
        photosPermission: 'Allow HIMA to save payment receipts to your device.',
        savePhotosPermission: 'Allow HIMA to save payment receipts to your device.',
      },
    ],
    'expo-sharing',
    'expo-status-bar',
    [
      'expo-splash-screen',
      {
        backgroundColor: '#F00087',
        image: './assets/hima-splash-logo.png',
        imageWidth: 160,
        resizeMode: 'contain',
        dark: {
          backgroundColor: '#F00087',
          image: './assets/hima-splash-logo.png',
        },
      },
    ],
    [
      'expo-image-picker',
      {
        photosPermission: 'Allow HIMA to choose a photo for your profile.',
        cameraPermission: 'Allow HIMA to use your camera for video calls and profile photos.',
        microphonePermission: 'Allow HIMA to use your microphone for audio and video calls.',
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
