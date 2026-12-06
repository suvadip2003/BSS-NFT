# BULL SHEET SOCIETY (`bullsheetsociety.xyz`) — Master Project Report & Technical Handover

> **Purpose of This Document:**  
> This is the **permanent single-source-of-truth technical backup** for the **Bull Sheet Society** web project.  
> If you switch to another AI tool (ChatGPT, Claude, Cursor, etc.) or hand this project to another developer, share this file + the `bullsheet-frontend/` folder so work can continue immediately with zero lost context.  
> **Maintenance Rule:** Every time any feature, bug fix, config change, or new **Utility** is built or updated, add/update its dedicated **Chapter** and append an entry to the **Change Log** below.

---

## Quick Handover Brief (Read First for Any AI / Developer)

1. **Project Directory:** `C:\Users\ssuva\Desktop\NFT-Project\bullsheet-frontend` *(Reference original HTML mockup lives untouched in `../bss-corporate-website/index.html`)*.
2. **Production Domain & Hosting:** `https://bullsheetsociety.xyz` on **Hostinger Premium (`public_html`, PHP/HTML static hosting)**.
3. **Architecture Constraint:** **100% Frontend-Only (React 19 + Vite 7)**. No Node.js backend, no PHP backend, no external database server. All form data goes directly from the browser to **Google Sheets** via Google Apps Script.
4. **Strict Brand & UI Constraints (DO NOT VIOLATE):**
   - **Black Web3 Theme:** Background `#080908` with subtle dark grid lines, `#10120e` spreadsheet/job cards, `#f3f4ef` off-white text.
   - **Strict `#ccff00` Usage:** Keep `#ccff00` **ONLY** where originally designed (`More bull sheets.` headline highlight, `.cta` buttons, `.strip` marquee strip).
   - **Zero Extra Animations:** Keep **ONLY** the marquee infinite scroll (`.track`), `.cta:hover` press shadow, and `scroll-behavior: smooth`. Do not add confetti, particles, modals, or flashy animations unless explicitly requested.
   - **No "WL Form" Wording on Public UI:** Preserve the corporate job-application joke wording (`Apply now ↗`, `Apply for employment ↗`, `THE OFFICE`, `𝕏 SOCIAL`, `FREE MINT`, `Candidate Intake`).
   - **Mobile-First Priority:** Always preserve `16px` input font sizes (prevents iOS Safari auto-zoom), real `<a>` links for mobile in-app browsers, touch-friendly targets (`min-height: 42px`), and zero horizontal overflow (`overflow-x: hidden`).

---

## Project Directory & File Map

```text
C:\Users\ssuva\Desktop\NFT-Project\bullsheet-frontend\
├── index.html                    # Entry HTML, SEO & absolute OpenGraph/Twitter tags
├── package.json                  # React 19.2, React Router 7.13, Vite 7.3 scripts
├── vite.config.js                # Vite build config (target: es2020, outDir: dist)
├── GOOGLE_SHEET_SETUP.md         # Copy-paste Google Apps Script (v5) & sheet guide
├── PROJECT_MASTER_REPORT.md      # THIS master backup & handover report
├── bullsheet-deploy.zip          # Ready-to-upload Hostinger archive (~220.2 KB)
├── public\
│   ├── .htaccess                 # Hostinger SPA routing (/wl/) + security headers
│   ├── logo-black.jpg            # Dark-background neon bull logo (navbar + favicon)
│   └── og-logo.jpg               # High-contrast bull logo for social previews
├── scripts\
│   └── pack-deploy.js            # Runs `npm run build` & packages dist/ into zip
├── tests\
│   └── wlValidation.test.js      # Automated Node test suite (7 tests)
└── src\
    ├── main.jsx                  # React root mount
    ├── App.jsx                   # Router: /, /wl, /wl/, * -> /
    ├── index.css                 # Black Web3 stylesheet + mobile-first breakpoints
    ├── config\
    │   └── siteConfig.js         # Central config: X tweet link + Google Script URL
    ├── components\
    │   └── Layout.jsx            # Shared Navbar & Footer
    ├── pages\
    │   ├── Home.jsx              # Corporate spreadsheet landing page (/)
    │   └── Apply.jsx             # Candidate Intake / Application page (/wl/)
    └── utils\
        └── wlValidation.js       # Input sanitizers, anti-cheat & X intent builders
```

