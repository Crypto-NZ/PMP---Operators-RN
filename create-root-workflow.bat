@echo off
REM Create GitHub Actions workflow at repository root

echo ========================================
echo 🔧 Creating Root-Level Workflow
echo ========================================
echo.

echo The repository structure is:
echo   Crypto-NZ/mobile-app/
echo   ├── (Next.js project files)
echo   └── mobile-app/          ^<-- Your mobile app is here
echo.
echo GitHub Actions needs .github at the root, so we'll create
echo a workflow there that builds from the mobile-app subdirectory.
echo.

REM Navigate to parent directory (repository root)
cd ..

REM Create .github/workflows at root if it doesn't exist
if not exist ".github\workflows" (
    echo 📁 Creating .github/workflows at repository root...
    mkdir .github\workflows
)

REM Create the workflow file
echo 📝 Creating build-mobile-app.yml...
(
echo name: Build Android APK
echo.
echo on:
echo   push:
echo     branches: [ main, master ]
echo     paths:
echo       - 'mobile-app/**'
echo   workflow_dispatch:
echo.
echo jobs:
echo   build:
echo     name: Build Android Release APK
echo     runs-on: ubuntu-latest
echo.    
echo     steps:
echo       - name: 📥 Checkout repository
echo         uses: actions/checkout@v4
echo.      
echo       - name: 🟢 Setup Node.js
echo         uses: actions/setup-node@v4
echo         with:
echo           node-version: '20'
echo           cache: 'npm'
echo           cache-dependency-path: mobile-app/package-lock.json
echo.          
echo       - name: ☕ Setup Java
echo         uses: actions/setup-java@v4
echo         with:
echo           distribution: 'temurin'
echo           java-version: '17'
echo.          
echo       - name: 🤖 Setup Android SDK
echo         uses: android-actions/setup-android@v3
echo.        
echo       - name: 📦 Install dependencies
echo         working-directory: ./mobile-app
echo         run: npm ci
echo.        
echo       - name: 🔧 Generate Android project
echo         working-directory: ./mobile-app
echo         run: npx expo prebuild --platform android --clean
echo.        
echo       - name: 🏗️ Build Release APK
echo         working-directory: ./mobile-app/android
echo         run: ^|
echo           chmod +x gradlew
echo           ./gradlew assembleRelease --no-daemon
echo.        
echo       - name: 📊 Get APK info
echo         id: apk_info
echo         working-directory: ./mobile-app
echo         run: ^|
echo           APK_PATH="android/app/build/outputs/apk/release/app-release.apk"
echo           APK_SIZE=$^(du -h "$APK_PATH" ^| cut -f1^)
echo           echo "size=$APK_SIZE" ^>^> $GITHUB_OUTPUT
echo           echo "path=$APK_PATH" ^>^> $GITHUB_OUTPUT
echo.          
echo       - name: 📤 Upload APK Artifact
echo         uses: actions/upload-artifact@v4
echo         with:
echo           name: PMP-Operators-$^{{ github.sha }}
echo           path: mobile-app/android/app/build/outputs/apk/release/app-release.apk
echo           retention-days: 30
echo.          
echo       - name: 📝 Create Release ^(on tag^)
echo         if: startsWith^(github.ref, 'refs/tags/'^)
echo         uses: softprops/action-gh-release@v1
echo         with:
echo           files: mobile-app/android/app/build/outputs/apk/release/app-release.apk
echo           body: ^|
echo             ## 📱 PMP - Operators Mobile App
echo.            
echo             **APK Size:** $^{{ steps.apk_info.outputs.size }}
echo             **Build Date:** $^{{ github.event.head_commit.timestamp }}
echo.            
echo             ### Installation
echo             1. Download the APK file below
echo             2. Enable "Install from Unknown Sources" on your Android device
echo             3. Install the APK
echo.            
echo             ### What's Changed
echo             $^{{ github.event.head_commit.message }}
echo         env:
echo           GITHUB_TOKEN: $^{{ secrets.GITHUB_TOKEN }}
) > .github\workflows\build-mobile-app.yml

echo.
echo ✅ Workflow created at: .github\workflows\build-mobile-app.yml
echo.
echo Now committing and pushing...
git add .github\workflows\build-mobile-app.yml
git commit -m "Add GitHub Actions workflow for mobile app builds"
git push

echo.
echo ========================================
echo ✅ Done!
echo ========================================
echo.
echo Check: https://github.com/Crypto-NZ/mobile-app/actions
echo.
pause
