# 🚀 Push Project to GitHub

## Choose Your Method

### Option A: Automated Setup (Recommended)
Use the provided `setup_github.bat` script for easy setup.

### Option B: Manual Setup
Follow the step-by-step guide below.

---

## Option A: Automated Setup (Easiest)

### Step 1: Install Git (if not installed)
1. Download from: https://git-scm.com/download/win
2. Install with default settings
3. Restart your terminal/IDE

### Step 2: Run the Setup Script
```bash
# Double-click the setup_github.bat file in your project folder
# OR run from command line:
setup_github.bat
```

The script will:
- ✅ Check Git installation
- ✅ Configure Git user settings
- ✅ Initialize repository
- ✅ Add all files
- ✅ Commit changes
- ✅ Ask for your GitHub username
- ✅ Push to GitHub

### Step 3: Complete Setup
After the script runs successfully, your repository will be live on GitHub!

---

## Option B: Manual Setup

### Step 1: Install Git

**Download and Install:**
1. Go to https://git-scm.com/download/win
2. Download the installer
3. Run installer with default settings
4. Verify installation:
   ```bash
   git --version
   ```

### Step 2: Configure Git

```bash
# Set your identity (replace with your actual details)
git config --global user.name "Your Full Name"
git config --global user.email "your.email@example.com"

# Verify
git config --global --list
```

### Step 3: Initialize Repository

```bash
# Navigate to project directory (if not already there)
cd c:\Users\batuh\PersonelTakipSistemi

# Initialize Git
git init

# Check status
git status
```

### Step 4: Add and Commit Files

```bash
# Add all files
git add .

# Commit with message
git commit -m "Initial commit - Complete employee attendance & payroll tracking system"

# Verify commit
git log --oneline
```

### Step 5: Create GitHub Repository

**Via GitHub Website:**
1. Go to https://github.com and sign in
2. Click "New repository" (green button)
3. Repository name: `personel-takip-sistemi`
4. Description: `Employee Attendance & Payroll Tracking System`
5. Make it **Public** (recommended for showcasing)
6. **❌ Don't initialize** with README, .gitignore, or license
7. Click "Create repository"

### Step 6: Connect and Push to GitHub

```bash
# Add remote repository (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/personel-takip-sistemi.git

# Push to GitHub
git push -u origin main
```

**Note:** You'll be prompted for credentials:
- **Username:** Your GitHub username
- **Password:** Use Personal Access Token (not your GitHub password)
  - Create token: https://github.com/settings/tokens
  - Give it `repo` permissions

---

## Step 7: Verify Upload

### Check Repository on GitHub
Visit: `https://github.com/YOUR_USERNAME/personel-takip-sistemi`

**Verify these files exist:**
- ✅ `app/` - Next.js pages and API routes
- ✅ `prisma/` - Database schema and migrations
- ✅ `components/` - UI components
- ✅ `lib/` - Utilities and helpers
- ✅ `package.json` - Dependencies
- ✅ `README.md` - Documentation
- ✅ `FINAL_DEPLOYMENT_GUIDE.md` - Deployment instructions

---

## Troubleshooting

### "git is not recognized"
**Solution:** Install Git from https://git-scm.com/download/win

### "Permission denied" or "Authentication failed"
**Solution:**
1. Go to https://github.com/settings/tokens
2. Generate new token with `repo` permissions
3. Use token as password when pushing

### "Repository not found"
**Solution:**
- Verify repository name on GitHub
- Check your GitHub username is correct
- Make sure repository was created successfully

### "fatal: remote origin already exists"
**Solution:**
```bash
git remote remove origin
git remote add origin https://github.com/YOUR_USERNAME/personel-takip-sistemi.git
```

### Large files blocked
**Solution:** Check `.gitignore` file includes:
```
node_modules/
.next/
.env*
*.db
*.sqlite
```

---

## Repository Structure

After successful upload, your GitHub repository should contain:

```
personel-takip-sistemi/
├── 📁 app/                          # Next.js App Router
│   ├── 📁 api/                     # Serverless API routes
│   │   ├── 📁 auth/                # Authentication
│   │   ├── 📁 attendance/          # Attendance endpoints
│   │   ├── 📁 cron/               # Cron jobs
│   │   └── 📁 employees/           # Employee management
│   ├── 📁 auth/                    # Auth pages
│   ├── 📁 employee/               # Employee dashboard
│   ├── 📁 manager/                # Manager pages
│   ├── 📁 login/                  # Login page
│   └── globals.css                # Global styles
├── 📁 components/                  # UI components
│   ├── 📁 ui/                     # Button, Skeleton
│   └── 📁 layout/                 # BottomNav, MobileLayout
├── 📁 lib/                        # Utilities
│   ├── auth.ts                    # NextAuth config
│   ├── jwt.ts                     # JWT utilities
│   ├── prisma.ts                  # Prisma client
│   └── attendance-utils.ts        # Time utilities
├── 📁 prisma/                     # Database
│   ├── schema.prisma              # Database schema
│   ├── 📁 migrations/            # DB migrations
│   └── seed.ts                    # Seed data
├── 📄 .env.example                # Environment variables
├── 📄 package.json                # Dependencies
├── 📄 next.config.js              # Next.js config
├── 📄 vercel.json                 # Vercel deployment
├── 📄 tailwind.config.ts          # Tailwind config
├── 📄 tsconfig.json               # TypeScript config
├── 📄 README.md                   # Project documentation
├── 📄 FINAL_DEPLOYMENT_GUIDE.md   # Deployment guide
├── 📄 DEPLOYMENT_TROUBLESHOOTING.md # Troubleshooting
├── 📄 GIT_SETUP_GUIDE.md          # Git setup guide
└── 📄 .gitignore                  # Git ignore rules
```

---

## 🎉 Success!

**Your repository is now live on GitHub!**

**URL:** `https://github.com/YOUR_USERNAME/personel-takip-sistemi`

### What's Next?

1. **⭐ Star your repository** (optional)
2. **Deploy to Vercel** using `FINAL_DEPLOYMENT_GUIDE.md`
3. **Share with team** or showcase your work
4. **Set up CI/CD** (optional advanced step)

### Vercel Deployment (Recommended)

After GitHub upload, deploy to Vercel:

1. Go to [vercel.com](https://vercel.com)
2. Click "Add New" → "Project"
3. Import your GitHub repository
4. Vercel auto-detects Next.js
5. Set environment variables (see `FINAL_DEPLOYMENT_GUIDE.md`)
6. Click "Deploy"

**Estimated deployment time:** 5-10 minutes

---

## Need Help?

- **Git Issues:** See `GIT_SETUP_GUIDE.md`
- **Deployment Issues:** See `DEPLOYMENT_TROUBLESHOOTING.md`
- **Project Details:** See `README.md`

---

**Time Estimate:** 15-30 minutes
**Difficulty:** Easy (with automated script)