*(Note: `PROJECT_MASTER_REPORT.md`, `GOOGLE_SHEET_SETUP.md`, `tests/`, and `scripts/` are **never** included in `bullsheet-deploy.zip`.)*

---

## Chapter 1: Architecture, Design System & Assets

### 1.1 Tech Stack
- **Framework:** React `^19.2.0`, React DOM `^19.2.0`
- **Routing:** `react-router-dom` `^7.13.0` (`BrowserRouter`)
- **Bundler:** Vite `^7.3.0` (`@vitejs/plugin-react` `^5.0.0`, build target `es2020`)
- **External Paid Dependencies:** None (`0`). 100% open-source libraries.

### 1.2 Color System (`src/index.css`)
Converted from the client's original light paper mockup (`#eeefe8`) into a high-contrast Black Web3 palette:
- **Page Canvas:** `#080908` with 32px spreadsheet grid (`rgba(255, 255, 255, 0.04)`).
- **Navbar / Footer / Ticker:** `#0b0c09` / `#0c0e0a` / `#121410`, borders `#1e221b`–`#22261e`.
- **Spreadsheet Card & Department Cards:** `#10120e` with `#262b22` / `#2c3128` borders and `7px 7px 0 #1d2119` shadow.
- **Active Spreadsheet Cell (`HIRING`):** `#202914` background, `#e7ffb0` text, `2px solid #7eaa15` outline.
- **Neon Accent (`#ccff00`):** Used strictly on `h1 em`, `.cta` buttons, and `.strip` marquee banner with `#0a0b09` dark text.
- **Typography:** `Arial, Helvetica, sans-serif` headings/body (`#f3f4ef` / `#9ba294`), `monospace` metadata/tables/inputs.

### 1.3 Brand Logos & Social Meta Tags
- **`public/logo-black.jpg`** (copied from `../logo-2.jpeg`): Neon-lime bull on pure black background — used in `.site-nav` (`46x46`, `38x38` on `<= 480px` mobile) and `<link rel="icon">`.
- **`public/og-logo.jpg`** (copied from `../logo-1.jpeg`): Black bull on neon-lime background — referenced in `index.html` with full production HTTPS URLs (`https://bullsheetsociety.xyz/og-logo.jpg`) for `og:image`, `twitter:image`, `og:url`, `canonical`, and `@BullSheetHQ` attribution.

### 1.4 Mobile-First CSS Rules
- `html, body { overflow-x: hidden; }` prevents sideways scrolling on phones.
- `.field-input` uses `font: 16px monospace` to prevent iOS Safari auto-zoom when tapping fields.
- `@media (max-width: 760px)`: Stacks `.hero` and `.cards` into 1 column, un-tilts `.window`, sets `.task-btn` and `.cta` to `width: 100%` for thumb tapping, hides `.hide-mobile` (`THE OFFICE`) nav link so navbar stays single-row.
- `@media (max-width: 480px)`: Shrinks navbar padding (`16px 4%`), `.mark` (`38x38`), `.brand` (`14px`), and `.navbtn` (`10px 13px`) for 360px phones.
- `@media (prefers-reduced-motion: reduce)`: Disables smooth scroll, marquee scroll, and button transitions.

---

## Chapter 2: Corporate Homepage (`/`)

- **Files:** `src/components/Layout.jsx`, `src/pages/Home.jsx`, `src/App.jsx`
- **Navbar (`Layout.jsx`):**
  - Left: Logo + `BULL SHEET SOCIETY.` linking to `/`.
  - Right: `THE OFFICE` (`/#departments`, smooth-scrolls via `useLocation().hash` effect in `Home.jsx`), `𝕏 SOCIAL` (`https://x.com/BullSheetHQ`, X-only for launch), `Apply now ↗` (`/wl/`).
