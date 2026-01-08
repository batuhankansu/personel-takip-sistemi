@echo off
echo ========================================
echo   Personel Takip Sistemi - GitHub Setup
echo ========================================
echo.

echo Step 1: Checking Git installation...
git --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Git is not installed!
    echo Please install Git first from: https://git-scm.com/download/win
    echo Then run this script again.
    pause
    exit /b 1
)
echo ✓ Git is installed
echo.

echo Step 2: Checking if already a Git repository...
if exist .git (
    echo ✓ Git repository already initialized
) else (
    echo Initializing Git repository...
    git init
    echo ✓ Git repository initialized
)
echo.

echo Step 3: Configuring Git (if not already configured)...
git config --global user.name >nul 2>&1
if errorlevel 1 (
    set /p git_name="Enter your full name for Git: "
    git config --global user.name "%git_name%"
    echo ✓ Git user name configured
) else (
    echo ✓ Git user name already configured
)

git config --global user.email >nul 2>&1
if errorlevel 1 (
    set /p git_email="Enter your email for Git (same as GitHub): "
    git config --global user.email "%git_email%"
    echo ✓ Git email configured
) else (
    echo ✓ Git email already configured
)
echo.

echo Step 4: Adding all files to Git...
git add .
echo ✓ Files added to staging area
echo.

echo Step 5: Committing files...
git commit -m "Initial commit - Complete employee attendance & payroll tracking system" 2>nul
if errorlevel 1 (
    echo Note: No changes to commit (files may already be committed)
) else (
    echo ✓ Files committed successfully
)
echo.

echo Step 6: GitHub repository setup...
echo IMPORTANT: Before continuing, make sure you have:
echo 1. Created a GitHub account at https://github.com
echo 2. Created a new repository named "personel-takip-sistemi"
echo.
set /p ready="Have you created the GitHub repository? (y/n): "
if /i not "%ready%"=="y" (
    echo Please create the repository first, then run this script again.
    echo Instructions: https://github.com/new
    echo Repository name: personel-takip-sistemi
    echo Make it Public or Private as preferred
    pause
    exit /b 1
)

echo.
set /p github_username="Enter your GitHub username: "
set repo_url=https://github.com/%github_username%/personel-takip-sistemi.git

echo Checking if remote origin exists...
git remote get-url origin >nul 2>&1
if errorlevel 1 (
    echo Adding remote origin...
    git remote add origin %repo_url%
    echo ✓ Remote origin added
) else (
    echo ✓ Remote origin already exists
    git remote set-url origin %repo_url%
    echo ✓ Remote origin updated
)
echo.

echo Step 7: Pushing to GitHub...
echo Note: You may be prompted for your GitHub username and password/token
echo If using 2FA, use a Personal Access Token instead of password
echo Create token at: https://github.com/settings/tokens
echo.
git push -u origin main
if errorlevel 1 (
    echo.
    echo ERROR: Push failed!
    echo.
    echo Possible solutions:
    echo 1. Check your GitHub username is correct
    echo 2. Make sure the repository exists on GitHub
    echo 3. Use a Personal Access Token if you have 2FA enabled
    echo 4. Check your internet connection
    echo.
    echo For help, see: GIT_SETUP_GUIDE.md
    pause
    exit /b 1
)
echo.
echo ========================================
echo 🎉 SUCCESS! Project uploaded to GitHub
echo ========================================
echo.
echo Repository URL: https://github.com/%github_username%/personel-takip-sistemi
echo.
echo Next steps:
echo 1. Open the repository URL above
echo 2. Verify all files are uploaded
echo 3. Deploy to Vercel using FINAL_DEPLOYMENT_GUIDE.md
echo.
echo For deployment help, see: FINAL_DEPLOYMENT_GUIDE.md
echo For troubleshooting, see: DEPLOYMENT_TROUBLESHOOTING.md
echo.
pause