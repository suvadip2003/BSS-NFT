import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizeXUsername,
  validateXUsername,
  validateEvmAddress,
  validateQuotePostUrl,
  canAccessTask,
  areAllTasksCompleted,
  sanitizeExternalUrl,
  buildTaskUrls,
  validateApplicationForm,
} from "../src/utils/wlValidation.js";

test("Sequential task unlock follows Follow -> Like -> Tag -> Quote strictly", () => {
  const step0 = { follow: false, like: false, tag: false, quote: false };
  assert.equal(canAccessTask(step0, "follow"), true);
  assert.equal(canAccessTask(step0, "like"), false);
  assert.equal(canAccessTask(step0, "tag"), false);
  assert.equal(canAccessTask(step0, "quote"), false);
  assert.equal(areAllTasksCompleted(step0), false);

  const step1 = { follow: true, like: false, tag: false, quote: false };
  assert.equal(canAccessTask(step1, "like"), true);
  assert.equal(canAccessTask(step1, "tag"), false);
  assert.equal(canAccessTask(step1, "quote"), false);

  const step2 = { follow: true, like: true, tag: false, quote: false };
  assert.equal(canAccessTask(step2, "tag"), true);
  assert.equal(canAccessTask(step2, "quote"), false);

  const step3 = { follow: true, like: true, tag: true, quote: false };
  assert.equal(canAccessTask(step3, "quote"), true);
  assert.equal(areAllTasksCompleted(step3), false);

  const step4 = { follow: true, like: true, tag: true, quote: true };
  assert.equal(areAllTasksCompleted(step4), true);
});

test("X username normalization & validation", () => {
  assert.equal(normalizeXUsername("BullSheetHQ"), "@BullSheetHQ");
  assert.equal(normalizeXUsername("@@bull_01"), "@bull_01");
  assert.equal(
    normalizeXUsername("https://x.com/BullSheetHQ"),
    "@BullSheetHQ"
  );

  assert.equal(validateXUsername("@valid_user1").valid, true);
  assert.equal(validateXUsername("").valid, false);
  assert.equal(validateXUsername("@way_too_long_handle_123").valid, false);
  assert.equal(validateXUsername("<script>alert(1)</script>").valid, false);
});

test("EVM address validation accepts valid wallets and rejects malformed/zero address", () => {
  assert.equal(
    validateEvmAddress("0xAb5801a7D398351b8bE11C439e05C5B3259aeC9B").valid,
    true
  );
  assert.equal(
    validateEvmAddress("0xc130e611f7061FB0eA8b8C7952b424Fb2E662000").valid,
    true
  );
  assert.equal(validateEvmAddress("").valid, false);
  assert.equal(validateEvmAddress("0x12345").valid, false);
  assert.equal(
    validateEvmAddress("1xAb5801a7D398351b8bE11C439e05C5B3259aeC9B").valid,
    false
  );
  assert.equal(
    validateEvmAddress("0x0000000000000000000000000000000000000000").valid,
    false
  );
  assert.equal(
    validateEvmAddress("0x0000000000000000000000000000000000000001").valid,
    false
  );
  assert.equal(
    validateEvmAddress("0x000000000000000000000000000000000000dEaD").valid,
    false
  );
  assert.equal(
    validateEvmAddress("0x1111111111111111111111111111111111111111").valid,
    false
  );
});

test("Quote post URL validation enforces real HTTPS X/Twitter Snowflake links and blocks dummy IDs", () => {
  const valid = validateQuotePostUrl(
    "https://x.com/BullSheetHQ/status/2105711843758981258?s=20"
  );
  assert.equal(valid.valid, true);
  assert.equal(
    valid.value,
    "https://x.com/BullSheetHQ/status/2105711843758981258"
  );

  assert.equal(
    validateQuotePostUrl("https://twitter.com/user_1/status/2128856785541018107").valid,
    true
  );
  const photoLink = validateQuotePostUrl(
    "https://x.com/RichKettle07/status/2128399248614121725/photo/1"
  );
  assert.equal(photoLink.valid, true);
  assert.equal(
    photoLink.value,
    "https://x.com/RichKettle07/status/2128399248614121725"
  );
  assert.equal(
    validateQuotePostUrl("https://mobile.x.com/user_1/status/2128399248614121725/video/1")
      .valid,
    true
  );
  // Reject fake probe/dummy status IDs
  assert.equal(
    validateQuotePostUrl("https://x.com/frog482probe/status/111111111111111111").valid,
    false
  );
  assert.equal(
    validateQuotePostUrl("https://x.com/frog482probe/status/222222222222222222").valid,
    false
  );
  assert.equal(
    validateQuotePostUrl("https://x.com/user/status/1234567890").valid,
    false
  );
  assert.equal(validateQuotePostUrl("javascript:alert(1)").valid, false);
  assert.equal(
    validateQuotePostUrl("http://x.com/user/status/2128399248614121725").valid,
    false
  );
  assert.equal(
    validateQuotePostUrl("https://evil-x.com/user/status/2128399248614121725").valid,
    false
  );
  assert.equal(validateQuotePostUrl("https://x.com/BullSheetHQ").valid, false);
});