- **Sections (`Home.jsx`):**
  1. **Status Ticker:** `● OFFICE STATUS: RECRUITING` | `INTERNAL DOCUMENT / BSS-001`.
  2. **Hero Grid:** Eyebrow `THE BULL SHEET CORPORATION`, headline `Less bullshit. More bull sheets.`, CTA `Apply for employment ↗` → `/wl/`, footnote `NO EXPERIENCE REQUIRED. FREE MINT.`, and tilted `BULL_SHEET_001.xlsx` (`Employee Registry`: CEO/Busy, Intern/Lost, Trader/Bullish, You?/HIRING, formula `=STAY_BULLISH(FOREVER)`).
  3. **Infinite Marquee Strip:** `✳ CORPORATE CULTURE. DEGEN BEHAVIOUR. ✳ NO BEARS ALLOWED. ✳ FREE MINT.`.
  4. **Open Departments (`#departments`):** `HR / 003` with 3 cards: `01 / EXECUTIVE` (*The Boardroom*), `02 / OPERATIONS` (*The Cubicle*), `03 / FINANCE` (*Bull Street*).
- **Footer (`Layout.jsx`):** `© 2026 BULL SHEET SOCIETY.` | `FOLLOW US ON 𝕏 ↗`.

---

## Chapter 3: WL Form / Candidate Intake (`/wl/`)

- **Routes:** `/wl` and `/wl/` (`src/pages/Apply.jsx`)
- **Theme:** Styled as `BSS_CANDIDATE_INTAKE.xlsx` (`● HR INTAKE: OPEN` | `INTERNAL DOCUMENT / BSS-002`). Unknown routes (`*`) redirect to `/`.

### 3.1 Sequential 4-Step X Verification Gate
Users must complete tasks in strict order (`TASK_ORDER = ["follow", "like", "tag", "quote"]` enforced by `canAccessTask()`):
1. **`01 / FOLLOW`** — Follow `@BullSheetHQ` on X (`https://x.com/intent/follow?screen_name=BullSheetHQ`).
2. **`02 / LIKE`** — Like announcement post (`https://x.com/intent/like?tweet_id=<id>`).
3. **`03 / TAG`** — Tag 2 friends in replies (`https://x.com/intent/tweet?in_reply_to=<id>`).
4. **`04 / QUOTE POST`** — Quote post announcement (`https://x.com/intent/tweet?url=<encoded_post_url>`).

*Mobile reliability:* Unlocked tasks render as real `<a target="_blank" rel="noopener noreferrer">` links instead of `window.open()` so mobile X/Discord/MetaMask in-app browsers never block them. Task URLs are automatically generated from `ANNOUNCEMENT_POST_URL` by `buildTaskUrls()` in `src/utils/wlValidation.js`.

### 3.2 Candidate Submission Fields (Unlocked Only After 4/4 Tasks)
Once `areAllTasksCompleted(tasks)` is `true`, **4 inputs** appear below:
1. **`1. X USERNAME *`** (`id="xUsername"`): Normalized by `normalizeXUsername()` (strips spaces, accidental `https://x.com/` links, extra `@`s) and validated against `^[A-Za-z0-9_]{1,15}$`.
2. **`2. EVM ADDRESS *`** (`id="evmAddress"`): Validated against `^0x[a-fA-F0-9]{40}$` and hardened against burn/dummy wallets (`isTrivialBurnEvmAddress`). Stored lowercased.
3. **`3. TAG 2 FRIENDS LINK (YOUR REPLY URL) *`** (`id="tagLink"`): Validated by `validateQuotePostUrl(val, "Tag reply")`. Includes mobile helper text.
4. **`4. QUOTE POST LINK (YOUR QUOTE URL) *`** (`id="quoteLink"`): Validated by `validateQuotePostUrl(val, "Quote post")`. Includes mobile helper text.

All 4 inputs include mobile keyboard safety attributes (`autoCapitalize="none"`, `autoCorrect="off"`, `spellCheck={false}`; `inputMode="url"` on URL fields).

