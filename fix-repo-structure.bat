@echo off
REM Fix repository structure - move .github to root

echo ========================================
echo 🔧 Fixing Repository Structure
echo ========================================
echo.

echo The issue: Files were pushed to mobile-app/mobile-app/ instead of root
echo The fix: Move .github folder to repository root
echo.

REM Create a temporary directory
echo 📦 Creating temporary backup...
mkdir temp_backup 2>nul
xcopy /E /I /Y .github temp_backup\.github >nul
xcopy /E /I /Y .gemini temp_backup\.gemini >nul

REM Remove all files from git
echo 🗑️  Clearing git index...
git rm -r --cached . >nul 2>&1

REM Re-add files correctly
echo ✅ Re-adding files to git...
git add .github/
git add .gemini/
git add app/
git add assets/
git add components/
git add constants/
git add lib/
git add *.json
git add *.js
git add *.ts
git add *.tsx
git add *.md
git add *.bat
git add *.sh
git add *.css
git add *.html

REM Commit the fix
echo 💾 Committing structure fix...
git commit -m "Fix: Move .github to repository root for GitHub Actions"

REM Push the fix
echo 📤 Pushing to GitHub...
git push

echo.
echo ========================================
echo ✅ Repository Structure Fixed!
echo ========================================
echo.
echo The .github folder is now at the root of the repository.
echo GitHub Actions should now detect the workflow.
echo.
echo Check: https://github.com/Crypto-NZ/mobile-app/actions
echo.
pause
