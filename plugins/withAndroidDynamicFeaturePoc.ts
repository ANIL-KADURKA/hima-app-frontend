import { withDangerousMod, type ConfigPlugin } from 'expo/config-plugins';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

const PROBE_MODULE = 'feature_probe';
const CHAT_MODULE = 'feature_agora_chat';
const DAILY_MODULE = 'feature_daily';
const AGORA_RTC_MODULE = 'feature_agora_rtc';
const PROBE_PACKAGE = 'com.hima.callingpoc.dfdprobe';
const CHAT_PACKAGE = 'com.hima.callingpoc.dfdchat';
const DAILY_PACKAGE = 'com.hima.callingpoc.dfddaily';
const AGORA_RTC_PACKAGE = 'com.hima.callingpoc.dfdagorartc';

async function updateFile(
  filePath: string,
  transform: (contents: string) => string,
): Promise<void> {
  const contents = await readFile(filePath, 'utf8');
  await writeFile(filePath, transform(contents));
}

function addStringResources(contents: string): string {
  let updated = contents;
  for (const [name, value] of [
    ['feature_probe_title', 'KANYA feature delivery test'],
    ['feature_agora_chat_title', 'KANYA Agora Chat'],
    ['feature_daily_title', 'KANYA Daily Video and Chat'],
    ['feature_agora_rtc_title', 'KANYA Agora Calling'],
  ]) {
    const existing = new RegExp(`(<string\\s+name="${name}"[^>]*>)[^<]*(</string>)`);
    if (existing.test(updated)) {
      updated = updated.replace(existing, `$1${value}$2`);
      continue;
    }
    if (!updated.includes('</resources>')) {
      throw new Error('Could not find resources block in app strings.xml.');
    }
    updated = updated.replace(
      '</resources>',
      `    <string name="${name}">${value}</string>\n</resources>`,
    );
  }
  return updated;
}

function addDynamicFeatureModules(contents: string): string {
  const updated = contents.replace(
    /^\s*dynamicFeatures\s*=\s*\[[^\]]*\]$/m,
    `    dynamicFeatures = [":${PROBE_MODULE}", ":${CHAT_MODULE}", ":${DAILY_MODULE}", ":${AGORA_RTC_MODULE}"]`,
  );
  if (updated !== contents) return updated;
  const marker = 'android {\n';
  if (!contents.includes(marker)) {
    throw new Error('Could not find android block in app/build.gradle.');
  }
  return contents.replace(
    marker,
    `${marker}    dynamicFeatures = [":${PROBE_MODULE}", ":${CHAT_MODULE}", ":${DAILY_MODULE}", ":${AGORA_RTC_MODULE}"]\n`,
  );
}

function addApplicationChanges(contents: string): string {
  const packageMarker = 'package com.hima.callingpoc\n';
  if (!contents.includes(packageMarker)) {
    throw new Error('Could not find MainApplication package declaration.');
  }

  const imports = [
    'import android.content.Context',
    'import com.google.android.play.core.splitcompat.SplitCompat',
    'import com.hima.callingpoc.dfdprobe.DfdProbePackage',
    'import com.hima.callingpoc.dfdchat.DfdAgoraChatPackage',
    'import com.hima.callingpoc.dfddaily.DfdDailyPackage',
    'import com.hima.callingpoc.dfdagorartc.DfdAgoraRtcPackage',
  ];
  const missingImports = imports.filter((line) => !contents.includes(line));
  let updated = missingImports.length
    ? contents.replace(packageMarker, `${packageMarker}\n${missingImports.join('\n')}\n`)
    : contents;

  const packageListMarker = 'PackageList(this).packages.apply {\n';
  if (!updated.includes(packageListMarker)) {
    throw new Error('Could not find React Native PackageList in MainApplication.');
  }
  for (const packageName of [
    'DfdProbePackage',
    'DfdAgoraChatPackage',
    'DfdDailyPackage',
    'DfdAgoraRtcPackage',
  ]) {
    const registration = `add(${packageName}())`;
    if (!updated.includes(registration)) {
      updated = updated.replace(
        packageListMarker,
        `${packageListMarker}          ${registration}\n`,
      );
    }
  }

  if (!updated.includes('override fun attachBaseContext(base: Context)')) {
    const onCreateMarker = '  override fun onCreate() {\n';
    if (!updated.includes(onCreateMarker)) {
      throw new Error('Could not find MainApplication.onCreate().');
    }
    updated = updated.replace(
      onCreateMarker,
      `  override fun attachBaseContext(base: Context) {\n    super.attachBaseContext(base)\n    SplitCompat.install(this)\n  }\n\n${onCreateMarker}`,
    );
  }
  return updated;
}

