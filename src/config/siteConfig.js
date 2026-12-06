import { buildTaskUrls } from "../utils/wlValidation";

/**
 * ============================================================================
 * BULL SHEET SOCIETY — EASY CONFIGURATION FILE
 * ============================================================================
 * 1) Once your announcement post is live on X, paste its exact URL below
 *    (e.g. "https://x.com/BullSheetHQ/status/2105711843758981258").
 *    Follow, Like, Tag 2 Friends, and Quote Post links will update automatically.
 * 2) Paste your Google Apps Script Web App URL (/exec) below.
 * 3) Run `npm run pack:deploy` and upload `bullsheet-deploy.zip` to Hostinger.
 */

const X_HANDLE = "BullSheetHQ";
const ANNOUNCEMENT_POST_URL = "https://x.com/BullSheetHQ/status/2128879193664700489?a=7HssNrMYtP7fCh22uGk&s=20"; // <-- Paste exact tweet URL here when live

export const SITE_CONFIG = {
  brandName: "BULL SHEET SOCIETY.",
  xHandle: `@${X_HANDLE}`,
  xProfileUrl: `https://x.com/${X_HANDLE}`,
  announcementUrl: ANNOUNCEMENT_POST_URL,

  // Paste your deployed Google Apps Script Web App URL (/exec) below:
  googleSheetEndpoint:
    import.meta.env.VITE_GOOGLE_FORM_ENDPOINT ||
    "https://script.google.com/macros/s/AKfycbwAMzjY81g6143dLIx1gCs1SaHO60Oqiyx4_s5Hse8cp0FIIhOyJswecFzDBMT0vt6W1A/exec",

  // Automatically generates 1-tap X Web Intent links once ANNOUNCEMENT_POST_URL has /status/<id>
  tasks: buildTaskUrls(ANNOUNCEMENT_POST_URL, X_HANDLE),
};
