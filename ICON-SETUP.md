# App Icon Setup

## Source Logo
The logo has been copied from `public/image.png` to `mobile-app/assets/images/logo-source.png`

## Required Icon Sizes

### For Expo Apps:
Expo can automatically generate all required sizes from a single 1024x1024 icon.

### Option 1: Use Expo's Icon Generator (Easiest)

1. Create a 1024x1024 PNG icon from your logo
2. Save it as `assets/images/icon.png`
3. Expo will automatically generate all sizes

### Option 2: Manual Creation

You need these files:

1. **icon.png** - 1024x1024 (iOS App Store icon)
2. **adaptive-icon.png** - 1024x1024 (Android adaptive icon)
3. **splash-icon.png** - 1284x2778 (Splash screen)
4. **favicon.png** - 48x48 (Web favicon)

## Quick Setup Using Online Tool

1. Go to https://www.appicon.co/ or https://easyappicon.com/
2. Upload `logo-source.png`
3. Download the generated icons
4. Replace the files in `assets/images/`

## Using Image Editing Software

### With Photoshop/GIMP:
1. Open `logo-source.png`
2. Resize canvas to 1024x1024 (add padding if needed)
3. Export as PNG
4. Save as `icon.png` and `adaptive-icon.png`

### With ImageMagick (Command Line):
```bash
# Install ImageMagick first
# Then run:
magick logo-source.png -resize 1024x1024 -gravity center -extent 1024x1024 icon.png
magick logo-source.png -resize 1024x1024 -gravity center -extent 1024x1024 adaptive-icon.png
```

## Current Status
✅ Logo copied to `assets/images/logo-source.png`
⏳ Need to create 1024x1024 icon.png
⏳ Need to create 1024x1024 adaptive-icon.png

## Next Steps
1. Create the 1024x1024 icons (use online tool or image editor)
2. Replace `assets/images/icon.png`
3. Replace `assets/images/adaptive-icon.png`
4. Test with `npx expo start`
5. Build with `eas build -p android --profile preview`
