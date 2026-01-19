# Local Android Build Guide

## Prerequisites

1. **Install Android Studio**
   - Download from: https://developer.android.com/studio
   - Install Android SDK
   - Install Android SDK Build-Tools
   - Install Android Emulator (optional)

2. **Install Java Development Kit (JDK)**
   - Download JDK 17: https://adoptium.net/
   - Set JAVA_HOME environment variable

3. **Set Environment Variables**
   Add to your system PATH:
   - `C:\Users\YourUsername\AppData\Local\Android\Sdk\platform-tools`
   - `C:\Users\YourUsername\AppData\Local\Android\Sdk\tools`

## Quick Local Build (Recommended)

### Option 1: EAS Local Build (Faster than cloud)
```bash
# Install eas-cli if not already installed
npm install -g eas-cli

# Build locally (much faster!)
eas build --platform android --profile preview --local
```

This builds on your machine instead of the cloud - takes ~5-10 minutes instead of 15-20.

### Option 2: Direct Expo Build
```bash
# Install expo-dev-client
npx expo install expo-dev-client

# Run development build
npx expo run:android
```

This creates a debug APK instantly but requires Android Studio setup.

## Fastest Development Workflow

For rapid testing without building:

```bash
# 1. Start Expo dev server
npx expo start

# 2. Scan QR code with Expo Go app
# OR connect physical device via USB and press 'a'
```

**Note:** Expo Go has limitations with native modules like Google Maps.

## Build APK Locally (Production-like)

```bash
# Build release APK locally
eas build --platform android --profile preview --local --output ./build/app.apk
```

## Troubleshooting Google Maps

The gray map usually means:
1. API key not properly configured
2. API key restrictions blocking the app
3. Missing SHA-1 fingerprint in Google Cloud Console

### Fix Google Maps API Key:

1. Go to Google Cloud Console
2. Navigate to your API key
3. Add your app's SHA-1 fingerprint
4. Enable "Maps SDK for Android"

### Get SHA-1 Fingerprint:
```bash
# For debug builds
keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android -keypass android

# For EAS builds
eas credentials
```

## Quick Commands Reference

```bash
# Local build (fastest for testing)
eas build -p android --profile preview --local

# Cloud build (slower but no setup needed)
eas build -p android --profile preview

# Development build (instant but needs Android Studio)
npx expo run:android

# Start dev server
npx expo start
```

## Recommended Workflow

1. **Development:** Use `npx expo start` with Expo Go
2. **Testing native features:** Use `eas build --local`
3. **Final release:** Use `eas build` (cloud)
