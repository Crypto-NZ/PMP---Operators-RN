@echo off
REM Local Android APK Build Script
REM This builds your app locally without needing EAS Build service

echo ========================================
echo 🚀 Building Android APK Locally
echo ========================================
echo.

REM Step 1: Ensure we're in the right directory
cd /d "%~dp0"

REM Step 2: Install dependencies if needed
echo 📦 Checking dependencies...
if not exist "node_modules" (
    echo Installing npm packages...
    call npm install
) else (
    echo Dependencies already installed ✓
)
echo.

REM Step 3: Generate native Android project
echo 🔧 Generating native Android project...
call npx expo prebuild --platform android --clean
if %errorlevel% neq 0 (
    echo ❌ Prebuild failed!
    pause
    exit /b 1
)
echo.

REM Step 4: Navigate to android directory
cd android

REM Step 5: Clean previous builds
echo 🧹 Cleaning previous builds...
call gradlew clean
echo.

REM Step 6: Build the release APK
echo 🏗️  Building release APK...
echo This may take several minutes...
call gradlew assembleRelease
if %errorlevel% neq 0 (
    echo ❌ Build failed!
    cd ..
    pause
    exit /b 1
)
echo.

REM Step 7: Navigate back and show results
cd ..

echo ========================================
echo ✅ BUILD SUCCESSFUL!
echo ========================================
echo.
echo Your APK is located at:
echo android\app\build\outputs\apk\release\app-release.apk
echo.
echo File size:
dir android\app\build\outputs\apk\release\app-release.apk | find "app-release.apk"
echo.
echo You can now:
echo 1. Install it on your device via USB
echo 2. Upload it to your website
echo 3. Share it directly with users
echo.
pause
