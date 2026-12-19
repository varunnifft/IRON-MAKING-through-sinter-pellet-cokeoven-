# Iron Making

**Blast furnace, sinter plant, coke oven and pellet plant tools in one app.**
Designed & developed by **Niteen Kumar**.

Iron Making is the update of the *BF Model* app. It works offline. Logins, files uploaded in the app, saved inputs and suggestions are backed up online to the app owner's Google Drive.

## Get it

| Device | How |
|---|---|
| **Android phone** | [Google Play](https://play.google.com/store/apps/details?id=com.bfburdenmodel.ironmaking), or [download the APK](../../releases/latest) (`IronMaking-6.4.7-v194-PHONE-INSTALL.apk`). The 6.4.7 APK is test-signed with a new key: it installs next to the Google Play app, but not over an earlier APK from this page, so back up your inputs and uninstall the old GitHub app first. Google Play users update through Play. |
| **iPhone / iPad** | Open [the web app](https://varunnifft.github.io/IRON-MAKING-through-sinter-pellet-cokeoven-/www/install.html) in **Safari** → Share → **Add to Home Screen**. Opens full screen and works offline. |
| **Windows 10 / 11** | [Releases](../../releases/latest) → `IronMaking-6.4.7-Windows-x64.zip`, unzip, open `Iron Making.exe`. Or install from the web app in Edge / Chrome. |
| **Mac** | [Releases](../../releases/latest) → `IronMaking-6.4.7-Mac-AppleSilicon.zip` (M1–M4) or `-Mac-Intel.zip`, unzip, drag to Applications, right-click → Open the first time. Or Safari → File → Add to Dock. |
| **Office PC (no install)** | [Releases](../../releases/latest) → `IronMaking-6.4.7-Browser-NoInstall.zip`, unzip, open `Start Iron Making.html` in Edge or Chrome. |

An account is needed: create one in the app or log in with your BF Model account.

## What is inside

**First page:** carbon footprint per tonne (CBAM mass balance) for BF, sinter, coke and pellet, and overall per tonne of pig iron · choose a section · know your inputs for all plants.

**Blast furnace (BF Model)**
- Data input, burden batch chemistry, burden calculator, 3D burden distribution, report
- Furnace 3D view, cohesive & melting zone, hearth liquid prediction
- BF cost optimiser (fuel rate, PCI, oxygen, cost of hot metal)
- Action plan against critical situations (42 situations, L1 / L2 / L3)
- Check your taphole (Taphole Guard: failure animations, mushroom and coke bonding close-up, taphole film and management guide, data upload, prediction, clay targets, mud types, suppliers and supplier request)
- Tuyere watch (peephole looks, diagnosis, log, leak checks)
- Know your water cooling requirement (heat load, flows, pumps, alarm limits)

**Right Coal selection:** coal classifier (coke oven, PCI or power) · CSN lab · coke-oven blend with coke quality and BF effect · PCI coal · property guide

**Sinter plant:** Sinter Predict (quality prediction from blend and machine settings) · Sinter critical decisions with 3D plant · How sinter is made (3D)

**Coke oven:** Coke Making (CSR, CRI, M40, M10, mass & heat balance) · Coke oven critical decisions with 3D battery · How coke is made (3D)

**Carbon footprint (CBAM):** per-plant direct and indirect CO₂ by mass balance, inputs by hand or from Excel / PDF / CSV.

## Repository layout

```
app/              the app pages (same as inside the Android app), used by the Windows / Mac builds and the no-install zip
www/              hosted web app for iPhone, iPad and computers (GitHub Pages, installable, offline cache in sw.js)
downloads/        Android APK and the no-install zips
desktop/, tools/  Windows / Mac shell (Electron) and packaging script
.github/workflows release.yml builds the Windows and Mac apps and publishes everything as a GitHub release (push a tag v6.4.7)
```

## Website

- Home page: https://varunnifft.github.io/IRON-MAKING-through-sinter-pellet-cokeoven-/
- Privacy policy: https://varunnifft.github.io/IRON-MAKING-through-sinter-pellet-cokeoven-/privacy.html
- Terms of service: https://varunnifft.github.io/IRON-MAKING-through-sinter-pellet-cokeoven-/terms.html

## Note

Values and limits are typical published ranges, not your plant's or OEM's design. Check them against your plant SOP. Plant data is kept on your device and backed up to the app owner's Google Drive.

© Niteen Kumar. All rights reserved.
