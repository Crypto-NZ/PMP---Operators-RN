# Fix Google Maps Not Loading

## Problem
Google Maps shows gray screen in production build but works in development.

## Root Cause
The Google Maps API key needs to be configured with your app's SHA-1 fingerprint.

## Solution

### Step 1: Get Your App's SHA-1 Fingerprint

Run this command:
```bash
eas credentials
```

Then:
1. Select "Android"
2. Select "Keystore: Manage everything..."
3. Select "Download signing certificate"
4. Note the SHA-1 fingerprint shown

OR use this command to get it directly:
```bash
eas credentials -p android
```

### Step 2: Configure Google Cloud Console

1. Go to: https://console.cloud.google.com/
2. Select your project (or create one)
3. Go to "APIs & Services" → "Credentials"
4. Click on your API key (or create new one)

### Step 3: Add Restrictions

In the API key settings:

**Application restrictions:**
- Select "Android apps"
- Click "Add an item"
- Package name: `nz.co.doneright.pmpoperators`
- SHA-1 certificate fingerprint: [paste from step 1]

**API restrictions:**
- Select "Restrict key"
- Enable these APIs:
  - Maps SDK for Android
  - Maps JavaScript API (if using web)
  - Geocoding API (if using geocoding)

### Step 4: Enable Required APIs

Make sure these are enabled in your project:
1. Go to "APIs & Services" → "Library"
2. Search and enable:
   - **Maps SDK for Android** ✅
   - **Maps JavaScript API** ✅
   - Geocoding API (optional)
   - Places API (optional)

### Step 5: Update app.json

Make sure your app.json has the API key:

```json
{
  "android": {
    "config": {
      "googleMaps": {
        "apiKey": "YOUR_API_KEY_HERE"
      }
    }
  }
}
```

### Step 6: Rebuild

```bash
# Increment version
# Change versionCode from 2 to 3 in app.json

# Build new version
eas build -p android --profile preview
```

## Quick Fix Checklist

- [ ] Get SHA-1 fingerprint from `eas credentials`
- [ ] Add SHA-1 to Google Cloud Console API key
- [ ] Add package name `nz.co.doneright.pmpoperators`
- [ ] Enable "Maps SDK for Android"
- [ ] Verify API key in app.json
- [ ] Rebuild app with `eas build`
- [ ] Install new APK

## Alternative: Unrestricted Key (Testing Only)

For quick testing (NOT recommended for production):

1. Go to Google Cloud Console
2. Edit your API key
3. Set "Application restrictions" to "None"
4. Set "API restrictions" to "Don't restrict key"
5. Save

**⚠️ Warning:** This makes your key public and can be abused. Only use for testing!

## Verify It's Working

After rebuilding and installing:
1. Open the app
2. Go to Maps tab
3. You should see:
   - Map tiles loading
   - Your location (blue dot)
   - Job markers (red pins)

## Still Not Working?

Check these:
- API key is valid and not expired
- Billing is enabled on Google Cloud project
- No quota limits reached
- Correct package name in restrictions
- SHA-1 fingerprint matches exactly
