# College Prompt Log — Accessibility (BrailleBridge)

- **Application Name:** Accessibility
- **Domain:** BrailleBridge
- **Problem Statement & Solution:** Convert printed text to Braille output
- **Application Outcome / Use:** Increase print access for blind users
- **Total Prompts:** 28 (meets the 25–30 minimum prompt requirement)

---

| # | Prompt Stage | Prompt Used | Outcome / Deliverable |
|---|---|---|---|
| 1 | Project Planning | Define the system architecture for a mobile app named "Accessibility" in the "BrailleBridge" domain that converts printed text to Braille without requiring MSYS2. | Selected HTML/CSS/JS + Capacitor Android wrapper for VS Code and cloud `.apk` builds. |
| 2 | Folder Structure | Create a clean folder structure separating web app code (`www/`), VS Code build tasks (`.vscode/`), and Android APK automation (`.github/workflows/`). | Organized project skeleton ready for VS Code and Git. |
| 3 | Core Braille Spec | Map English Grade 1 Braille dot numbers (1–6) to Unicode Braille patterns (`U+2800`–`U+283F`) using bitmask conversion. | Implemented `dotsToMask()` and `dotsToUnicode()` in `www/braille.js`. |
| 4 | BRF Standard | Add North American Braille ASCII (`.brf`) encoding so converted output can be sent directly to Braille embossers. | Added 64-entry `BRF_TABLE` and `dotsToBrf()` helper. |
| 5 | Alphabet Mapping | Implement full lowercase and uppercase `a–z` mapping with Grade 1 capital indicator prefix (`⠠`, dot 6). | Accurate single-letter capitalization in Unicode and BRF. |
| 6 | Number Handling | Implement numeric mode (`⠼`, dots 3-4-5-6) so digits `0–9` map to `j, a–i`, including decimal points and numeric commas. | Proper number sequences with automatic exit on space/punctuation. |
| 7 | Letter Indicator | Cancel numeric mode using letter indicator (`⠰`, dots 5-6) when letters `a–j` immediately follow a digit (e.g., `1a`). | Prevents ambiguity between digits and letters `a–j`. |
| 8 | Punctuation Rules | Add Grade 1 punctuation support for comma, semicolon, colon, period, exclamation, question mark, apostrophe, hyphen, slash, and common symbols. | Reliable real-world signboard and document conversion. |
| 9 | Smart Quotes | Distinguish opening (`⠦`) and closing (`⠴`) double quotation marks automatically during conversion. | Improved literary Braille accuracy for passages. |
| 10 | Reverse Conversion | Add a Braille-to-Text decoder (`brailleToText()`) so sighted helpers or students can verify Unicode Braille strings back into English. | Added bidirectional mode switch (`Text → Braille` / `Braille → Text`). |
| 11 | Conversion Stats | Compute live metrics: source character count, total Braille cells generated, and raised dot count. | Live stats pill shown beside output heading. |
| 12 | Accessible HTML Layout | Design a semantic HTML5 layout with `header`, `main`, `section`, `footer`, skip-to-content link, and ARIA live announcements. | Screen-reader-friendly foundation in `www/index.html`. |
| 13 | Mobile-First Styling | Create responsive CSS styling with minimum 44px touch targets, clear focus outlines, and clean card layout for phones and desktops. | Styled `www/styles.css` for Android screens and Live Server preview. |
| 14 | Accessibility Themes | Add Light, Dark, and High-Contrast (yellow on black) themes with preference saved in `localStorage`. | Supports low-vision users and glare reduction. |
| 15 | Adjustable Text Size | Add an `A+ / A-` button that scales the entire interface cleanly using CSS custom properties. | Dynamic typography zoom without breaking layout. |
| 16 | Sample Text Library | Add one-tap sample chips ("Hello World", "Access 2026", "Signboard", "Medicine Label") for quick classroom demonstrations. | Faster testing and viva presentation. |
| 17 | Camera / Image OCR | Integrate Tesseract.js lazy-loading from CDN so users can capture or upload printed text images and convert them to Braille. | Working OCR scanner with progress updates and offline error fallback. |
| 18 | Voice Input | Add Speech-to-Text microphone input (`SpeechRecognition` API) so users can speak printed text hands-free. | Accessible voice capture button with graceful fallback message. |
| 19 | Text-to-Speech Output | Add Read Aloud (`speechSynthesis` API) with an adjustable speed slider (`0.5x`–`1.8x`) and auto-speak toggle after OCR. | Audio feedback tailored for blind users. |
| 20 | 6-Dot Visual Matrix | Build an interactive 6-dot tactile cell breakdown displaying each cell's raised dots, source character, and dot numbers. | Visual learning and verification tool for Braille dots 1–6. |
| 21 | Export & Clipboard | Implement Copy Braille, Copy BRF, and Download `braillebridge-output.brf` with fallback clipboard handling. | Seamless sharing to embossers, notes, and refreshable Braille displays. |
| 22 | Haptic Feedback | Add a Tactile Pulse preview using the Android Vibration API (`navigator.vibrate`) proportional to raised dots per cell. | Tactile preview on supported Android phones. |
| 23 | Offline History | Persist up to 20 saved conversions locally using `localStorage` with Open and Delete controls. | Instant offline recall of frequent labels and notes. |
| 24 | PWA & Offline Cache | Create `manifest.json`, custom SVG app icon (`icon.svg`), and Service Worker (`sw.js`) for offline caching. | Installable web app with offline core features. |
| 25 | Capacitor APK Config | Create `package.json` and `capacitor.config.json` linking `www/` to an Android app named `Accessibility`. | Ready for Android packaging without MSYS2. |
| 26 | VS Code Build Script | Create `build-apk.ps1`, `build-apk.bat`, and `.vscode/tasks.json` to check prerequisites and build a debug `.apk` inside VS Code. | One-click APK build task inside VS Code. |
| 27 | Cloud APK Workflow | Create `.github/workflows/build-apk.yml` to automatically install dependencies, add Android permissions, and compile the `.apk` on GitHub Actions. | Zero-local-SDK `.apk` generation for restricted laptops. |
| 28 | Testing & Documentation | Write automated Node.js verification checks for Braille encoding/decoding and a step-by-step README including antivirus guidance. | Verified conversion accuracy and complete submission documentation. |