### 3.3 Security, Anti-Bot & Anti-Fake Safeguards
Implemented in `src/utils/wlValidation.js`, `src/pages/Apply.jsx`, and `GOOGLE_SHEET_SETUP.md`:
1. **Honeypot Trap:** Off-screen `companyWebsite` field. If filled by a bot, submission is aborted silently with fake success.
2. **Submit Cooldown & Lock:** `SUBMIT_COOLDOWN_MS = 5000` + `isSubmitting` flag blocks double clicks.
3. **Burn / Dummy EVM Rejection:** Blocks `0x000...000`, single-repeated hex characters (`0x111...111`), 16+ leading zeros (`0x000...0001`), and `0x000...dead` patterns.
4. **Fake X Status ID Rejection (`isPlausibleXStatusId`):** Requires 15–20 digit Snowflake IDs; blocks single-digit repeats (`111111111111111111`, `222222222222222222`), repeated patterns (`121212...`), and `1234567890...`. Strips tracking params (`?s=20`) and media suffixes (`/photo/1`, `/video/1`, `/analytics`, `/quotes`, `/likes`, `/retweets`), and accepts `x.com`, `twitter.com`, `mobile.x.com`, `mobile.twitter.com`.
5. **Cross-Field Link Protection (`extractXStatusId`):**
   - Rejects pasting the official `ANNOUNCEMENT_POST_URL` status ID into `tagLink` or `quoteLink`.
   - Rejects using the same tweet Status ID in both `tagLink` and `quoteLink` (even across `x.com` vs `twitter.com`).
6. **Request Marker (`formToken`):** Payload includes `formToken: "bss_hr_intake_v1"`, verified by Google Apps Script to block blind external `/exec` probes.
7. **Single-Source-of-Truth Duplicate Checking:** No stale browser `localStorage` lock; Google Sheets is queried directly on every submit so deleting a row in the Sheet immediately allows re-testing/re-submission. Duplicates trigger both `window.alert(dupMsg)` and an inline `.status-box.error` banner.

### 3.4 Central Config & Google Sheet Integration
- **Config File:** `src/config/siteConfig.js`
  - `ANNOUNCEMENT_POST_URL`: `"https://x.com/BullSheetHQ/status/2128879193664700489?a=7HssNrMYtP7fCh22uGk&s=20"`
  - `googleSheetEndpoint`: `import.meta.env.VITE_GOOGLE_FORM_ENDPOINT || "https://script.google.com/macros/s/AKfycbwAMzjY81g6143dLIx1gCs1SaHO60Oqiyx4_s5Hse8cp0FIIhOyJswecFzDBMT0vt6W1A/exec"`
- **Google Sheet Format (`A1:E1` on Sheet 0):**
  `Timestamp` | `X Username` | `EVM Address` | `Tag Link` | `Quote Post Link`
- **Google Apps Script Version (`GOOGLE_SHEET_SETUP.md`):**
  Current script specification is **`v5-hardened-anti-probe`**:
  - Uses `LockService.getScriptLock()` (`waitLock(10000)`).
  - Exposes `doGet()` returning `{"ok":true,"version":"v5-hardened-anti-probe"}` for instant browser verification.
  - Checks `data.formToken === "bss_hr_intake_v1"`, validates all 4 inputs identically to frontend, reads `getSheets()[0]`, and enforces uniqueness across every row for `EVM Address`, `X Username`, `Tag Link` Status ID, and `Quote Post Link` Status ID.
  - **Deployment Warning:** In Apps Script, always click **Deploy → Manage deployments → Edit → Version: `New version` → Deploy** after editing code (saving alone does not update `/exec`).

---

## Chapter 4: Testing, Build & Hostinger Deployment

### 4.1 Automated Test Suite
- **Command:** `npm test` (`node --test tests/*.test.js`)
- **Latest Verified Result (2026-12-06):** **7 / 7 tests passing** (`0` failed, `0` skipped, `107.49ms`):
  1. Sequential 4-step unlock order (`Follow -> Like -> Tag -> Quote`)
  2. X username normalization & validation
  3. EVM address validation + burn/dummy/zero-address rejection
  4. X/Twitter Snowflake URL validation + `/photo/1` & `mobile.x.com` support + dummy ID rejection (`1111...`, `2222...`, `1234567890`)
  5. Full form validation (incomplete tasks, identical/official links, honeypot bot trap, normalized payload + `formToken`)
  6. `sanitizeExternalUrl` HTTPS-only enforcement
  7. `buildTaskUrls` X Web Intent link generation

