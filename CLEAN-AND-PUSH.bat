@echo off
echo ================================================================
echo  CLEAN GIT HISTORY AND PUSH TO GITHUB
echo ================================================================
echo.
echo This script will:
echo 1. Create a fresh git repository (removes old history with secrets)
echo 2. Commit all current files
echo 3. Push to GitHub: https://github.com/Crypto-NZ/PMP---Operators-RN.git
echo.
echo WARNING: This will REPLACE all git history on GitHub!
echo.
pause

cd /d "%~dp0.."
echo.
echo Current directory: %CD%
echo.

echo Step 1: Backing up .git folder...
if exist ".git" (
    if exist ".git.backup" rmdir /s /q ".git.backup"
    move ".git" ".git.backup"
    echo ✓ Backup created: .git.backup
) else (
    echo ! No .git folder found
)
echo.

echo Step 2: Initializing fresh git repository...
git init
git branch -M main
echo ✓ Fresh repository created
echo.

echo Step 3: Adding all files...
git add .
echo ✓ Files staged
echo.

echo Step 4: Creating commit...
git commit -m "Initial commit: PMP Operators - Next.js website and React Native mobile app"
echo ✓ Commit created
echo.

echo Step 5: Adding remote...
git remote add origin https://github.com/Crypto-NZ/PMP---Operators-RN.git
echo ✓ Remote added
echo.

echo Step 6: Pushing to GitHub (force push)...
echo.
echo This will replace all history on GitHub!
echo Press Ctrl+C to cancel, or
pause

git push -u origin main --force
echo.

if %ERRORLEVEL% EQU 0 (
    echo ================================================================
    echo  ✓ SUCCESS! Code pushed to GitHub!
    echo ================================================================
    echo.
    echo Next steps:
    echo 1. Visit: https://github.com/Crypto-NZ/PMP---Operators-RN/actions
    echo 2. Watch your APK build (5-10 minutes)
    echo 3. Download from Artifacts section
    echo.
    echo You can delete the backup: .git.backup
    echo.
) else (
    echo ================================================================
    echo  ✗ PUSH FAILED!
    echo ================================================================
    echo.
    echo Restoring backup...
    if exist ".git.backup" (
        if exist ".git" rmdir /s /q ".git"
        move ".git.backup" ".git"
        echo ✓ Backup restored
    )
    echo.
    echo Common issues:
    echo - Authentication required (use GitHub Desktop or Personal Access Token)
    echo - Network connection
    echo - Repository doesn't exist
    echo.
    echo Check the error message above for details.
    echo.
)

pause
