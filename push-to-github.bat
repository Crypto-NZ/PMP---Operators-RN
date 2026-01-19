@echo off
REM Push mobile app to GitHub (PMP---Operators-RN repository)

echo ========================================
echo 🚀 Pushing Mobile App to GitHub
echo ========================================
echo.

echo Repository: https://github.com/Crypto-NZ/PMP---Operators-RN
echo.

REM Check if git is initialized
if not exist ".git" (
    echo 📦 Initializing Git repository...
    git init
    git branch -M main
    echo ✅ Git initialized
) else (
    echo ✅ Git already initialized
)
echo.

REM Add all files
echo 📝 Adding files...
git add .
echo.

REM Commit
echo 💾 Creating commit...
git commit -m "Initial commit: PMP Operators mobile app with GitHub Actions"
echo.

REM Check if remote exists
git remote get-url origin >nul 2>&1
if %errorlevel% neq 0 (
    echo 🔗 Adding remote repository...
    git remote add origin https://github.com/Crypto-NZ/PMP---Operators-RN.git
) else (
    echo ✅ Remote already configured
)
echo.

REM Push to GitHub
echo 📤 Pushing to GitHub...
git push -u origin main
echo.

if %errorlevel% equ 0 (
    echo ========================================
    echo ✅ SUCCESS!
    echo ========================================
    echo.
    echo Your mobile app is now on GitHub!
    echo.
    echo Next steps:
    echo 1. Go to: https://github.com/Crypto-NZ/PMP---Operators-RN/actions
    echo 2. Click "Build Mobile App APK"
    echo 3. Click "Run workflow"
    echo 4. Wait 5-10 minutes
    echo 5. Download your APK!
    echo.
) else (
    echo ========================================
    echo ❌ Push failed
    echo ========================================
    echo.
    echo This might be because:
    echo - You need to authenticate with GitHub
    echo - The repository doesn't exist
    echo - You don't have permission
    echo.
    echo Try pushing manually or check your GitHub credentials.
    echo.
)

pause
