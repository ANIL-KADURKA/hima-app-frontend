const { copyFile, mkdir } = require('node:fs/promises');
const path = require('node:path');

const { XML, withFinalizedMod } = require('expo/config-plugins');

const drawable = 'splashscreen_logo.xml';
const durationAttribute = 'android:windowSplashScreenAnimationDuration';

module.exports = function withKanyaAndroidSplash(config) {
  return withFinalizedMod(config, [
    'android',
    async (mod) => {
      const resources = path.join(mod.modRequest.platformProjectRoot, 'app/src/main/res');
      const source = require.resolve('./android/splash/splashscreen_logo.xml');

      // The any-density vector takes priority over Expo's PNG on Android 12 and later.
      for (const qualifier of ['drawable-anydpi-v31', 'drawable-night-anydpi-v31']) {
        const directory = path.join(resources, qualifier);
        await mkdir(directory, { recursive: true });
        await copyFile(source, path.join(directory, drawable));
      }

      // Expo generates the splash theme before this finalized mod runs.
      const stylesPath = path.join(resources, 'values/styles.xml');
      const styles = await XML.readXMLAsync({ path: stylesPath });
      const splash = styles.resources.style.find(
        (style) => style.$.name === 'Theme.App.SplashScreen',
      );
      if (!splash) throw new Error('The Expo Android splash theme is missing.');

      splash.item = [
        ...splash.item.filter((item) => item.$.name !== durationAttribute),
        { $: { name: durationAttribute }, _: '440' },
      ];
      await XML.writeXMLAsync({ path: stylesPath, xml: styles });
      return mod;
    },
  ]);
};
