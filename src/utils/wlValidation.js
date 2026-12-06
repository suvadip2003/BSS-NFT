const ZERO_EVM_ADDRESS = "0x0000000000000000000000000000000000000000";
const X_USERNAME_REGEX = /^[A-Za-z0-9_]{1,15}$/;
const EVM_ADDRESS_REGEX = /^0x[a-fA-F0-9]{40}$/;
const X_STATUS_PATH_REGEX =
  /^\/([A-Za-z0-9_]{1,15})\/status\/(\d+)(?:\/(?:photo\/\d+|video\/\d+|analytics|quotes|likes|retweets)?)?\/?$/;

export const FORM_CLIENT_TOKEN = "bss_hr_intake_v1";
export const TASK_ORDER = ["follow", "like", "tag", "quote"];

function isTrivialBurnEvmAddress(hex40Lower) {
  if (/^(.)\1{39}$/.test(hex40Lower)) return true; // all same hex char (0x000..., 0x111...)
  if (/^0{16,}/.test(hex40Lower)) return true; // zero-padded burn/probe wallet (0x000...0001, 0x000...dead)
  if (/^0{8,}[0-9a-f]*dead$/.test(hex40Lower)) return true; // 0x000...dead
  return false;
}

export function isPlausibleXStatusId(statusId) {
  const id = String(statusId || "");
  if (!/^\d{15,20}$/.test(id)) return false; // Real X Snowflake IDs are 15-20 digits
  if (/^(\d)\1+$/.test(id)) return false; // Reject 111111111111111111, 222222222222222222
  if (/^(\d{1,3})\1{4,}$/.test(id)) return false; // Reject 1212121212121212, 123123...
  if (id.startsWith("1234567890") || id.startsWith("0123456789")) return false;
  return true;
}

/**
 * Strips leading @ or x.com/twitter.com profile URLs so @handle stays clean.
 */
export function normalizeXUsername(raw) {
  if (typeof raw !== "string") return "";
  let cleaned = raw.trim();

  // Handle pasted profile link like https://x.com/handle
  if (/^https?:\/\//i.test(cleaned)) {
    try {
      const parsed = new URL(cleaned);
      const host = parsed.hostname.toLowerCase();
      if (
        host === "x.com" ||
        host === "www.x.com" ||
        host === "twitter.com" ||
        host === "www.twitter.com"
      ) {
        const segment = parsed.pathname.split("/").filter(Boolean)[0] || "";
        cleaned = segment;
      }
    } catch {
      return "";
    }
  }

  cleaned = cleaned.replace(/^@+/, "").trim();
  return cleaned ? `@${cleaned}` : "";
}

/**
 * Validates X/Twitter handle (1-15 alphanumeric or underscore chars).
 */
export function validateXUsername(raw) {
  const normalized = normalizeXUsername(raw);
  if (!normalized) {
    return { valid: false, value: "", error: "X username is required." };
  }
  const bare = normalized.slice(1);
  if (!X_USERNAME_REGEX.test(bare)) {
    return {
      valid: false,
      value: normalized,
      error: "Enter a valid X username (1-15 letters, numbers, or _).",
    };
  }
  return { valid: true, value: normalized, error: "" };
}

/**
 * Validates standard 42-character EVM address (0x + 40 hex chars, non-zero).
 */
export function validateEvmAddress(raw) {
  if (typeof raw !== "string" || !raw.trim()) {
    return { valid: false, value: "", error: "EVM wallet address is required." };
  }
  const trimmed = raw.trim();
  if (!EVM_ADDRESS_REGEX.test(trimmed)) {
    return {
      valid: false,
      value: trimmed,
      error: "Enter a valid EVM address starting with 0x (42 characters).",
    };
  }
  const lowerHex = trimmed.slice(2).toLowerCase();
  if (trimmed.toLowerCase() === ZERO_EVM_ADDRESS || isTrivialBurnEvmAddress(lowerHex)) {
    return {
      valid: false,
      value: trimmed,
      error: "Burn or dummy EVM addresses are not allowed. Enter your real wallet.",
    };
  }
  return { valid: true, value: trimmed, error: "" };
}

/**
 * Validates HTTPS X/Twitter status link (blocks javascript:, phishing domains, non-status links).
 */
export function validateQuotePostUrl(raw, fieldLabel = "Quote post") {
  if (typeof raw !== "string" || !raw.trim()) {
    return { valid: false, value: "", error: `${fieldLabel} link is required.` };
  }
  const trimmed = raw.trim();
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") {
      return {
        valid: false,
        value: trimmed,
        error: "Link must start with https://",
      };
    }
    const host = parsed.hostname.toLowerCase();
    const validHost =
      host === "x.com" ||
      host === "www.x.com" ||
      host === "mobile.x.com" ||
      host === "twitter.com" ||
      host === "www.twitter.com" ||
      host === "mobile.twitter.com";

    const pathMatch = parsed.pathname.match(X_STATUS_PATH_REGEX);
    if (!validHost || !pathMatch || !isPlausibleXStatusId(pathMatch[2])) {
      return {
        valid: false,
        value: trimmed,
        error: "Enter a valid X post status link (https://x.com/user/status/...).",
      };
    }
    return {
      valid: true,
      value: `${parsed.origin}/${pathMatch[1]}/status/${pathMatch[2]}`,
      error: "",
    };
  } catch {
    return {
      valid: false,
      value: trimmed,
      error: "Enter a valid X post URL.",
    };
  }
}

