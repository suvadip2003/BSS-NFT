import React, { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { SITE_CONFIG } from "../config/siteConfig";
import {
  TASK_ORDER,
  canAccessTask,
  areAllTasksCompleted,
  sanitizeExternalUrl,
  validateApplicationForm,
} from "../utils/wlValidation";

const SUBMIT_COOLDOWN_MS = 5000;

export default function Apply() {
  const [tasks, setTasks] = useState({
    follow: false,
    like: false,
    tag: false,
    quote: false,
  });

  const [formData, setFormData] = useState({
    xUsername: "",
    evmAddress: "",
    tagLink: "",
    quoteLink: "",
  });

  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const lastSubmitAtRef = useRef(0);

  const taskItems = [
    {
      key: "follow",
      stepLabel: "01 / FOLLOW",
      title: `Follow ${SITE_CONFIG.xHandle} on X`,
      hint: "Required first step to unlock task 02.",
      buttonText: "Follow ↗",
      url: sanitizeExternalUrl(SITE_CONFIG.tasks.followUrl),
    },
    {
      key: "like",
      stepLabel: "02 / LIKE",
      title: "Like the official announcement post",
      hint: "Required after following to unlock task 03.",
      buttonText: "Like Post ↗",
      url: sanitizeExternalUrl(SITE_CONFIG.tasks.likeUrl),
    },
    {
      key: "tag",
      stepLabel: "03 / TAG",
      title: "Tag 2 friends in the post replies",
      hint: "Required after liking to unlock task 04.",
      buttonText: "Tag 2 Friends ↗",
      url: sanitizeExternalUrl(SITE_CONFIG.tasks.tagFriendsUrl),
    },
    {
      key: "quote",
      stepLabel: "04 / QUOTE POST",
      title: "Quote post the announcement",
      hint: "Required to unlock the 4 candidate fields below.",
      buttonText: "Quote Post ↗",
      url: sanitizeExternalUrl(SITE_CONFIG.tasks.quotePostUrl),
    },
  ];

  const completedCount = TASK_ORDER.filter((k) => tasks[k]).length;
  const allTasksDone = areAllTasksCompleted(tasks);

  const handleCompleteTask = (taskKey) => {
    if (!canAccessTask(tasks, taskKey)) return;

    setTasks((prev) => ({ ...prev, [taskKey]: true }));
    setStatusMessage(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setStatusMessage(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const now = Date.now();
    if (now - lastSubmitAtRef.current < SUBMIT_COOLDOWN_MS) {
      setStatusMessage({
        type: "error",
        text: "Please wait a few seconds before submitting again.",
      });
      return;
    }

    const validation = validateApplicationForm(
      formData,
      tasks,
      honeypot,
      SITE_CONFIG.announcementUrl
    );

    // Silently ignore automated bots hitting the hidden honeypot input
    if (validation.isBot) {
      setStatusMessage({
        type: "success",
        text: "Application recorded.",
      });
      return;
    }

    if (!validation.ok) {
      setErrors(validation.errors);
      return;
    }

    const endpoint = SITE_CONFIG.googleSheetEndpoint;
    if (
      !endpoint ||
      endpoint.includes("PASTE_YOUR_GOOGLE_APPS_SCRIPT") ||
      !endpoint.startsWith("https://")
    ) {
      setStatusMessage({
        type: "error",
        text: "Application endpoint is not configured yet. Paste your Google Apps Script URL in src/config/siteConfig.js.",
      });
      return;
    }

    setIsSubmitting(true);
    lastSubmitAtRef.current = now;

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "text/plain;charset=utf-8",
        },
        body: JSON.stringify(validation.payload),
      });

      let result = {};
      try {
        result = await response.json();
      } catch {
        if (!response.ok) {
          throw new Error("Unexpected response from submission endpoint.");
        }
        result = { success: true };
      }

      if (result.duplicate) {
        const dupMsg =
          result.error ||
          "You have already submitted the form. Duplicate X username, EVM address, or post links are not allowed.";
        setStatusMessage({
          type: "error",
          text: dupMsg,
        });
        window.alert(dupMsg);
        return;
      }

      if (!result.success) {
        throw new Error(result.error || "Submission failed. Please try again.");
      }

      setStatusMessage({
        type: "success",
        text: `Application received for ${validation.payload.xUsername} (${validation.payload.evmAddress}). HR will review your dossier.`,
      });
      setFormData({
        xUsername: "",
        evmAddress: "",
        tagLink: "",
        quoteLink: "",
      });
    } catch (err) {
      setStatusMessage({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Network error while submitting application. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="ticker">
        <span>● HR INTAKE: OPEN</span>
        <span>INTERNAL DOCUMENT / BSS-002</span>
      </div>

      <main className="apply-wrap">
        <div className="apply-container">
          <div className="apply-header">
            <div className="eyebrow">
              <span className="dot" />
              CANDIDATE INTAKE • STEP BY STEP
            </div>

            <h1 className="apply-title">
              Apply for <em>employment.</em>
            </h1>

            <p className="desc">
              Complete all 4 verification tasks in order below. Once done, the
              candidate submission fields will unlock.
            </p>
          </div>

          <div className="window window-flat">
            <div className="windowbar">
              <span className="light" />
              <span className="light" />
              <span className="light" />
              <span style={{ marginLeft: "auto" }}>
                BSS_CANDIDATE_INTAKE.xlsx
              </span>
            </div>

            <div className="windowbody">
              <div className="docname">
                ▤ Step 1 — Mandatory Office Tasks ({completedCount}/4 Done)
              </div>
              <div className="toolbar">
                Complete sequentially: Follow → Like → Tag 2 Friends → Quote Post
              </div>

              <div className="task-list">
                {taskItems.map((item) => {
                  const isDone = tasks[item.key];
                  const isUnlocked = canAccessTask(tasks, item.key);
                  const rowClass = `task-row${isDone ? " done" : ""}${
                    !isUnlocked && !isDone ? " locked" : ""
                  }`;

                  return (
                    <div key={item.key} className={rowClass}>
                      <div className="task-meta">
                        <span className="task-step">{item.stepLabel}</span>
                        <span className="task-name">{item.title}</span>
                        <span className="task-hint">
                          {isDone
                            ? "Completed"
                            : isUnlocked
                              ? item.hint
                              : "Locked — complete the previous step first."}
                        </span>
                      </div>

                      {isDone ? (
                        <span className="task-badge-done">✓ DONE</span>
                      ) : isUnlocked ? (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => handleCompleteTask(item.key)}
                          className="task-btn"
                        >
                          {item.buttonText}
                        </a>
                      ) : (
                        <button
                          type="button"
                          disabled
                          className="task-btn"
                        >
                          {item.buttonText}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="form-divider">
                <div className="docname">▤ Step 2 — Candidate Details</div>
                <div className="toolbar" style={{ marginBottom: 16 }}>
                  {allTasksDone
                    ? "Unlocked — Fill in your X username, EVM address, Tag link, and Quote Post link."
                    : "Locked — Complete all 4 steps above to open the 4 submission fields."}
                </div>

                {!allTasksDone ? (
                  <div className="form-locked-box">
                    FIELDS LOCKED ({completedCount}/4 TASKS COMPLETED). FINISH
                    FOLLOW → LIKE → TAG 2 FRIENDS → QUOTE POST ABOVE TO UNLOCK.
                  </div>
                ) : (
                  <form className="intake-form" onSubmit={handleSubmit} noValidate>
                    {/* Hidden anti-bot honeypot */}
                    <input
                      type="text"
                      name="companyWebsite"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                      className="honeypot-field"
                    />

                    <div className="field-group">
                      <label className="field-label" htmlFor="xUsername">
                        1. X USERNAME *
                      </label>
                      <input
                        id="xUsername"
                        name="xUsername"
                        type="text"
                        value={formData.xUsername}
                        onChange={handleInputChange}
                        placeholder="@yourhandle"
                        autoComplete="off"
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        className={`field-input${errors.xUsername ? " has-error" : ""}`}
                      />
                      {errors.xUsername && (
                        <span className="field-error">{errors.xUsername}</span>
                      )}
                    </div>

                    <div className="field-group">
                      <label className="field-label" htmlFor="evmAddress">
                        2. EVM ADDRESS *
                      </label>
                      <input
                        id="evmAddress"
                        name="evmAddress"
                        type="text"
                        value={formData.evmAddress}
                        onChange={handleInputChange}
                        placeholder="0x... (your 42-character EVM wallet address)"
                        autoComplete="off"
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        className={`field-input${errors.evmAddress ? " has-error" : ""}`}
                      />
                      {errors.evmAddress && (
                        <span className="field-error">{errors.evmAddress}</span>
                      )}
                    </div>

                    <div className="field-group">
                      <label className="field-label" htmlFor="tagLink">
                        3. TAG 2 FRIENDS LINK (YOUR REPLY URL) *
                      </label>
                      <input
                        id="tagLink"
                        name="tagLink"
                        type="url"
                        inputMode="url"
                        value={formData.tagLink}
                        onChange={handleInputChange}
                        placeholder="https://x.com/yourhandle/status/1234567890"
                        autoComplete="off"
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        className={`field-input${errors.tagLink ? " has-error" : ""}`}
                      />
                      <span className="field-hint">
                        On X app: go to your Reply with @2friends → Share → Copy link
                      </span>
                      {errors.tagLink && (
                        <span className="field-error">{errors.tagLink}</span>
                      )}
                    </div>

                    <div className="field-group">
                      <label className="field-label" htmlFor="quoteLink">
                        4. QUOTE POST LINK (YOUR QUOTE URL) *
                      </label>
                      <input
                        id="quoteLink"
                        name="quoteLink"
                        type="url"
                        inputMode="url"
                        value={formData.quoteLink}
                        onChange={handleInputChange}
                        placeholder="https://x.com/yourhandle/status/9876543210"
                        autoComplete="off"
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        className={`field-input${errors.quoteLink ? " has-error" : ""}`}
                      />
                      <span className="field-hint">
                        On X app: open your Quote Post → Share → Copy link
                      </span>
                      {errors.quoteLink && (
                        <span className="field-error">{errors.quoteLink}</span>
                      )}
                    </div>

                    {statusMessage && (
                      <div className={`status-box ${statusMessage.type}`}>
                        {statusMessage.text}
                      </div>
                    )}

                    <div>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="cta"
                      >
                        {isSubmitting
                          ? "Submitting application..."
                          : "Submit application"}
                        <span>↗</span>
                      </button>
                    </div>
                  </form>
                )}
              </div>

              <div className="formula">
                ƒx　=VERIFY_DOSSIER(X_HANDLE, EVM_ADDRESS, TAG_LINK, QUOTE_LINK)
              </div>
              <div className="tab">Candidate Intake</div>
            </div>
          </div>

          <div className="small" style={{ marginTop: 22 }}>
            <Link to="/">← Back to The Office</Link>
          </div>
        </div>
      </main>
    </>
  );
}
