# Accessibility — BrailleBridge

| Field | Value |
|---|---|
| **Application Name** | Accessibility |
| **Domain** | BrailleBridge |
| **Problem Description & Solution** | Convert printed text to Braille output |
| **Application Outcome / Use** | Increase print access for blind users |

---

## 1. Your Laptop Compatibility & K7 Antivirus Condition

You do **not** need **MSYS2** to build this Android `.apk` project.

### Why K7 Antivirus matters here
- An **expired** K7 Antivirus stops receiving virus definitions and can leave behind outdated drivers/scan rules that interfere with Linux-like toolchains such as MSYS2.
- **Recommended fix (safe & official):**
  1. Either **renew K7 Antivirus**, **or** uninstall K7 properly from **Windows Settings → Apps → Installed apps** and restart your laptop.
  2. Once K7 is removed, **Windows Security (Microsoft Defender)** activates automatically for free and does not normally break Node.js, Git, or VS Code.

### Tool-by-Tool Support Check (from what you listed)

| Tool | Needed for BrailleBridge APK? | Role |
|---|---|---|
| **VS Code** | **Yes** | Main code editor and build runner (`.vscode/tasks.json`) |
| **Node.js (LTS)** | **Yes (for local builds)** | Runs npm and Capacitor CLI to package the app into `.apk` |
| **Git Bash / Git** | **Yes** | Used to push your code to GitHub (cloud `.apk` build) and run commands |
| **Live Server (VS Code extension)** | **Yes** | Instant preview of `www/index.html` while developing |
| **Antigravity / OpenCode** | **Optional (helpful)** | AI coding assistants for writing and improving code |
| **Common Template** | **Optional** | HTML/CSS/JS starter reference (already included here!) |
| **C / C++ Compiler** | **No** | Not required for this web-to-Android Braille app |
| **MSYS2** | **No** | Completely avoided by using Capacitor + VS Code / GitHub Actions |
| **Keylogger** | **NO — Remove if unknown!** | Not part of app development and is a serious security/privacy risk, especially with an expired antivirus. Run a Windows Security scan and remove any unknown keylogger program. |

---

## 2. Step-by-Step Guide to Run & Develop in VS Code

1. Open **VS Code**.
2. Go to **File → Open Folder...** and select:
   ```text
   C:\Users\Star\.gemini\antigravity\scratch\braillebridge-accessibility
   ```
3. To preview the app immediately:
   - Open `www/index.html`.
   - Click **Go Live** (Live Server) in the bottom-right corner of VS Code.
4. Test the features:
   - Type printed text or tap **Quick samples** (`Hello World`, `Medicine Label`, `Signboard`).
   - Toggle **Light / Dark / High Contrast** and **A+ / A-** text size.
   - Click **Read Aloud** for Text-to-Speech.
   - Click **Scan Image (OCR)** to extract printed text from a photo (requires internet once to load Tesseract.js).
   - Click **Download .brf** to export an embosser-ready Braille ASCII file.
   - Switch to **Braille → Text** mode to decode Unicode Braille back into printed text.

---

## 3. Two Ways to Create the `.apk` File in VS Code

### Option A (Easiest — Works Even Without Node.js / Java / Android Studio!)
Use the included **GitHub Actions** workflow ([`.github/workflows/build-apk.yml`](.github/workflows/build-apk.yml)).

1. Create a free repository on [github.com](https://github.com) (e.g. `accessibility-braillebridge`).
2. In VS Code Terminal (Git Bash or PowerShell), run:
   ```bash
   git init
   git add .
   git commit -m "Initial Accessibility BrailleBridge app"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/accessibility-braillebridge.git
   git push -u origin main
   ```
3. Open your repository on GitHub → click the **Actions** tab → open the latest **Build Android APK** run.
4. When it turns green, scroll to **Artifacts** and download **`Accessibility-BrailleBridge-APK`**.
5. Unzip it to get `Accessibility-BrailleBridge-debug.apk` and install it on your Android phone!

### Option B (Build `.apk` Locally in VS Code)
Use the included VS Code task + build scripts ([`build-apk.ps1`](build-apk.ps1), [`build-apk.bat`](build-apk.bat), [`.vscode/tasks.json`](.vscode/tasks.json)).

1. Install **Node.js LTS** from `https://nodejs.org/`
2. Install **Eclipse Temurin JDK 17** from `https://adoptium.net/`
3. Install **Android SDK** (via Android Studio or Android Command-Line Tools) and set `ANDROID_HOME`.
4. In VS Code press **`Ctrl + Shift + P`** → **Tasks: Run Task**:
   - First run **`BrailleBridge: Check APK Prerequisites`** to verify everything.
   - Then run **`BrailleBridge: Build Debug APK (Local)`** (or press **`Ctrl + Shift + B`**).
   - Or double-click **`build-apk.bat`** in File Explorer!
5. Your `.apk` file will appear at:
   ```text
   Accessibility-BrailleBridge-debug.apk
   ```

---

## 4. College Prompt Requirement (25–30 Prompts)

See [`PROMPTS_LOG.md`](PROMPTS_LOG.md) for a ready-to-submit **28-prompt development log** covering planning, Braille engine, OCR, speech, accessibility themes, Capacitor packaging, VS Code APK script, and cloud APK workflow.
