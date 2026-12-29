# Iron Making

**Blast furnace, sinter plant, pellet plant, coke oven and oxygen plant tools in one app.**
Designed & developed by **Niteen Kumar**.

Iron Making is the update of the *BF Model* app. It works offline. The files you pick and the reports you make stay on your device. Online backup of your inputs is off until you switch it on.

## Get it

| Device | How |
|---|---|
| **Android phone** | [Google Play](https://play.google.com/store/apps/details?id=com.bfburdenmodel.app), or [download the APK](../../releases/latest) (`IronMaking-6.5.2-v200-PHONE-INSTALL.apk`). From 6.4.9 the APK is signed with the permanent app key: if you have an earlier APK from this page (6.4.7 or older), back up your inputs and uninstall it once; later APKs install over it. Google Play users update through Play. |
| **iPhone / iPad** | Open [the web app](https://varunnifft.github.io/IRON-MAKING-through-sinter-pellet-cokeoven-/www/install.html) in **Safari** → Share → **Add to Home Screen**. Opens full screen and works offline. |
| **Windows 10 / 11** | [Releases](../../releases/latest) → `IronMaking-6.5.2-Windows-x64.zip`, unzip, open `Iron Making.exe`. Or install from the web app in Edge / Chrome. |
| **Mac** | [Releases](../../releases/latest) → `IronMaking-6.5.2-Mac-AppleSilicon.zip` (M1–M4) or `-Mac-Intel.zip`, unzip, drag to Applications, right-click → Open the first time. Or Safari → File → Add to Dock. |
| **Office PC (no install)** | [Releases](../../releases/latest) → `IronMaking-6.5.2-Browser-NoInstall.zip`, unzip, open `Start Iron Making.html` in Edge or Chrome. |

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

**Select your coal:** coal classifier (coke oven, PCI or power) · CSN lab · coke-oven blend with coke quality and BF effect · PCI coal · property guide

**Sinter plant:** Sinter Predict (quality prediction from blend and machine settings) · Sinter critical decisions with 3D plant · How sinter is made (3D)

**Pellet plant:** quality prediction · critical decisions · improvement plan · How pellets are made (3D)

**Oxygen plant:** oxygen and nitrogen production prediction · critical decisions · improvement plan · 3D air separation tour

**Coke oven:** Coke quality prediction with any number of coals (CSR, CRI, M40, M10, mass & heat balance) · Coal blend optimiser (least cost for your targets) · Coke oven critical decisions with 3D battery · How coke is made (3D)

**Daily quiz:** answer once, see right or wrong, and read the admin's remarks when the answers open (login and internet needed)

**TPM & equipment:** reads your own machine data (Excel, PDF, photo) and gives failures and fixes

**Carbon footprint (CBAM):** per-plant direct and indirect CO₂ by mass balance, inputs by hand or from Excel / PDF / CSV.

## Repository layout

```
app/              the app pages (same as inside the Android app), used by the Windows / Mac builds and the no-install zip
www/              hosted web app for iPhone, iPad and computers (GitHub Pages, installable, offline cache in sw.js)
downloads/        Android APK and the no-install zips
desktop/, tools/  Windows / Mac shell (Electron) and packaging script
.github/workflows release.yml builds the Windows and Mac apps and publishes everything as a GitHub release (push a tag v6.5.2)
```

## Website

- Home page: https://varunnifft.github.io/IRON-MAKING-through-sinter-pellet-cokeoven-/
- Privacy policy: https://varunnifft.github.io/IRON-MAKING-through-sinter-pellet-cokeoven-/privacy.html
- Terms of use: https://varunnifft.github.io/IRON-MAKING-through-sinter-pellet-cokeoven-/terms.html
- Delete account: https://varunnifft.github.io/IRON-MAKING-through-sinter-pellet-cokeoven-/delete-account.html

## Note

Values and limits are typical published ranges, not your plant's or OEM's design. Check them against your plant SOP. Plant data stays on your device unless you switch on online backup (see the privacy policy).

© Niteen Kumar. All rights reserved.
