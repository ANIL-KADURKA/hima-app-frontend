import { withGradleProperties, type ConfigPlugin } from 'expo/config-plugins';

const withAndroidUniquePackageNames: ConfigPlugin = (config) =>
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

export default withAndroidUniquePackageNames;
