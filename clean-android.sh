#!/bin/bash
# Clean Android build script

echo "🧹 Cleaning Android build..."

# Navigate to android directory
cd android

# Clean Gradle
echo "Cleaning Gradle cache..."
./gradlew clean

# Remove build directories
echo "Removing build directories..."
rm -rf app/build
rm -rf build
rm -rf .gradle

# Go back to root
cd ..

# Remove node_modules and reinstall
echo "Reinstalling dependencies..."
rm -rf node_modules
npm install

# Clear Metro bundler cache
echo "Clearing Metro cache..."
npx expo start --clear

echo "✅ Clean complete! You can now try building again."
