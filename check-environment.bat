@echo off
REM Android Environment Setup Checker

echo ========================================
echo 🔍 Checking Android Build Environment
echo ========================================
echo.

REM Check Node.js
echo [1/5] Checking Node.js...
where node >nul 2>&1
if %errorlevel% equ 0 (
    node --version
    echo ✅ Node.js is installed
) else (
    echo ❌ Node.js NOT found - Install from https://nodejs.org/
)
echo.

REM Check npm
echo [2/5] Checking npm...
where npm >nul 2>&1
if %errorlevel% equ 0 (
    npm --version
    echo ✅ npm is installed
) else (
    echo ❌ npm NOT found
)
echo.

REM Check Java
echo [3/5] Checking Java JDK...
where java >nul 2>&1
if %errorlevel% equ 0 (
    java -version
    echo ✅ Java is installed
) else (
    echo ❌ Java NOT found - Install JDK 17 or higher
)
echo.

REM Check ANDROID_HOME
echo [4/5] Checking ANDROID_HOME...
if defined ANDROID_HOME (
    echo ✅ ANDROID_HOME is set: %ANDROID_HOME%
    if exist "%ANDROID_HOME%\platform-tools\adb.exe" (
        echo ✅ Android SDK found
    ) else (
        echo ⚠️  ANDROID_HOME set but SDK not found at that location
    )
) else (
    echo ❌ ANDROID_HOME NOT set
    echo.
    echo Common Android SDK locations:
    echo - C:\Users\%USERNAME%\AppData\Local\Android\Sdk
    echo - C:\Android\Sdk
    echo.
    echo To set ANDROID_HOME:
    echo 1. Find your Android SDK location
    echo 2. Run: setx ANDROID_HOME "C:\path\to\android\sdk"
    echo 3. Restart your terminal
)
echo.

REM Check Gradle
echo [5/5] Checking Gradle wrapper...
if exist "android\gradlew.bat" (
    echo ✅ Gradle wrapper found
) else (
    echo ⚠️  Gradle wrapper not found - Run 'npx expo prebuild' first
)
echo.

echo ========================================
echo 📋 Summary
echo ========================================
echo.

if not defined ANDROID_HOME (
    echo ⚠️  You need to install Android Studio and set ANDROID_HOME
    echo.
    echo Quick Setup Steps:
    echo 1. Download Android Studio: https://developer.android.com/studio
    echo 2. Install Android Studio
    echo 3. Open Android Studio and install Android SDK
    echo 4. Set ANDROID_HOME environment variable
    echo 5. Add to PATH: %%ANDROID_HOME%%\platform-tools
    echo.
) else (
    echo ✅ Your environment looks ready for local builds!
    echo.
    echo Next steps:
    echo 1. Run: build-local.bat
    echo 2. Wait 5-10 minutes for first build
    echo 3. Find APK at: android\app\build\outputs\apk\release\app-release.apk
    echo.
)

pause
