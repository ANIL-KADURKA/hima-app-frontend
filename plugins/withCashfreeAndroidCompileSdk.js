const { withProjectBuildGradle } = require('expo/config-plugins');

const CASHFREE_COMPILE_SDK_OVERRIDE = `
subprojects { subproject ->
  if (subproject.name == 'react-native-cashfree-pg-sdk') {
    subproject.afterEvaluate {
      subproject.android.compileSdk = 37
    }
  }
}
`;

module.exports = function withCashfreeAndroidCompileSdk(config) {
  return withProjectBuildGradle(config, (projectConfig) => {
    if (
      !projectConfig.modResults.contents.includes(
        "subproject.name == 'react-native-cashfree-pg-sdk'",
      )
    ) {
      projectConfig.modResults.contents += CASHFREE_COMPILE_SDK_OVERRIDE;
    }
    return projectConfig;
  });
};
