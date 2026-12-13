const { withGradleProperties } = require('expo/config-plugins');

/** @type {import('expo/config-plugins').ConfigPlugin} */
const withAndroidUniquePackageNames = (config) =>
  withGradleProperties(config, (config) => {
    const key = 'android.uniquePackageNames';
    const property = config.modResults.find((item) => item.type === 'property' && item.key === key);

    if (property) {
      property.value = 'false';
    } else {
      config.modResults.push({ type: 'property', key, value: 'false' });
    }

    return config;
  });

module.exports = withAndroidUniquePackageNames;