/**
 * Enforces sequential unlocking: Follow -> Like -> Tag 2 Friends -> Quote Post.
 */
export function canAccessTask(tasks, taskKey) {
  const index = TASK_ORDER.indexOf(taskKey);
  if (index === -1) return false;
  if (index === 0) return true;
  for (let i = 0; i < index; i += 1) {
    if (!tasks?.[TASK_ORDER[i]]) return false;
  }
  return true;
}

export function areAllTasksCompleted(tasks) {
  return TASK_ORDER.every((key) => Boolean(tasks?.[key]));
}

/**
 * Validates external redirect URLs safely (HTTPS only).
 */
export function sanitizeExternalUrl(url) {
  if (typeof url !== "string") return "https://x.com/BullSheetHQ";
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol === "https:") return parsed.toString();
  } catch {
    // Fallback below
  }
  return "https://x.com/BullSheetHQ";
}

/**
 * Extracts numeric tweet status ID from a normalized X/Twitter URL.
 */
export function extractXStatusId(url) {
  if (typeof url !== "string") return "";
  const match = url.match(/\/status\/(\d+)/);
  return match ? match[1] : "";
}

/**
 * Extracts a numeric Tweet ID from an X status link and builds 1-tap X Web Intent URLs.
 * Falls back safely to the base profile/post link when a specific tweet ID isn't configured yet.
 */
export function buildTaskUrls(announcementUrl, xHandle = "BullSheetHQ") {
  const cleanHandle = String(xHandle || "BullSheetHQ").replace(/^@+/, "");
  const safePostUrl = sanitizeExternalUrl(announcementUrl);
  const statusCheck = validateQuotePostUrl(safePostUrl);
  const followUrl = `https://x.com/intent/follow?screen_name=${encodeURIComponent(cleanHandle)}`;

  if (!statusCheck.valid) {
    return {
      followUrl,
      likeUrl: safePostUrl,
      tagFriendsUrl: safePostUrl,
      quotePostUrl: safePostUrl,
    };
  }

  const tweetId = statusCheck.value.split("/status/")[1];
  return {
    followUrl,
    likeUrl: `https://x.com/intent/like?tweet_id=${tweetId}`,
    tagFriendsUrl: `https://x.com/intent/tweet?in_reply_to=${tweetId}`,
    quotePostUrl: `https://x.com/intent/tweet?url=${encodeURIComponent(statusCheck.value)}`,
  };
}

/**
 * Full form validation + sanitization + honeypot bot trap check.
 */
export function validateApplicationForm(
  formData,
  tasks,
  honeypotValue = "",
  announcementUrl = ""
) {
  if (typeof honeypotValue === "string" && honeypotValue.trim().length > 0) {
    return {
      ok: false,
      isBot: true,
      errors: {},
      payload: null,
    };
  }

  if (!areAllTasksCompleted(tasks)) {
    return {
      ok: false,
      isBot: false,
      errors: { tasks: "Complete all 4 steps in order before submitting." },
      payload: null,
    };
  }

  const xCheck = validateXUsername(formData?.xUsername);
  const evmCheck = validateEvmAddress(formData?.evmAddress);
  const tagCheck = validateQuotePostUrl(formData?.tagLink, "Tag reply");
  const quoteCheck = validateQuotePostUrl(formData?.quoteLink, "Quote post");

  const errors = {};
  if (!xCheck.valid) errors.xUsername = xCheck.error;
  if (!evmCheck.valid) errors.evmAddress = evmCheck.error;
  if (!tagCheck.valid) errors.tagLink = tagCheck.error;
  if (!quoteCheck.valid) errors.quoteLink = quoteCheck.error;

  // Prevent accidentally pasting the official announcement tweet link itself
  const officialStatus = announcementUrl
    ? validateQuotePostUrl(announcementUrl)
    : { valid: false, value: "" };
  const officialId = officialStatus.valid
    ? extractXStatusId(officialStatus.value)
    : "";
  const tagId = tagCheck.valid ? extractXStatusId(tagCheck.value) : "";
  const quoteId = quoteCheck.valid ? extractXStatusId(quoteCheck.value) : "";

  if (officialId && tagId && tagId === officialId) {
    errors.tagLink =
      "Paste your own Tag reply link, not the main announcement post.";
  }

  if (officialId && quoteId && quoteId === officialId) {
    errors.quoteLink =
      "Paste your own Quote post link, not the main announcement post.";
  }

  if (!errors.tagLink && !errors.quoteLink && tagId && quoteId && tagId === quoteId) {
    errors.quoteLink =
      "Quote post link must be different from your Tag reply link.";
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, isBot: false, errors, payload: null };
  }

  return {
    ok: true,
    isBot: false,
    errors: {},
    payload: {
      formToken: FORM_CLIENT_TOKEN,
      xUsername: xCheck.value,
      evmAddress: evmCheck.value.toLowerCase(),
      tagLink: tagCheck.value,
      quoteLink: quoteCheck.value,
      submittedAt: new Date().toISOString(),
    },
  };
}