### 4.2 Build & Hostinger Deployment
- **Build & Zip Command:** `npm run pack:deploy` (`scripts/pack-deploy.js` -> runs `vite build` and packages `dist/` into `bullsheet-deploy.zip`, ~`220.2 KB`).
- **Zip Contents:** `index.html`, `logo-black.jpg`, `og-logo.jpg`, `assets/*`, `.htaccess`.
- **Hostinger `public_html` Extraction Rules:**
  1. Upload `bullsheet-deploy.zip` into `/files/public_html/`.
  2. Click Extract → Choose folder name: **`.`** (single dot so files extract straight into `public_html/`, not a subfolder) → check **`☑ Overwrite existing files`** → Extract.
  3. Delete `bullsheet-deploy.zip` from `public_html` after extraction.
  4. Verify `index.html` and `.htaccess` sit directly in `public_html/` (fixes `403 Forbidden` on empty folder and ensures `/wl/` routes never 404 on refresh).
- **`.htaccess` Security & Caching (`public/.htaccess`):**
  - SPA fallback rewrite to `/index.html`, `/index.html` → `/` 301 redirect.
  - Security headers: `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`.
  - `Cache-Control: no-cache, no-store, must-revalidate` on `index.html` so updates propagate immediately.

---

## Chapter 5+: Future Utilities & Modules (Reserved)

> **Instructions for Future Additions:**  
> Whenever a new utility is built for Bull Sheet Society (e.g., **Chapter 5 — Mint / Claim Portal**, **Chapter 6 — Holder Dashboard & On-Chain Verification**, **Chapter 7 — Interactive Game / Staking / Office Utility**), add a new Chapter here documenting:
> - Routes & new pages/components
> - Smart contract address, chain ID & RPC details (if Web3)
> - New dependencies & config flags in `siteConfig.js`
> - Security rules & new test files
> - Updated build/deployment instructions

---

## Change Log

- **2026-12-04 (v1.0 — Initial Build):** Converted `bss-corporate-website/index.html` into React 19 + Vite 7 Black Web3 theme (`#080908` + `#ccff00` preserved), added `logo-black.jpg` & `og-logo.jpg`, built `/wl/` sequential 4-task intake + Google Sheet setup (`GOOGLE_SHEET_SETUP.md`) + 6 automated validation tests + `.htaccess` + `bullsheet-deploy.zip`.
- **2026-12-04 (v1.1 — X Link Normalization Fix):** Allowed `/photo/1`, `/video/1`, `/analytics`, `mobile.x.com`, and `mobile.twitter.com` status URLs in `wlValidation.js` and Apps Script.
- **2026-12-04 (v1.2 — Mobile-First & X Intents Upgrade):** Replaced `window.open()` task buttons with real `<a>` links, set `16px` mobile inputs + `autoCapitalize/autoCorrect` off, added `<= 480px` mobile breakpoints, full-width mobile CTAs, absolute `og:image` tags, and automatic `buildTaskUrls()` X Web Intent generation (7/7 tests passing).
- **2026-12-04 (v1.3 — Tag Reply Link Field Added):** Added 4th form field (`tagLink`) in `Apply.jsx`, cross-domain `extractXStatusId` checks preventing `tagLink === quoteLink` or pasting the main announcement link, and updated Google Sheet schema to 5 columns (`A1:E1`).
- **2026-12-04 (v1.4 — Single Source of Truth + Anti-Probe Hardening):** Removed local `localStorage` submission cache in `Apply.jsx` so deleted Google Sheet rows can immediately re-submit; hardened EVM burn/zero/repeat checks, X Snowflake ID plausibility checks, `formToken` verification (`v5-hardened-anti-probe`), and updated `siteConfig.js` with live `ANNOUNCEMENT_POST_URL` and `/exec` endpoint.
- **2026-12-06 (v1.5 — Master Backup Report Created):** Added `PROJECT_MASTER_REPORT.md` documenting all chapters, files, security rules, and test results (`7/7` passing).
