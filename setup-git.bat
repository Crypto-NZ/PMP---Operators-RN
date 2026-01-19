@echo off
REM Setup mobile-app as a separate Git repository with GitHub Actions

echo ========================================
echo 🚀 Setting up Mobile App Git Repository
echo ========================================
echo.

REM Step 1: Initialize git if not already done
if not exist ".git" (
    echo 📦 Initializing Git repository...
    git init
    git branch -M main
    echo ✅ Git initialized
) else (
    echo ✅ Git already initialized
)
echo.

REM Step 2: Create .gitignore if it doesn't exist
if not exist ".gitignore" (
    echo 📝 Creating .gitignore...
    (
        echo # OSX
        echo .DS_Store
        echo.
        echo # Xcode
        echo build/
        echo *.pbxuser
        echo !default.pbxuser
        echo *.mode1v3
        echo !default.mode1v3
        echo *.mode2v3
        echo !default.mode2v3
        echo *.perspectivev3
        echo !default.perspectivev3
        echo xcuserdata
        echo *.xccheckout
        echo *.moved-aside
        echo DerivedData
        echo *.hmap
        echo *.ipa
        echo *.xcuserstate
        echo.
        echo # Android/IntelliJ
        echo build/
        echo .idea
        echo .gradle
        echo local.properties
        echo *.iml
        echo *.hprof
        echo.
        echo # node.js
        echo node_modules/
        echo npm-debug.log
        echo yarn-error.log
        echo.
        echo # BUCK
        echo buck-out/
        echo \.buckd/
        echo *.keystore
        echo !debug.keystore
        echo.
        echo # Expo
        echo .expo/
        echo .expo-shared/
        echo dist/
        echo web-build/
        echo.
        echo # Environment
        echo .env
        echo .env.local
        echo.
        echo # Misc
        echo *.log
        echo *.swp
        echo *.swo
        echo *~
    ) > .gitignore
    echo ✅ .gitignore created
) else (
    echo ✅ .gitignore already exists
)
echo.

REM Step 3: Add all files
echo 📦 Adding files to git...
git add .
echo.

REM Step 4: Create initial commit
echo 💾 Creating initial commit...
git commit -m "Initial commit: PMP - Operators Mobile App with GitHub Actions build"
echo.

echo ========================================
echo ✅ Setup Complete!
echo ========================================
echo.
echo Next steps:
echo.
echo 1. Create a new repository on GitHub:
echo    https://github.com/new
echo    Name: pmp-operators-mobile
echo.
echo 2. Link this repository to GitHub:
echo    git remote add origin https://github.com/YOUR-USERNAME/pmp-operators-mobile.git
echo.
echo 3. Push to GitHub:
echo    git push -u origin main
echo.
echo 4. GitHub will automatically build your APK!
echo    Check: https://github.com/YOUR-USERNAME/pmp-operators-mobile/actions
echo.
pause
