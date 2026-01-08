# 🚀 Git Setup & GitHub Upload Guide

## Step 1: Install Git

### Option A: Install Git for Windows
1. **Download Git:**
   - Go to https://git-scm.com/download/win
   - Download the latest version for Windows

2. **Install Git:**
   - Run the installer
   - Use default settings (recommended)
   - Choose "Git from the command line and also from 3rd-party software"

3. **Verify Installation:**
   ```bash
   git --version
   ```
   Should show: `git version 2.x.x`

### Option B: Use Git in VS Code/Cursor
1. **Open Terminal in your IDE**
2. **Try Git commands** - if not found, install via Option A

---

## Step 2: Configure Git

After installing Git, configure your identity:

```bash
# Set your name
git config --global user.name "Your Full Name"

# Set your email (use the same email as your GitHub account)
git config --global user.email "your.email@example.com"

# Verify configuration
git config --global --list
```

---

## Step 3: Initialize Git Repository

```bash
# Navigate to your project directory
cd c:\Users\batuh\PersonelTakipSistemi

# Initialize Git repository
git init

# Add all files to staging
git add .

# Check status
git status
```

---

## Step 4: Create GitHub Repository

### Method 1: GitHub Website
1. **Go to GitHub.com**
2. **Sign in** to your GitHub account
3. **Click "New repository"** (green button)
4. **Repository Settings:**
   - **Repository name:** `personel-takip-sistemi`
   - **Description:** `Employee Attendance & Payroll Tracking System`
   - **Visibility:** Public (or Private if preferred)
   - **❌ Don't initialize** with README, .gitignore, or license (we already have these)
5. **Click "Create repository"**

### Method 2: GitHub CLI (Recommended)
```bash
# Install GitHub CLI if not installed
# Download from: https://cli.github.com/

# Authenticate with GitHub
gh auth login

# Create repository
gh repo create personel-takip-sistemi --public --source=. --remote=origin --push
```

---

## Step 5: Connect to GitHub & Push

### If you created repo on GitHub website:

```bash
# Add remote repository (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/personel-takip-sistemi.git

# Push to GitHub
git push -u origin main
```

### If you used GitHub CLI:

The repository should already be connected and pushed. Verify with:

```bash
# Check remote
git remote -v

# Check if pushed
git log --oneline
```

---

## Step 6: Verify Upload

1. **Go to your GitHub repository:**
   ```
   https://github.com/YOUR_USERNAME/personel-takip-sistemi
   ```

2. **Check that all files are uploaded:**
   - ✅ `app/` directory with all pages and API routes
   - ✅ `prisma/` with schema and migrations
   - ✅ `components/` with UI components
   - ✅ `lib/` with utilities
   - ✅ `package.json`, `next.config.js`, `vercel.json`
   - ✅ All documentation files

3. **Verify the repository structure** matches your local project

---

## Troubleshooting

### Issue: "git is not recognized"
**Solution:** Install Git using Option A above

### Issue: "fatal: remote origin already exists"
**Solution:**
```bash
# Remove existing remote
git remote remove origin

# Add new remote
git remote add origin https://github.com/YOUR_USERNAME/personel-takip-sistemi.git
```

### Issue: "Permission denied" or "Authentication failed"
**Solution:**
```bash
# Use Personal Access Token instead of password
# 1. Go to GitHub → Settings → Developer settings → Personal access tokens
# 2. Generate new token with repo permissions
# 3. Use token as password when pushing
```

### Issue: "fatal: The current branch main has no upstream branch"
**Solution:**
```bash
# Push and set upstream
git push --set-upstream origin main
```

### Issue: Large files blocked
**Solution:** Check if any large files are in `.gitignore`
- Database files (.db, .sqlite)
- Node modules (should be gitignored)
- Build files (should be gitignored)

### Issue: "Repository not found" or "Repository is empty"
**Solution:**
1. Verify repository name on GitHub
2. Check that repository was created successfully
3. Verify your GitHub username is correct

---

## Complete Command Sequence

```bash
# 1. Configure Git (do this once)
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"

# 2. Initialize repository
cd c:\Users\batuh\PersonelTakipSistemi
git init

# 3. Add and commit all files
git add .
git commit -m "Initial commit - Complete employee tracking system"

# 4. Connect to GitHub (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/personel-takip-sistemi.git

# 5. Push to GitHub
git push -u origin main
```

---

## Repository Contents

Your GitHub repository should contain:

```
personel-takip-sistemi/
├── app/                          # Next.js App Router
│   ├── api/                     # Serverless API routes
│   ├── auth/                    # Authentication pages
│   ├── employee/                # Employee dashboard
│   ├── manager/                 # Manager pages
│   ├── login/                   # Login page
│   └── globals.css              # Styles
├── components/                   # UI components
│   ├── ui/                      # Button, Skeleton
│   └── layout/                  # BottomNav, MobileLayout
├── lib/                         # Utilities
│   ├── auth.ts                  # NextAuth config
│   ├── jwt.ts                   # JWT utilities
│   ├── prisma.ts                # Prisma client
│   └── attendance-utils.ts      # Time utilities
├── prisma/                      # Database
│   ├── schema.prisma            # Database schema
│   ├── migrations/              # DB migrations
│   └── seed.ts                  # Seed data
├── .env.example                 # Environment variables
├── package.json                 # Dependencies
├── next.config.js              # Next.js config
├── vercel.json                  # Vercel deployment
├── tailwind.config.ts          # Tailwind config
├── tsconfig.json               # TypeScript config
├── README.md                    # Project documentation
├── VERCEL_DEPLOYMENT.md        # Deployment guide
├── FINAL_DEPLOYMENT_GUIDE.md   # Quick deployment
├── DEPLOYMENT_TROUBLESHOOTING.md # Troubleshooting
├── GIT_SETUP_GUIDE.md          # This guide
└── .gitignore                  # Git ignore rules
```

---

## Next Steps After Upload

1. **Deploy to Vercel:**
   - Connect GitHub repo to Vercel
   - Follow `FINAL_DEPLOYMENT_GUIDE.md`

2. **Set up CI/CD:**
   - Enable GitHub Actions (optional)
   - Configure automated testing

3. **Collaborate:**
   - Invite team members
   - Set up branch protection rules
   - Use Issues and Projects for task management

---

## 🎉 Success!

Once uploaded, your repository will be available at:
```
https://github.com/YOUR_USERNAME/personel-takip-sistemi
```

**Ready for:** Vercel deployment, collaboration, version control

---

**Need Help?**
- Check this guide for common issues
- GitHub Docs: https://docs.github.com/en/get-started
- GitHub CLI: https://cli.github.com/manual/

---

**Time Estimate:** 15-30 minutes