test("Full form rejects incomplete tasks, identical/official links, catches honeypot bots, and outputs normalized payload", () => {
  const allDone = { follow: true, like: true, tag: true, quote: true };
  const partial = { follow: true, like: true, tag: false, quote: false };
  const officialUrl = "https://x.com/BullSheetHQ/status/2105711843758981258";
  const goodInput = {
    xUsername: "BullMember",
    evmAddress: "0xAb5801a7D398351b8bE11C439e05C5B3259aeC9B",
    tagLink: "https://x.com/BullMember/status/2128856785541018107/photo/1",
    quoteLink: "https://x.com/BullMember/status/2128399248614121725",
  };

  const incomplete = validateApplicationForm(goodInput, partial, "", officialUrl);
  assert.equal(incomplete.ok, false);
  assert.ok(incomplete.errors.tasks);

  const botCheck = validateApplicationForm(
    goodInput,
    allDone,
    "https://spam.bot",
    officialUrl
  );
  assert.equal(botCheck.ok, false);
  assert.equal(botCheck.isBot, true);

  const sameLinks = validateApplicationForm(
    {
      ...goodInput,
      quoteLink: "https://twitter.com/BullMember/status/2128856785541018107/video/1",
    },
    allDone,
    "",
    officialUrl
  );
  assert.equal(sameLinks.ok, false);
  assert.ok(sameLinks.errors.quoteLink);

  const pastedOfficial = validateApplicationForm(
    { ...goodInput, tagLink: `${officialUrl}?s=20` },
    allDone,
    "",
    officialUrl
  );
  assert.equal(pastedOfficial.ok, false);
  assert.ok(pastedOfficial.errors.tagLink);

  const valid = validateApplicationForm(goodInput, allDone, "", officialUrl);
  assert.equal(valid.ok, true);
  assert.equal(valid.isBot, false);
  assert.equal(valid.payload.formToken, "bss_hr_intake_v1");
  assert.equal(valid.payload.xUsername, "@BullMember");
  assert.equal(
    valid.payload.evmAddress,
    "0xab5801a7d398351b8be11c439e05c5b3259aec9b"
  );
  assert.equal(
    valid.payload.tagLink,
    "https://x.com/BullMember/status/2128856785541018107"
  );
  assert.equal(
    valid.payload.quoteLink,
    "https://x.com/BullMember/status/2128399248614121725"
  );
});

test("sanitizeExternalUrl blocks non-https URLs safely", () => {
  assert.equal(
    sanitizeExternalUrl("https://x.com/BullSheetHQ"),
    "https://x.com/BullSheetHQ"
  );
  assert.equal(
    sanitizeExternalUrl("javascript:alert(1)"),
    "https://x.com/BullSheetHQ"
  );
});

test("buildTaskUrls generates 1-tap X intent URLs when a status URL is provided", () => {
  const fallback = buildTaskUrls("https://x.com/BullSheetHQ", "@BullSheetHQ");
  assert.equal(
    fallback.followUrl,
    "https://x.com/intent/follow?screen_name=BullSheetHQ"
  );
  assert.equal(fallback.likeUrl, "https://x.com/BullSheetHQ");
  assert.equal(fallback.tagFriendsUrl, "https://x.com/BullSheetHQ");
  assert.equal(fallback.quotePostUrl, "https://x.com/BullSheetHQ");

  const withTweet = buildTaskUrls(
    "https://x.com/BullSheetHQ/status/2105711843758981258?s=20",
    "BullSheetHQ"
  );
  assert.equal(
    withTweet.likeUrl,
    "https://x.com/intent/like?tweet_id=2105711843758981258"
  );
  assert.equal(
    withTweet.tagFriendsUrl,
    "https://x.com/intent/tweet?in_reply_to=2105711843758981258"
  );
  assert.equal(
    withTweet.quotePostUrl,
    "https://x.com/intent/tweet?url=https%3A%2F%2Fx.com%2FBullSheetHQ%2Fstatus%2F2105711843758981258"
  );
});
