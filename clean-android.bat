@echo off
REM Clean Android build script for Windows

echo 🧹 Cleaning Android build...

REM Navigate to android directory
cd android

REM Clean Gradle
echo Cleaning Gradle cache...
call gradlew clean

REM Remove build directories
echo Removing build directories...
if exist app\build rmdir /s /q app\build
if exist build rmdir /s /q build
if exist .gradle rmdir /s /q .gradle

REM Go back to root
cd ..

REM Remove node_modules and reinstall
echo Reinstalling dependencies...
if exist node_modules rmdir /s /q node_modules
call npm install

echo ✅ Clean complete! You can now try building again.