const withAndroidDynamicFeaturePoc: ConfigPlugin = (config) =>
  withDangerousMod(config, [
    'android',
    async (modConfig) => {
      const androidRoot = modConfig.modRequest.platformProjectRoot;
      const projectRoot = path.dirname(androidRoot);
      const appRoot = path.join(androidRoot, 'app');
      const probeRoot = path.join(androidRoot, PROBE_MODULE);
      const chatRoot = path.join(androidRoot, CHAT_MODULE);
      const dailyRoot = path.join(androidRoot, DAILY_MODULE);
      const agoraRtcRoot = path.join(androidRoot, AGORA_RTC_MODULE);
      const templatesRoot = path.join(projectRoot, 'plugins', 'android');

      await rm(
        path.join(
          appRoot,
          'src/main/java/com/hima/callingpoc/dfdchat/DfdAgoraChatFeatureListener.kt',
        ),
        { force: true },
      );
      await rm(path.join(probeRoot, 'src/main/java/com/hima/callingpoc/dfdprobe/FeatureProbe.kt'), {
        force: true,
      });
      await rm(path.join(probeRoot, 'src/main/res/values/strings.xml'), {
        force: true,
      });

      await updateFile(path.join(appRoot, 'src/main/res/values/strings.xml'), addStringResources);
      await updateFile(path.join(androidRoot, 'settings.gradle'), (contents) => {
        let updated = contents;
        for (const moduleName of [PROBE_MODULE, CHAT_MODULE, DAILY_MODULE, AGORA_RTC_MODULE]) {
          const includeLine = `include ':${moduleName}'`;
          if (updated.includes(includeLine)) continue;
          const marker = "include ':app'";
          if (!updated.includes(marker)) {
            throw new Error(`Could not find ${marker} in settings.gradle.`);
          }
          updated = updated.replace(marker, `${marker}\n${includeLine}`);
        }
        return updated;
      });
      await updateFile(path.join(appRoot, 'build.gradle'), (contents) => {
        let updated = addDynamicFeatureModules(contents);
        if (!updated.includes('com.google.android.play:feature-delivery:2.1.0')) {
          const marker = 'dependencies {\n';
          if (!updated.includes(marker)) {
            throw new Error('Could not find dependencies block in app/build.gradle.');
          }
          updated = updated.replace(
            marker,
            `${marker}    implementation("com.google.android.play:feature-delivery:2.1.0")\n`,
          );
        }
        return updated;
      });
      await updateFile(path.join(appRoot, 'proguard-rules.pro'), (contents) => {
        const keepRules = [
          `-keep class ${PROBE_PACKAGE}.FeatureProbe { public static java.lang.String ping(); }`,
          `-keep class ${CHAT_PACKAGE}.AgoraChatFeature { public static *; }`,
          `-keep class ${DAILY_PACKAGE}.DailyFeature { public static *; }`,
          `-keep class ${DAILY_PACKAGE}.DailyCallActivity { *; }`,
          `-keep class ${AGORA_RTC_PACKAGE}.AgoraRtcFeature { public static *; }`,
          `-keep class ${AGORA_RTC_PACKAGE}.AgoraRtcCallActivity { *; }`,
          '-dontwarn com.heytap.msp.push.HeytapPushManager',
          '-dontwarn com.heytap.msp.push.callback.ICallBackResultService',
          '-dontwarn com.meizu.cloud.pushsdk.PushManager',
          '-dontwarn com.meizu.cloud.pushsdk.util.MzSystemUtils',
          '-dontwarn com.vivo.push.IPushActionListener',
          '-dontwarn com.vivo.push.PushClient',
          '-dontwarn com.vivo.push.PushConfig$Builder',
          '-dontwarn com.vivo.push.PushConfig',
          '-dontwarn com.vivo.push.util.VivoPushException',
          '-dontwarn com.xiaomi.mipush.sdk.MiPushClient',
        ];
        const existingRules = new Set(contents.split(/\r?\n/));
        const missingRules = keepRules.filter((rule) => !existingRules.has(rule));
        return missingRules.length > 0
          ? `${contents.trimEnd()}\n${missingRules.join('\n')}\n`
          : contents;
      });
      await updateFile(
        path.join(appRoot, 'src/main/java/com/hima/callingpoc/MainApplication.kt'),
        addApplicationChanges,
      );

      await mkdir(path.join(probeRoot, 'src/main/java/com/hima/callingpoc/dfdprobe'), {
        recursive: true,
      });
      await writeFile(
        path.join(probeRoot, 'build.gradle'),
        `plugins {\n    id 'com.android.dynamic-feature'\n}\n\nandroid {\n    namespace '${PROBE_PACKAGE}'\n    compileSdk rootProject.ext.compileSdkVersion\n\n    defaultConfig {\n        minSdkVersion rootProject.ext.minSdkVersion\n    }\n}\n\ndependencies {\n    implementation project(':app')\n}\n`,
      );
      await writeFile(
        path.join(probeRoot, 'src/main/AndroidManifest.xml'),
        `<manifest xmlns:android="http://schemas.android.com/apk/res/android" xmlns:dist="http://schemas.android.com/apk/distribution">\n    <dist:module dist:instant="false" dist:title="@string/feature_probe_title">\n        <dist:delivery>\n            <dist:on-demand />\n        </dist:delivery>\n        <dist:fusing dist:include="false" />\n    </dist:module>\n</manifest>\n`,
      );
      await writeFile(
        path.join(probeRoot, 'src/main/java/com/hima/callingpoc/dfdprobe/FeatureProbe.java'),
        `package ${PROBE_PACKAGE};\n\npublic final class FeatureProbe {\n  private FeatureProbe() {}\n\n  public static String ping() {\n    return "On-demand feature code loaded successfully.";\n  }\n}\n`,
      );

      await mkdir(path.join(chatRoot, 'src/main/java/com/hima/callingpoc/dfdchat'), {
        recursive: true,
      });
      await writeFile(
        path.join(chatRoot, 'build.gradle'),
        `plugins {\n    id 'com.android.dynamic-feature'\n}\n\ndef baseKeepResource = new File(project(':app').buildDir, 'generated/res/react/release/raw/keep.xml')\ndef featureKeepResources = new File(buildDir, 'generated/res/baseReactKeep/release')\ndef copyBaseKeepResource = tasks.register('copyBaseKeepResource', Copy) {\n    dependsOn(':app:createBundleReleaseJsAndAssets')\n    from(baseKeepResource)\n    into(new File(featureKeepResources, 'raw'))\n}\n\nandroid {\n    namespace '${CHAT_PACKAGE}'\n    compileSdk rootProject.ext.compileSdkVersion\n\n    defaultConfig {\n        minSdkVersion rootProject.ext.minSdkVersion\n    }\n\n    sourceSets {\n        release {\n            res.srcDir(featureKeepResources)\n        }\n    }\n\n    packagingOptions {\n        jniLibs {\n            excludes += ['**/libaosl.so']\n        }\n    }\n}\n\ntasks.configureEach {\n    if (name.contains('Release') && name != 'copyBaseKeepResource') {\n        dependsOn(copyBaseKeepResource)\n    }\n}\n\ndependencies {\n    implementation project(':app')\n    implementation 'io.hyphenate:hyphenate-chat:4.22.1'\n}\n`,
      );
      await writeFile(
        path.join(chatRoot, 'src/main/AndroidManifest.xml'),
        `<manifest xmlns:android="http://schemas.android.com/apk/res/android" xmlns:dist="http://schemas.android.com/apk/distribution">\n    <dist:module dist:instant="false" dist:title="@string/feature_agora_chat_title">\n        <dist:delivery>\n            <dist:on-demand />\n        </dist:delivery>\n        <dist:fusing dist:include="false" />\n    </dist:module>\n</manifest>\n`,
      );
      await mkdir(path.join(dailyRoot, 'src/main/java/com/hima/callingpoc/dfddaily'), {
        recursive: true,
      });
      await writeFile(
        path.join(dailyRoot, 'build.gradle'),
        `plugins {\n    id 'com.android.dynamic-feature'\n    id 'org.jetbrains.kotlin.android'\n}\n\nandroid {\n    namespace '${DAILY_PACKAGE}'\n    compileSdk rootProject.ext.compileSdkVersion\n\n    defaultConfig {\n        minSdkVersion rootProject.ext.minSdkVersion\n    }\n\n    compileOptions {\n        sourceCompatibility JavaVersion.VERSION_17\n        targetCompatibility JavaVersion.VERSION_17\n    }\n\n    kotlinOptions {\n        jvmTarget = '17'\n    }\n\n    packagingOptions {\n        jniLibs {\n            excludes += ['**/libc++_shared.so']\n        }\n    }\n}\n\ndependencies {\n    implementation project(':app')\n    implementation 'com.google.android.play:feature-delivery:2.1.0'\n    implementation 'co.daily:client:0.42.0'\n}\n`,
      );
      await writeFile(
        path.join(dailyRoot, 'src/main/AndroidManifest.xml'),
        `<manifest xmlns:android="http://schemas.android.com/apk/res/android" xmlns:dist="http://schemas.android.com/apk/distribution">\n    <dist:module dist:instant="false" dist:title="@string/feature_daily_title">\n        <dist:delivery>\n            <dist:on-demand />\n        </dist:delivery>\n        <dist:fusing dist:include="false" />\n    </dist:module>\n    <application>\n        <activity\n            android:name="${DAILY_PACKAGE}.DailyCallActivity"\n            android:exported="false"\n            android:theme="@android:style/Theme.Material.Light.NoActionBar" />\n    </application>\n</manifest>\n`,
      );
      for (const fileName of ['DailyFeature.kt', 'DailyCallActivity.kt']) {
        await writeFile(
          path.join(dailyRoot, 'src/main/java/com/hima/callingpoc/dfddaily', fileName),
          await readFile(path.join(templatesRoot, fileName), 'utf8'),
        );
      }
      await mkdir(path.join(appRoot, 'src/main/java/com/hima/callingpoc/dfddaily'), {
        recursive: true,
      });
      for (const fileName of ['DfdDailyPackage.kt', 'DfdDailyModule.kt']) {
        await writeFile(
          path.join(appRoot, 'src/main/java/com/hima/callingpoc/dfddaily', fileName),
          await readFile(path.join(templatesRoot, fileName), 'utf8'),
        );
      }
      await mkdir(path.join(agoraRtcRoot, 'src/main/java/com/hima/callingpoc/dfdagorartc'), {
        recursive: true,
      });
      await writeFile(
        path.join(agoraRtcRoot, 'build.gradle'),
        `plugins {\n    id 'com.android.dynamic-feature'\n    id 'org.jetbrains.kotlin.android'\n}\n\ndef baseKeepResource = new File(project(':app').buildDir, 'generated/res/react/release/raw/keep.xml')\ndef featureKeepResources = new File(buildDir, 'generated/res/baseReactKeep/release')\ndef copyBaseKeepResource = tasks.register('copyBaseKeepResource', Copy) {\n    dependsOn(':app:createBundleReleaseJsAndAssets')\n    from(baseKeepResource)\n    into(new File(featureKeepResources, 'raw'))\n}\n\nandroid {\n    namespace '${AGORA_RTC_PACKAGE}'\n    compileSdk rootProject.ext.compileSdkVersion\n\n    defaultConfig {\n        minSdkVersion rootProject.ext.minSdkVersion\n    }\n\n    sourceSets {\n        release {\n            res.srcDir(featureKeepResources)\n        }\n    }\n\n    compileOptions {\n        sourceCompatibility JavaVersion.VERSION_17\n        targetCompatibility JavaVersion.VERSION_17\n    }\n\n    kotlinOptions {\n        jvmTarget = '17'\n    }\n\n    packagingOptions {\n        jniLibs {\n            excludes += ['**/libaosl.so', '**/libc++_shared.so']\n        }\n    }\n}\n\ntasks.configureEach {\n    if (name.contains('Release') && name != 'copyBaseKeepResource') {\n        dependsOn(copyBaseKeepResource)\n    }\n}\n\ndependencies {\n    implementation project(':app')\n    implementation 'io.agora.rtc:full-rtc-basic:4.6.4'\n}\n`,
      );
      await updateFile(path.join(agoraRtcRoot, 'build.gradle'), (contents) => {
        const marker = 'dependencies {\n';
        if (!contents.includes(marker)) {
          throw new Error('Could not find dependencies block in Agora RTC feature build.gradle.');
        }
        return contents.replace(
          marker,
          `${marker}    implementation 'com.google.android.play:feature-delivery:2.1.0'\n`,
        );
      });
      await writeFile(
        path.join(agoraRtcRoot, 'src/main/AndroidManifest.xml'),
        `<manifest xmlns:android="http://schemas.android.com/apk/res/android" xmlns:dist="http://schemas.android.com/apk/distribution">\n    <dist:module dist:instant="false" dist:title="@string/feature_agora_rtc_title">\n        <dist:delivery>\n            <dist:on-demand />\n        </dist:delivery>\n        <dist:fusing dist:include="false" />\n    </dist:module>\n    <application>\n        <activity\n            android:name="${AGORA_RTC_PACKAGE}.AgoraRtcCallActivity"\n            android:configChanges="orientation|screenSize|keyboardHidden"\n            android:exported="false"\n            android:screenOrientation="portrait"\n            android:theme="@android:style/Theme.Material.Light.NoActionBar" />\n    </application>\n</manifest>\n`,
      );
      for (const fileName of ['AgoraRtcFeature.kt', 'AgoraRtcCallActivity.kt']) {
        await writeFile(
          path.join(agoraRtcRoot, 'src/main/java/com/hima/callingpoc/dfdagorartc', fileName),
          await readFile(path.join(templatesRoot, fileName), 'utf8'),
        );
      }
      await mkdir(path.join(appRoot, 'src/main/java/com/hima/callingpoc/dfdagorartc'), {
        recursive: true,
      });
      for (const fileName of ['DfdAgoraRtcPackage.kt', 'DfdAgoraRtcModule.kt']) {
        await writeFile(
          path.join(appRoot, 'src/main/java/com/hima/callingpoc/dfdagorartc', fileName),
          await readFile(path.join(templatesRoot, fileName), 'utf8'),
        );
      }
      await mkdir(path.join(appRoot, 'src/main/java/com/hima/callingpoc/dfdchat'), {
        recursive: true,
      });
      for (const [fileName, destinationRoot] of [
        ['AgoraChatFeature.java', chatRoot],
        ['DfdAgoraChatCallback.java', appRoot],
        ['DfdAgoraChatModule.kt', appRoot],
      ] as const) {
        await writeFile(
          path.join(destinationRoot, 'src/main/java/com/hima/callingpoc/dfdchat', fileName),
          await readFile(path.join(templatesRoot, fileName), 'utf8'),
        );
      }

      await mkdir(path.join(appRoot, 'src/main/java/com/hima/callingpoc/dfdprobe'), {
        recursive: true,
      });
      await writeFile(
        path.join(appRoot, 'src/main/java/com/hima/callingpoc/dfdprobe/DfdProbePackage.kt'),
        `package com.hima.callingpoc.dfdprobe\n\nimport com.facebook.react.ReactPackage\nimport com.facebook.react.bridge.NativeModule\nimport com.facebook.react.bridge.ReactApplicationContext\nimport com.facebook.react.uimanager.ViewManager\n\nclass DfdProbePackage : ReactPackage {\n  override fun createNativeModules(context: ReactApplicationContext): List<NativeModule> =\n    listOf(DfdProbeModule(context))\n\n  override fun createViewManagers(context: ReactApplicationContext): List<ViewManager<*, *>> =\n    emptyList()\n}\n`,
      );
      await writeFile(
        path.join(appRoot, 'src/main/java/com/hima/callingpoc/dfdprobe/DfdProbeModule.kt'),
        `package com.hima.callingpoc.dfdprobe\n\nimport android.os.Build\nimport com.facebook.react.bridge.Arguments\nimport com.facebook.react.bridge.Promise\nimport com.facebook.react.bridge.ReactApplicationContext\nimport com.facebook.react.bridge.ReactContextBaseJavaModule\nimport com.facebook.react.bridge.ReactMethod\nimport com.facebook.react.bridge.WritableMap\nimport com.facebook.react.modules.core.DeviceEventManagerModule\nimport com.google.android.play.core.splitinstall.SplitInstallManager\nimport com.google.android.play.core.splitinstall.SplitInstallManagerFactory\nimport com.google.android.play.core.splitinstall.SplitInstallRequest\nimport com.google.android.play.core.splitinstall.SplitInstallSessionState\nimport com.google.android.play.core.splitinstall.SplitInstallStateUpdatedListener\n\nclass DfdProbeModule(context: ReactApplicationContext) : ReactContextBaseJavaModule(context) {\n  private val manager: SplitInstallManager = SplitInstallManagerFactory.create(context)\n  private var activeSessionId: Int? = null\n  private val stateListener = SplitInstallStateUpdatedListener { state ->\n    if (state.moduleNames().contains(MODULE_NAME)) {\n      emitState(state)\n      if (state.hasTerminalStatus()) {\n        manager.unregisterListener(stateListener)\n        activeSessionId = null\n      }\n    }\n  }\n\n  override fun getName(): String = \"DfdProbe\"\n\n  @ReactMethod\n  fun isInstalled(promise: Promise) {\n    promise.resolve(manager.installedModules.contains(MODULE_NAME))\n  }\n\n  @ReactMethod\n  fun install(promise: Promise) {\n    if (manager.installedModules.contains(MODULE_NAME)) {\n      promise.resolve(null)\n      return\n    }\n    if (activeSessionId != null) {\n      promise.resolve(activeSessionId)\n      return\n    }\n    manager.registerListener(stateListener)\n    val request = SplitInstallRequest.newBuilder().addModule(MODULE_NAME).build()\n    manager.startInstall(request)\n      .addOnSuccessListener { sessionId ->\n        activeSessionId = sessionId\n        promise.resolve(sessionId)\n      }\n      .addOnFailureListener { error ->\n        manager.unregisterListener(stateListener)\n        promise.reject(\"DFD_INSTALL_FAILED\", error.message, error)\n      }\n  }\n\n  @ReactMethod\n  fun cancel(promise: Promise) {\n    val sessionId = activeSessionId\n    if (sessionId == null) {\n      promise.reject(\"DFD_NO_ACTIVE_SESSION\", \"There is no active feature install to cancel.\")\n      return\n    }\n    manager.cancelInstall(sessionId)\n      .addOnSuccessListener { promise.resolve(true) }\n      .addOnFailureListener { error ->\n        promise.reject(\"DFD_CANCEL_FAILED\", error.message, error)\n      }\n  }\n\n  @ReactMethod\n  fun invoke(promise: Promise) {\n    if (!manager.installedModules.contains(MODULE_NAME)) {\n      promise.reject(\"DFD_NOT_INSTALLED\", \"Install the feature before invoking it.\")\n      return\n    }\n    try {\n      val featureContext = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {\n        reactApplicationContext.createContextForSplit(MODULE_NAME)\n      } else {\n        reactApplicationContext\n      }\n      val featureClass = featureContext.classLoader.loadClass(\n        \"com.hima.callingpoc.dfdprobe.FeatureProbe\",\n      )\n      promise.resolve(featureClass.getMethod(\"ping\").invoke(null) as String)\n    } catch (error: ReflectiveOperationException) {\n      promise.reject(\"DFD_INVOKE_FAILED\", error.message, error)\n    }\n  }\n\n  @ReactMethod\n  fun addListener(eventName: String) = Unit\n\n  @ReactMethod\n  fun removeListeners(count: Int) = Unit\n\n  private fun emitState(state: SplitInstallSessionState) {\n    val event: WritableMap = Arguments.createMap().apply {\n      putInt(\"sessionId\", state.sessionId())\n      putString(\"status\", state.status().toString())\n      putInt(\"errorCode\", state.errorCode())\n      putLong(\"bytesDownloaded\", state.bytesDownloaded())\n      putLong(\"totalBytesToDownload\", state.totalBytesToDownload())\n    }\n    reactApplicationContext\n      .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)\n      .emit(\"DfdProbeInstallState\", event)\n  }\n\n  private fun SplitInstallSessionState.hasTerminalStatus(): Boolean =\n    status() == com.google.android.play.core.splitinstall.model.SplitInstallSessionStatus.INSTALLED ||\n      status() == com.google.android.play.core.splitinstall.model.SplitInstallSessionStatus.FAILED ||\n      status() == com.google.android.play.core.splitinstall.model.SplitInstallSessionStatus.CANCELED\n\n  private companion object {\n    const val MODULE_NAME = \"feature_probe\"\n  }\n}\n`,
      );
      await updateFile(
        path.join(appRoot, 'src/main/java/com/hima/callingpoc/dfdprobe/DfdProbeModule.kt'),
        (contents) => {
          const declaration = 'private val stateListener = SplitInstallStateUpdatedListener';
          if (!contents.includes(declaration)) {
            throw new Error('Could not find the probe install state listener declaration.');
          }
          return contents.replace(
            declaration,
            'private val stateListener: SplitInstallStateUpdatedListener = SplitInstallStateUpdatedListener',
          );
        },
      );
      await mkdir(path.join(appRoot, 'src/main/java/com/hima/callingpoc/dfdchat'), {
        recursive: true,
      });
      await writeFile(
        path.join(appRoot, 'src/main/java/com/hima/callingpoc/dfdchat/DfdAgoraChatPackage.kt'),
        `package com.hima.callingpoc.dfdchat\n\nimport com.facebook.react.ReactPackage\nimport com.facebook.react.bridge.NativeModule\nimport com.facebook.react.bridge.ReactApplicationContext\nimport com.facebook.react.uimanager.ViewManager\n\nclass DfdAgoraChatPackage : ReactPackage {\n  override fun createNativeModules(context: ReactApplicationContext): List<NativeModule> =\n    listOf(DfdAgoraChatModule(context))\n\n  override fun createViewManagers(context: ReactApplicationContext): List<ViewManager<*, *>> =\n    emptyList()\n}\n`,
      );
      await writeFile(
        path.join(appRoot, 'src/main/java/com/hima/callingpoc/dfdchat/DfdAgoraChatModule.kt'),
        await readFile(path.join(templatesRoot, 'DfdAgoraChatModule.kt'), 'utf8'),
      );
      return modConfig;
    },
  ]);

export default withAndroidDynamicFeaturePoc;
