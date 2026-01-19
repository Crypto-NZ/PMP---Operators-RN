# 🎯 IMPORTANT: Mobile App Repository Setup

## Why a Separate Repository?

Your project structure:
```
PMP - Operators/
├── (Next.js website files)     ← Already on GitHub
└── mobile-app/                 ← Needs its OWN GitHub repo
    ├── .github/
    │   └── workflows/
    │       └── build-android.yml  ✅ Already created!
    ├── app/
    ├── components/
    └── package.json
```

**The mobile app is a separate project and should have its own repository.**

---

## 🚀 Quick Setup (3 Steps)

### Step 1: Initialize Git in mobile-app

```bash
cd "e:\apps\migration\PMP - Operators\mobile-app"
.\setup-git.bat
```

**What this does:**
- ✅ Creates a git repository in the mobile-app folder
- ✅ Creates .gitignore (excludes node_modules, build files, etc.)
- ✅ Makes initial commit with all your files
- ✅ Includes the GitHub Actions workflow

**Time:** 30 seconds

---

### Step 2: Create GitHub Repository

1. Go to: **https://github.com/new**
2. Repository name: `pmp-operators-mobile`
3. **IMPORTANT:** Don't check "Initialize with README"
4. Click "Create repository"

**Time:** 1 minute

---

### Step 3: Push to GitHub

GitHub will show you commands. Use these:

```bash
cd "e:\apps\migration\PMP - Operators\mobile-app"
git remote add origin https://github.com/YOUR-USERNAME/pmp-operators-mobile.git
git push -u origin main
```

**Replace `YOUR-USERNAME` with your actual GitHub username!**

**Time:** 30 seconds

---

## ✨ What Happens Next?

1. **GitHub Actions starts automatically** when you push
2. **Builds your APK** in 5-10 minutes
3. **Saves it as an artifact** you can download

### To download your APK:
1. Go to: `https://github.com/YOUR-USERNAME/pmp-operators-mobile/actions`
2. Click the latest workflow run
3. Scroll to "Artifacts"
4. Download `PMP-Operators-xxxxx.zip`
5. Extract to get `app-release.apk`

---

## 🔄 Future Updates

After the initial setup, updating is easy:

```bash
cd "e:\apps\migration\PMP - Operators\mobile-app"

# Make your code changes, then:
git add .
git commit -m "Update app"
git push
```

GitHub automatically builds a new APK every time you push! 🎉

---

## 📊 Repository Structure

You'll end up with **TWO** repositories:

### 1. Main Project (Next.js website)
- Repository: `PMP---Operators` (or similar)
- Contains: Website, dashboard, backend
- Already exists ✅

### 2. Mobile App (React Native/Expo)
- Repository: `pmp-operators-mobile` (new!)
- Contains: Mobile app only
- **You're creating this now** 🆕

This is the **correct** way to organize separate projects!

---

## 🆘 Troubleshooting

### "fatal: not a git repository"
→ You're in the wrong folder. Make sure you're in `mobile-app`:
```bash
cd "e:\apps\migration\PMP - Operators\mobile-app"
```

### "remote origin already exists"
→ Remove it first:
```bash
git remote remove origin
git remote add origin https://github.com/YOUR-USERNAME/pmp-operators-mobile.git
```

### "failed to push"
→ Make sure you created the GitHub repo and used the correct URL

### "Permission denied"
→ You need to authenticate with GitHub. Use GitHub Desktop or set up SSH keys.

---

## ✅ Checklist

- [ ] Run `setup-git.bat` in mobile-app folder
- [ ] Create new GitHub repository called `pmp-operators-mobile`
- [ ] Link local repo to GitHub with `git remote add origin`
- [ ] Push to GitHub with `git push -u origin main`
- [ ] Check GitHub Actions tab to see build running
- [ ] Download APK from Actions artifacts

---

## 🎊 Ready?

Run this command now:

```bash
cd "e:\apps\migration\PMP - Operators\mobile-app"
.\setup-git.bat
```

Then follow the on-screen instructions! 🚀
