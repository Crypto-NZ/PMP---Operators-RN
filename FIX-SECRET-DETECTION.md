# 🔒 Fix: GitHub Secret Detection Blocked Push

## ⚠️ The Problem

GitHub detected **Google OAuth tokens** in your git history and blocked the push for security.

```
remote: ──── Google OAuth Access Token ────────────────────────
remote: ──── Google OAuth Refresh Token ───────────────────────
error: failed to push some refs
```

**This is a GOOD thing!** GitHub is protecting you from accidentally exposing API keys.

---

## ✅ Solution: Clean Git History

You have **3 options** to fix this:

### Option 1: Reset and Recommit (EASIEST) ⭐

This creates a fresh git history without the secrets.

```powershell
cd "e:\apps\migration\PMP - Operators\mobile-app"

# 1. Check what the current remote is
git remote -v

# 2. Remove the git repository (keeps your files)
Remove-Item -Recurse -Force .git

# 3. Re-initialize git
git init
git branch -M main

# 4. Add all files (make sure .gitignore excludes sensitive files)
git add .

# 5. Create fresh commit
git commit -m "Initial commit: PMP Operators mobile app"

# 6. Add remote (replace with your actual repo URL)
git remote add origin https://github.com/Crypto-NZ/PMP---Operators-RN.git

# 7. Force push (this replaces all history)
git push -u origin main --force
```

**⚠️ WARNING:** This will replace ALL git history on GitHub!

---

### Option 2: Use BFG Repo-Cleaner (RECOMMENDED FOR SHARED REPOS)

If others are using this repository, use BFG to remove secrets from history:

```powershell
# 1. Install BFG (requires Java)
# Download from: https://rtyley.github.io/bfg-repo-cleaner/

# 2. Create a file with the secret patterns to remove
# (You'll need to identify the actual tokens from git history)

# 3. Run BFG to clean history
java -jar bfg.jar --delete-files "*.credentials" .
java -jar bfg.jar --replace-text passwords.txt .

# 4. Clean up
git reflog expire --expire=now --all
git gc --prune=now --aggressive

# 5. Force push
git push origin main --force
```

---

### Option 3: Create New Repository (CLEANEST)

Start fresh with a new GitHub repository:

```powershell
# 1. Create new repo on GitHub
# Go to: https://github.com/new
# Name it: pmp-operators-mobile-clean

# 2. In your mobile-app folder:
cd "e:\apps\migration\PMP - Operators\mobile-app"

# 3. Remove old git
Remove-Item -Recurse -Force .git

# 4. Initialize fresh repo
git init
git branch -M main

# 5. Add files
git add .
git commit -m "Initial commit: PMP Operators mobile app"

# 6. Connect to NEW repository
git remote add origin https://github.com/Crypto-NZ/pmp-operators-mobile-clean.git

# 7. Push
git push -u origin main
```

---

## 🔍 Finding the Secrets

To see where the secrets are in your git history:

```powershell
# Search all commits for "oauth" or "token"
git log -S "oauth" --all --pretty=format:"%H %s"
git log -S "ya29" --all --pretty=format:"%H %s"

# Show file contents from a specific commit
git show <commit-hash>:path/to/file
```

---

## 🛡️ Preventing Future Issues

### 1. Update .gitignore

Make sure these are in your `.gitignore`:

```
# Secrets and credentials
.env
.env.*
*.credentials
*.key
*.pem
secrets.json
google-services.json
GoogleService-Info.plist

# Expo
.expo/
.expo-shared/

# Build outputs
android/app/build/
ios/build/
*.apk
*.aab
*.ipa
```

### 2. Use Environment Variables

Never hardcode secrets in code. Use environment variables:

```typescript
// ❌ BAD
const API_KEY = "AIzaSyCMAog5ECNuXSoH6R8EUFg6Jqi7PyQXaPo";

// ✅ GOOD
const API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY;
```

### 3. Use GitHub Secrets

For GitHub Actions, store secrets in repository settings:

1. Go to: `https://github.com/YOUR-REPO/settings/secrets/actions`
2. Click "New repository secret"
3. Add your API keys there
4. Reference in workflow: `${{ secrets.GOOGLE_MAPS_KEY }}`

---

## 🚀 Recommended Steps (Quick Fix)

**I recommend Option 1** (Reset and Recommit) since this appears to be a new repository:

```powershell
# Run these commands:
cd "e:\apps\migration\PMP - Operators\mobile-app"
Remove-Item -Recurse -Force .git
git init
git branch -M main
git add .
git commit -m "Initial commit: PMP Operators mobile app with GitHub Actions"
git remote add origin https://github.com/Crypto-NZ/PMP---Operators-RN.git
git push -u origin main --force
```

**This will:**
- ✅ Remove all git history (including secrets)
- ✅ Create fresh commit with current code
- ✅ Push to GitHub successfully
- ✅ GitHub Actions will start building immediately

---

## ⚠️ Important Notes

1. **The Google Maps API key in `app.json` is PUBLIC** - This is normal for mobile apps. Just make sure to restrict it in Google Cloud Console to only work with your app's package name.

2. **OAuth tokens are PRIVATE** - These should NEVER be in git. They were likely added accidentally during development/testing.

3. **After cleaning history**, the old commits with secrets will still exist on GitHub for a short time. If you're concerned, you can:
   - Delete the repository and create a new one
   - Contact GitHub support to purge the cache
   - Revoke the exposed tokens in Google Cloud Console

---

## 🆘 Need Help?

If you're unsure which option to choose:

- **New project, just you working on it?** → Use Option 1 (Reset)
- **Shared with team, need to preserve history?** → Use Option 2 (BFG)
- **Want to be extra safe?** → Use Option 3 (New repo)

---

## ✅ After Fixing

Once you successfully push:

1. Go to: `https://github.com/Crypto-NZ/PMP---Operators-RN/actions`
2. Watch your APK build in 5-10 minutes
3. Download from Artifacts section
4. Install on your device
5. Celebrate! 🎉
