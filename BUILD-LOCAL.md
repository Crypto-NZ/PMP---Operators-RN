# 📱 Building Android APK Locally (FREE!)

This guide shows you how to build your Android APK **completely free** without using EAS Build's paid queue.

## 🎯 Prerequisites

Before building, make sure you have:

1. **Node.js** installed (v18 or higher)
2. **Android Studio** installed with:
   - Android SDK
   - Android SDK Build-Tools
   - Android NDK (version 27.1.12297006)
3. **Java Development Kit (JDK)** - Android Studio usually includes this

## 🚀 Quick Start

### First Time Build

Run this command:
```bash
.\build-local.bat
```

This will:
1. Install dependencies
2. Generate the native Android project
3. Clean previous builds
4. Build your release APK

**Build time:** ~5-10 minutes (first time)

### Subsequent Builds

After making code changes, use the quick build:
```bash
.\quick-build.bat
```

**Build time:** ~2-3 minutes

## 📦 Output Location

Your APK will be at:
```
android\app\build\outputs\apk\release\app-release.apk
```

## 🔧 Manual Build Steps

If you prefer to run commands manually:

```bash
# 1. Install dependencies
npm install

# 2. Generate native Android project
npx expo prebuild --platform android --clean

# 3. Build the APK
cd android
gradlew assembleRelease
cd ..
```

## 📱 Installing the APK

### On Your Device (USB)
1. Enable Developer Options on your Android device
2. Enable USB Debugging
3. Connect via USB
4. Run: `adb install android\app\build\outputs\apk\release\app-release.apk`

### Direct Download
1. Upload `app-release.apk` to your website
2. Users can download and install directly
3. They may need to enable "Install from Unknown Sources"

## 🆚 Local Build vs EAS Build

| Feature | Local Build | EAS Build |
|---------|-------------|-----------|
| **Cost** | ✅ FREE | ❌ Paid (or long queue) |
| **Speed** | ✅ 5-10 min | ❌ 2+ hours (free tier) |
| **Requirements** | Android Studio | None |
| **Control** | ✅ Full control | Limited |
| **Signing** | ✅ Your keystore | EAS managed |

## 🔑 Signing Configuration

Your app is already configured to sign with:
- **Keystore:** `my-release-key.jks`
- **Alias:** `my-key-alias`
- **Passwords:** Configured in `gradle.properties`

Make sure `android/app/my-release-key.jks` exists!

## 🐛 Troubleshooting

### "Android SDK not found"
Set `ANDROID_HOME` environment variable:
```
ANDROID_HOME=C:\Users\YourName\AppData\Local\Android\Sdk
```

### "gradlew: command not found"
Make sure you're in the `android` directory when running gradlew.

### Build fails with memory error
Increase Gradle memory in `android/gradle.properties`:
```
org.gradle.jvmargs=-Xmx4096m -XX:MaxMetaspaceSize=1024m
```

### "No matching variant" errors
Make sure `newArchEnabled=false` in `android/gradle.properties`

## 📝 Build Variants

### Debug Build (for testing)
```bash
cd android
gradlew assembleDebug
```
Output: `android/app/build/outputs/apk/debug/app-debug.apk`

### Release Build (for distribution)
```bash
cd android
gradlew assembleRelease
```
Output: `android/app/build/outputs/apk/release/app-release.apk`

### App Bundle (for Google Play)
```bash
cd android
gradlew bundleRelease
```
Output: `android/app/build/outputs/bundle/release/app-release.aab`

## 🎉 That's It!

You now have a completely free way to build your Android app without waiting in EAS Build's queue or paying for priority builds.

**Pro Tip:** The first build takes longer because Gradle downloads dependencies. Subsequent builds are much faster!
