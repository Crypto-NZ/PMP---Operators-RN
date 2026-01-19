@echo off
REM Quick rebuild script (assumes prebuild already done)

echo 🏗️  Quick building APK...
cd android
call gradlew assembleRelease
cd ..
echo.
echo ✅ Done! APK at: android\app\build\outputs\apk\release\app-release.apk
pause
