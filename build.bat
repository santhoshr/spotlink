@echo off
setlocal enabledelayedexpansion

REM Spotlink Extension Build Script for Windows
REM Generates installable packages for Chrome and Firefox

echo.
echo 🚀 Building Spotlink Extension
echo ==================================================

REM Get version from manifest.json
for /f "tokens=2 delims=:, " %%a in ('findstr "version" manifest.json') do (
    set VERSION=%%a
    set VERSION=!VERSION:"=!
)

echo Building version: !VERSION!

REM Configuration
set EXTENSION_NAME=spotlink
set BUILD_DIR=build
set CHROME_DIR=%BUILD_DIR%\chrome
set FIREFOX_DIR=%BUILD_DIR%\firefox
set DIST_DIR=dist

REM Clean previous builds
echo.
echo 🧹 Cleaning previous builds...
if exist "%BUILD_DIR%" rmdir /s /q "%BUILD_DIR%"
if exist "%DIST_DIR%" rmdir /s /q "%DIST_DIR%"
mkdir "%BUILD_DIR%"
mkdir "%CHROME_DIR%"
mkdir "%FIREFOX_DIR%"
mkdir "%DIST_DIR%"

REM Files to copy
set FILES=browser-polyfill.js script.js options.html options.js storage.js style.css LICENSE README.md

echo.
echo 🏗️ Building Chrome version (Manifest V3)...
for %%f in (%FILES%) do (
    if exist "%%f" (
        copy "%%f" "%CHROME_DIR%\" >nul
        echo   ✓ Copied %%f
    ) else (
        echo   ✗ Warning: %%f not found
    )
)
xcopy "media" "%CHROME_DIR%\media\" /e /i /q >nul
copy "manifest.json" "%CHROME_DIR%\" >nul
echo   ✓ Using Manifest V3

echo.
echo 🏗️ Building Firefox version (Manifest V2)...
for %%f in (%FILES%) do (
    if exist "%%f" (
        copy "%%f" "%FIREFOX_DIR%\" >nul
        echo   ✓ Copied %%f
    ) else (
        echo   ✗ Warning: %%f not found
    )
)
xcopy "media" "%FIREFOX_DIR%\media\" /e /i /q >nul
copy "manifest_v2.json" "%FIREFOX_DIR%\manifest.json" >nul
echo   ✓ Using Manifest V2

REM Check if PowerShell is available for compression
where powershell >nul 2>nul
if %errorlevel% neq 0 (
    echo.
    echo ❌ Error: PowerShell not found. Cannot create zip files.
    echo Please install PowerShell or use a zip utility manually.
    pause
    exit /b 1
)

echo.
echo 📦 Creating Chrome package...
powershell -command "Compress-Archive -Path '%CHROME_DIR%\*' -DestinationPath '%DIST_DIR%\%EXTENSION_NAME%-chrome-v!VERSION!.zip' -Force"
echo   ✓ Created %EXTENSION_NAME%-chrome-v!VERSION!.zip

echo.
echo 📦 Creating Firefox package...
powershell -command "Compress-Archive -Path '%FIREFOX_DIR%\*' -DestinationPath '%DIST_DIR%\%EXTENSION_NAME%-firefox-v!VERSION!.xpi' -Force"
echo   ✓ Created %EXTENSION_NAME%-firefox-v!VERSION!.xpi

echo.
echo 📦 Creating source code archive...
powershell -command "Get-ChildItem -Path '.' -Exclude 'build','dist','.git*','*.log' | Compress-Archive -DestinationPath '%DIST_DIR%\%EXTENSION_NAME%-source-v!VERSION!.zip' -Force"
echo   ✓ Created %EXTENSION_NAME%-source-v!VERSION!.zip

echo.
echo 📝 Generating installation instructions...
(
echo # Spotlink Extension Installation Guide
echo.
echo ## Version: !VERSION!
echo.
echo ### Chrome Installation ^(Local^)
echo.
echo 1. Open Chrome and navigate to `chrome://extensions/`
echo 2. Enable "Developer mode" in the top right corner
echo 3. Click "Load unpacked" and select the `chrome` folder from the build directory
echo    
echo    **OR**
echo    
echo    Drag and drop `%EXTENSION_NAME%-chrome-v!VERSION!.zip` onto the extensions page
echo.
echo ### Firefox Installation ^(Local^)
echo.
echo #### Method 1: Temporary Installation ^(Development^)
echo 1. Open Firefox and navigate to `about:debugging`
echo 2. Click "This Firefox"
echo 3. Click "Load Temporary Add-on"
echo 4. Select the `manifest.json` file from the `firefox` folder
echo.
echo #### Method 2: Permanent Installation ^(Signed^)
echo 1. Open Firefox and navigate to `about:addons`
echo 2. Click the gear icon and select "Install Add-on From File"
echo 3. Select `%EXTENSION_NAME%-firefox-v!VERSION!.xpi`
echo.
echo **Note:** For permanent installation in Firefox without developer mode, the .xpi file needs to be signed by Mozilla.
echo.
echo ### Usage
echo.
echo 1. Go to the extension options and set your preferred activation key combination
echo 2. Press your chosen key combination on any webpage to activate Spotlink
echo 3. Type to search for links and press Enter to navigate
echo.
echo ### Default Settings
echo.
echo - Default activation: Semicolon key ^(no modifiers^)
echo - You can set any key with any combination of modifiers ^(Ctrl, Alt, Shift, Cmd/Meta^)
) > "%DIST_DIR%\INSTALLATION.md"
echo   ✓ Created INSTALLATION.md

echo.
echo ✅ Build completed successfully!
echo ==================================================
echo 📊 Build Summary:
echo   Version: !VERSION!
echo   Chrome package: %DIST_DIR%\%EXTENSION_NAME%-chrome-v!VERSION!.zip
echo   Firefox package: %DIST_DIR%\%EXTENSION_NAME%-firefox-v!VERSION!.xpi
echo   Source archive: %DIST_DIR%\%EXTENSION_NAME%-source-v!VERSION!.zip
echo   Installation guide: %DIST_DIR%\INSTALLATION.md
echo.
echo 🎉 Ready for distribution!
echo.
echo Next steps:
echo   • Test the packages on different browsers
echo   • For Chrome Web Store: Upload the .zip file
echo   • For Firefox Add-ons: Submit the .xpi file ^(requires signing^)
echo   • For local installation: Follow instructions in INSTALLATION.md
echo.
pause