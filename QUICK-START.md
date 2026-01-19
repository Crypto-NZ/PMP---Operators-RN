# 🎯 Quick Start: Free APK Build

## ✅ RECOMMENDED: GitHub Actions (Easiest!)

### One-Time Setup:

**The mobile-app needs its own GitHub repository (separate from your Next.js project)**

1. **Initialize the mobile-app repository:**
   ```bash
   cd "e:\apps\migration\PMP - Operators\mobile-app"
   .\setup-git.bat
   ```

2. **Create a new repository on GitHub:**
   - Go to https://github.com/new
   - Name it: `pmp-operators-mobile` (or any name)
   - **Don't** initialize with README
   - Click "Create repository"

3. **Link and push:**
   ```bash
   git remote add origin https://github.com/YOUR-USERNAME/pmp-operators-mobile.git
   git push -u origin main
   ```

### Every Time You Want to Build:
1. **Option A - Automatic:** Just push your code
   ```bash
   git add .
   git commit -m "Update app"
   git push
   ```

2. **Option B - Manual:** Go to GitHub → Actions → "Build Android APK" → "Run workflow"

### Download Your APK:
1. Go to your GitHub repository
2. Click "Actions" tab
3. Click on the latest workflow run
4. Scroll down to "Artifacts"
5. Download `PMP-Operators-xxxxx.zip`
6. Extract to get `app-release.apk`

**Build time:** 5-10 minutes  
**Cost:** FREE (2,000 minutes/month included)

---

## 🏠 Alternative: Local Build

### If you have Android Studio installed:

```bash
cd mobile-app
npm install
npx expo prebuild --platform android --clean
cd android
gradlew assembleRelease
```

APK location: `mobile-app/android/app/build/outputs/apk/release/app-release.apk`

---

## 📱 Install APK on Device

1. Transfer APK to your Android phone
2. Settings → Security → Enable "Install Unknown Apps"
3. Open the APK file
4. Tap "Install"

---

## 🔄 Update Process

1. Make code changes
2. Test locally: `npm start`
3. Commit and push
4. GitHub builds new APK automatically
5. Download from Actions artifacts
6. Share with users

---

## 💡 Pro Tips

- **First build takes ~10 minutes** (downloads dependencies)
- **Subsequent builds take ~5 minutes**
- **Artifacts are kept for 30 days**
- **You can trigger builds manually** from GitHub Actions UI
- **Tag releases** to create GitHub Releases with APK attached

### Create a Release:
```bash
git tag v1.0.0
git push origin v1.0.0
```
This creates a release with the APK attached!

---

## 🆘 Troubleshooting

### Build fails on GitHub?
- Check the Actions log for errors
- Make sure `package-lock.json` is committed
- Verify `android/gradle.properties` is committed

### Can't find the APK?
- Go to Actions → Click the workflow run → Scroll to "Artifacts"
- Download and unzip the artifact

### Want faster builds?
- Use GitHub's cache (already configured)
- Only build when mobile-app changes (already configured)

---

## 📊 Cost Comparison

| Method | Time | Cost | Difficulty |
|--------|------|------|------------|
| GitHub Actions | 5-10 min | FREE | ⭐ |
| Local Build | 5-10 min | FREE | ⭐⭐ |
| EAS Free | 2+ hours | FREE | ⭐ |
| EAS Paid | 5-10 min | $29/mo | ⭐ |

**You're saving $29/month by using GitHub Actions!** 💰
