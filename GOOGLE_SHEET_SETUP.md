# Google Sheet Setup Guide (2 Minutes, Zero Backend Server)

1. Open [Google Sheets](https://sheets.google.com) and check your **first sheet tab** has **Row 1 (`A1:E1`)** in this exact order:
   - `A1`: `Timestamp`
   - `B1`: `X Username`
   - `C1`: `EVM Address`
   - `D1`: `Tag Link`
   - `E1`: `Quote Post Link`
2. Click **Extensions → Apps Script** in the menu bar.
3. **Select ALL code (`Ctrl+A`), Delete it**, and paste this complete script:

```javascript
function extractStatusId(url) {
  var match = String(url || "").match(/\/status\/(\d+)/);
  return match ? match[1] : "";
}

function isValidEvmAddress(addr) {
  if (!/^0x[a-f0-9]{40}$/.test(addr)) return false;
  var hex40 = addr.slice(2);
  if (/^(.)\1{39}$/.test(hex40)) return false;
  if (/^0{16,}/.test(hex40)) return false;
  if (/^0{8,}[0-9a-f]*dead$/.test(hex40)) return false;
  return true;
}

function isPlausibleStatusId(id) {
  if (!/^\d{15,20}$/.test(id)) return false;
  if (/^(\d)\1+$/.test(id)) return false;
  if (/^(\d{1,3})\1{4,}$/.test(id)) return false;
  if (id.indexOf("1234567890") === 0 || id.indexOf("0123456789") === 0) return false;
  return true;
}

function doGet() {
  return jsonResponse({ ok: true, version: "v5-hardened-anti-probe" });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    var data = JSON.parse(e.postData.contents);
    if (String(data.formToken || "") !== "bss_hr_intake_v1") {
      return jsonResponse({ success: false, error: "Invalid request source" });
    }

    var xUsername = String(data.xUsername || "").trim();
    var evmAddress = String(data.evmAddress || "").trim().toLowerCase();
    var tagLink = String(data.tagLink || "").trim();
    var quoteLink = String(data.quoteLink || "").trim();
    var statusRegex = /^https:\/\/(www\.|mobile\.)?(x|twitter)\.com\/[A-Za-z0-9_]{1,15}\/status\/\d+/;

    if (!/^@[A-Za-z0-9_]{1,15}$/.test(xUsername)) {
      return jsonResponse({ success: false, error: "Invalid X username" });
    }
    if (!isValidEvmAddress(evmAddress)) {
      return jsonResponse({ success: false, error: "Invalid or dummy EVM address" });
    }
    if (!statusRegex.test(tagLink)) {
      return jsonResponse({ success: false, error: "Invalid tag reply link" });
    }
    if (!statusRegex.test(quoteLink)) {
      return jsonResponse({ success: false, error: "Invalid quote post link" });
    }

    var tagId = extractStatusId(tagLink);
    var quoteId = extractStatusId(quoteLink);

    if (!isPlausibleStatusId(tagId) || !isPlausibleStatusId(quoteId)) {
      return jsonResponse({
        success: false,
        error: "Invalid or placeholder X status ID",
      });
    }

    if (tagId === quoteId) {
      return jsonResponse({
        success: false,
        error: "Tag link and Quote post link must be two different X posts",
      });
    }

    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    var rows = sheet.getDataRange().getValues();
    var cleanUser = xUsername.toLowerCase();

    for (var i = 1; i < rows.length; i++) {
      var rowUser = String(rows[i][1] || "").trim().toLowerCase();
      var rowWallet = String(rows[i][2] || "").trim().toLowerCase();
      var rowTagId = extractStatusId(rows[i][3]);
      var rowQuoteId = extractStatusId(rows[i][4]);

      if (rowWallet === evmAddress) {
        return jsonResponse({
          success: false,
          duplicate: true,
          error: "This EVM wallet address has already been submitted.",
        });
      }
      if (rowUser === cleanUser) {
        return jsonResponse({
          success: false,
          duplicate: true,
          error: "This X username has already been submitted.",
        });
      }
      if (rowTagId && (rowTagId === tagId || rowTagId === quoteId)) {
        return jsonResponse({
          success: false,
          duplicate: true,
          error: "This Tag link has already been submitted.",
        });
      }
      if (rowQuoteId && (rowQuoteId === quoteId || rowQuoteId === tagId)) {
        return jsonResponse({
          success: false,
          duplicate: true,
          error: "This Quote post link has already been submitted.",
        });
      }
    }

    sheet.appendRow([new Date().toISOString(), xUsername, evmAddress, tagLink, quoteLink]);
    return jsonResponse({ success: true });
  } catch (err) {
    return jsonResponse({ success: false, error: err.message });
  } finally {
    lock.releaseLock();
  }
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
```

4. **Save (`Ctrl+S`)** and publish a **New version**:
   - Click **Deploy → Manage deployments → Edit (✏️) → Version: `New version` → Deploy**.
5. **Verify Live Version:** Open your `/exec` URL directly in a browser tab — it should show `{"ok":true,"version":"v5-hardened-anti-probe"}`.
6. Run `npm run pack:deploy` and upload `bullsheet-deploy.zip` to Hostinger `public_html`.
