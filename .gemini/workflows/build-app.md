# Build App for Website Distribution

## Prerequisites
1. Install EAS CLI globally:
```bash
npm install -g eas-cli
```

2. Login to Expo:
```bash
eas login
```

3. Configure the project:
```bash
eas build:configure
```

## Build for Android (APK)

### Build APK for direct download:
```bash
eas build --platform android --profile preview
```

This creates an APK file that users can download and install directly.

### Build AAB for Google Play Store:
```bash
eas build --platform android --profile production
```

## Build for iOS (IPA)

### Build for TestFlight/Ad-Hoc:
```bash
eas build --platform ios --profile preview
```

### Build for App Store:
```bash
eas build --platform ios --profile production
```

## Download Built Files

After the build completes:
1. Go to https://expo.dev
2. Navigate to your project
3. Go to "Builds" section
4. Download the APK/IPA file
5. Upload to your website

## Host on Your Website

### For Android (APK):
1. Upload the `.apk` file to your website
2. Create a download page with a link:
```html
<a href="/downloads/app.apk" download>Download Android App</a>
```

### For iOS (IPA):
iOS requires more setup:
1. Upload the `.ipa` file
2. Create a manifest.plist file
3. Use an `itms-services://` link

## Update app.json

Make sure your `app.json` has proper configuration:
```json
{
  "expo": {
    "name": "PMP Operators",
    "slug": "pmp-operators",
    "version": "1.0.0",
    "android": {
      "package": "nz.co.doneright.pmpoperators",
      "versionCode": 1
    },
    "ios": {
      "bundleIdentifier": "nz.co.doneright.pmpoperators",
      "buildNumber": "1.0.0"
    }
  }
}
```

## Quick Build Commands

### Android APK (for website download):
```bash
eas build -p android --profile preview
```

### Both platforms:
```bash
eas build --platform all --profile preview
```

## Notes
- APK builds take ~10-15 minutes
- You'll get a download link when complete
- Users need to enable "Install from Unknown Sources" on Android
- iOS requires enterprise certificate or TestFlight for distribution
