import type { GameSubmissionResult } from "@/services/game.service";

export interface CompleteMessagePayload {
  type: "kabiru:complete";
  nonce: string;
  score?: number;
  rawScore?: number;
  rawMax?: number;
  unit?: string | null;
  durationSeconds?: number;
  hintsUsed?: number;
  answers?: Record<string, unknown>;
}

export type ChildMessage =
  | { type: "kabiru:ready"; nonce: string }
  | { type: "kabiru:score"; nonce: string; score: number }
  | { type: "kabiru:capabilities"; nonce: string; supportsExternalSubmit: boolean }
  | { type: "kabiru:can_submit"; nonce: string; canSubmit: boolean }
  | CompleteMessagePayload
  | { type: "kabiru:error"; nonce: string; message: string };

export interface VirtualGameFile {
  relativePath: string;
  content: string;
  mimeType: string;
  isEntrypoint: boolean;
}

export interface BuildSandboxSrcdocOptions {
  files: VirtualGameFile[];
  config: Record<string, unknown>;
  maxScore: number;
  nonce: string;
  baseStorageUrl?: string;
  /** Jika true (mode Quiz LMS), tombol submit & skor internal disembunyikan dan dikontrol oleh footer host */
  externalSubmit?: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFiniteNonNegative(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

function parseChildMessage(raw: unknown): ChildMessage | null {
  if (!isRecord(raw) || typeof raw.type !== "string" || typeof raw.nonce !== "string" || !raw.nonce) {
    return null;
  }

  if (raw.type === "kabiru:ready") {
    return { type: "kabiru:ready", nonce: raw.nonce };
  }

  if (raw.type === "kabiru:score" && typeof raw.score === "number" && Number.isFinite(raw.score)) {
    return { type: "kabiru:score", nonce: raw.nonce, score: raw.score };
  }

  if (raw.type === "kabiru:capabilities" && typeof raw.supportsExternalSubmit === "boolean") {
    return {
      type: "kabiru:capabilities",
      nonce: raw.nonce,
      supportsExternalSubmit: raw.supportsExternalSubmit,
    };
  }

  if (raw.type === "kabiru:can_submit" && typeof raw.canSubmit === "boolean") {
    return {
      type: "kabiru:can_submit",
      nonce: raw.nonce,
      canSubmit: raw.canSubmit,
    };
  }

  if (raw.type === "kabiru:error" && typeof raw.message === "string") {
    return { type: "kabiru:error", nonce: raw.nonce, message: raw.message.slice(0, 1000) };
  }

  if (raw.type === "kabiru:complete") {
    return {
      type: "kabiru:complete",
      nonce: raw.nonce,
      score: isFiniteNonNegative(raw.score) ? raw.score : undefined,
      rawScore: isFiniteNonNegative(raw.rawScore) ? raw.rawScore : undefined,
      rawMax:
        typeof raw.rawMax === "number" && Number.isFinite(raw.rawMax) && raw.rawMax > 0
          ? raw.rawMax
          : undefined,
      unit: typeof raw.unit === "string" ? raw.unit.slice(0, 30) : raw.unit === null ? null : undefined,
      durationSeconds: isFiniteNonNegative(raw.durationSeconds) ? raw.durationSeconds : undefined,
      hintsUsed:
        typeof raw.hintsUsed === "number" && Number.isInteger(raw.hintsUsed) && raw.hintsUsed >= 0
          ? raw.hintsUsed
          : undefined,
      answers: isRecord(raw.answers) ? raw.answers : undefined,
    };
  }

  return null;
}

function escapeJsonForInlineScript(value: unknown): string {
  return JSON.stringify(value ?? {})
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}

function normalizeRelativeRef(ref: string): string {
  return ref.trim().replace(/^\.\//, "").replace(/^\/+/, "");
}

function resolveAllowedR2CspDomain(): string {
  const raw = (
    process.env.NEXT_PUBLIC_R2_PUBLIC_DOMAIN ??
    process.env.NEXT_PUBLIC_R2_DOMAIN ??
    ""
  ).trim();
  if (!raw) return "";
  const cleaned = raw.replace(/["'<>;\s]/g, "");
  return cleaned ? ` ${cleaned}` : "";
}

/**
 * Merakit dokumen HTML lengkap untuk `<iframe sandbox="allow-scripts" srcdoc="...">`
 * dengan Content-Security-Policy (CSP) ketat (`connect-src 'none'`),
 * injeksi SDK `window.Kabiru` v1.1.0, dan multi-file virtual bundler.
 */
export function buildSandboxSrcdoc(options: BuildSandboxSrcdocOptions): string {
  const { files, config, maxScore, nonce, baseStorageUrl, externalSubmit = false } = options;

  const fileMap = new Map<string, VirtualGameFile>();
  for (const f of files) {
    fileMap.set(normalizeRelativeRef(f.relativePath), f);
  }

  const entryFile =
    files.find((f) => f.isEntrypoint && f.relativePath.endsWith(".html")) ??
    files.find((f) => f.relativePath === "index.html") ??
    files.find((f) => f.relativePath.endsWith(".html"));

  const rawHtml = entryFile?.content ?? "<main><p>Entrypoint HTML tidak ditemukan.</p></main>";

  const virtualFileContents: Record<string, string> = {};
  for (const [relPath, fileObj] of fileMap.entries()) {
    virtualFileContents[relPath] = fileObj.content;
  }

  const safeConfigJson = escapeJsonForInlineScript(config);
  const safeNonceJson = escapeJsonForInlineScript(nonce);
  const safeVirtualFilesJson = escapeJsonForInlineScript(virtualFileContents);
  const safeMaxScore =
    Number.isFinite(maxScore) && maxScore > 0 ? Math.min(Math.round(maxScore), 10000) : 100;
  const r2DomainToken = resolveAllowedR2CspDomain();

  const cspMeta = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob: https://*.r2.dev${r2DomainToken}; media-src data: blob: https://*.r2.dev${r2DomainToken}; font-src data: https://fonts.gstatic.com; connect-src 'none';" />`;
  const baseTag = baseStorageUrl ? `<base href="${baseStorageUrl.replace(/"/g, "&quot;")}" />` : "";

  const externalSubmitStyle = externalSubmit
    ? `<style data-kabiru-sdk="external-submit">
  html.kabiru-external-submit body {
    background-color: #ffffff !important;
    padding: 12px 16px !important;
    min-height: auto !important;
  }
  html.kabiru-external-submit #submit-btn,
  html.kabiru-external-submit #check-btn,
  html.kabiru-external-submit #reset-btn,
  html.kabiru-external-submit #score-display,
  html.kabiru-external-submit #timer-pill,
  html.kabiru-external-submit .score-pill,
  html.kabiru-external-submit .game-header {
    display: none !important;
  }
  html.kabiru-external-submit .card {
    border: none !important;
    box-shadow: none !important;
    padding: 8px 4px !important;
  }
</style>`
    : "";

  const sdkScript = `<script>
(function () {
  var initListeners = [];
  var updateListeners = [];
  var submitRequestListeners = [];
  var pendingCompleteResolve = null;
  var activeNonce = ${safeNonceJson};
  var INITIAL_CONFIG = ${safeConfigJson};
  var MAX_SCORE = ${safeMaxScore};
  var VIRTUAL_FILES = ${safeVirtualFilesJson};
  var EXTERNAL_SUBMIT = ${externalSubmit ? "true" : "false"};
  var isInitialized = false;
  var hasExplicitCanSubmit = false;
  var currentState = {
    type: "kabiru:init",
    nonce: activeNonce,
    config: INITIAL_CONFIG,
    maxScore: MAX_SCORE,
    externalSubmit: EXTERNAL_SUBMIT
  };

  window.__KABIRU_INITIAL_CONFIG__ = INITIAL_CONFIG;
  window.__KABIRU_FILES__ = VIRTUAL_FILES;
  window.__KABIRU_EXTERNAL_SUBMIT__ = EXTERNAL_SUBMIT;

  if (EXTERNAL_SUBMIT && document.documentElement) {
    document.documentElement.classList.add("kabiru-external-submit");
  }

  function applyCssVars(cfg) {
    var t = (cfg && cfg.theme) || {};
    var r = document.documentElement.style;
    if (t.primaryColor) r.setProperty("--kabiru-primary", t.primaryColor);
    if (t.backgroundColor) r.setProperty("--kabiru-bg", t.backgroundColor);
    if (t.surfaceColor) r.setProperty("--kabiru-surface", t.surfaceColor);
    if (t.textColor) r.setProperty("--kabiru-text", t.textColor);
    if (t.accentColor) r.setProperty("--kabiru-accent", t.accentColor);
  }

  function postToHost(payload) {
    try {
      parent.postMessage(payload, "*");
    } catch (err) {}
  }

  window.addEventListener("error", function (e) {
    postToHost({
      type: "kabiru:error",
      nonce: activeNonce,
      message: String((e && e.message) || "Uncaught script error").slice(0, 500)
    });
  });

  window.addEventListener("message", function (e) {
    var d = e && e.data;
    if (!d || d.nonce !== activeNonce) return;

    if (d.type === "kabiru:init") {
      currentState = {
        type: "kabiru:init",
        nonce: activeNonce,
        config: d.config || INITIAL_CONFIG,
        maxScore: typeof d.maxScore === "number" ? d.maxScore : MAX_SCORE,
        externalSubmit: typeof d.externalSubmit === "boolean" ? d.externalSubmit : EXTERNAL_SUBMIT
      };
      window.__KABIRU_INITIAL_CONFIG__ = currentState.config;
      window.__KABIRU_EXTERNAL_SUBMIT__ = currentState.externalSubmit;
      if (document.documentElement) {
        document.documentElement.classList.toggle("kabiru-external-submit", Boolean(currentState.externalSubmit));
      }
      isInitialized = true;
      applyCssVars(currentState.config);
      initListeners.forEach(function (fn) {
        try { fn(currentState); } catch (err) {
          postToHost({ type: "kabiru:error", nonce: activeNonce, message: String(err && err.message ? err.message : err) });
        }
      });
    } else if (d.type === "kabiru:config_update") {
      currentState = {
        type: "kabiru:config_update",
        nonce: activeNonce,
        config: d.config || currentState.config,
        maxScore: typeof d.maxScore === "number" ? d.maxScore : currentState.maxScore,
        externalSubmit: currentState.externalSubmit
      };
      window.__KABIRU_INITIAL_CONFIG__ = currentState.config;
      applyCssVars(currentState.config);
      updateListeners.forEach(function (fn) {
        try { fn(currentState); } catch (err) {
          postToHost({ type: "kabiru:error", nonce: activeNonce, message: String(err && err.message ? err.message : err) });
        }
      });
    } else if (d.type === "kabiru:request_submit") {
      if (submitRequestListeners.length > 0) {
        submitRequestListeners.forEach(function (fn) {
          try { fn(); } catch (err) {
            postToHost({ type: "kabiru:error", nonce: activeNonce, message: String(err && err.message ? err.message : err) });
          }
        });
      } else {
        // Fallback backward-compatible untuk modul/template lama yang belum memanggil onSubmitRequest
        var legacyBtn = document.getElementById("submit-btn") || document.getElementById("check-btn");
        if (legacyBtn && !legacyBtn.disabled) {
          legacyBtn.click();
        }
      }
    } else if (d.type === "kabiru:result" && pendingCompleteResolve) {
      var resolve = pendingCompleteResolve;
      pendingCompleteResolve = null;
      resolve(d.result);
    }
  });

  window.Kabiru = {
    onInit: function (cb) {
      if (typeof cb !== "function") return;
      initListeners.push(cb);
      if (isInitialized) {
        try { cb(currentState); } catch (err) {
          postToHost({ type: "kabiru:error", nonce: activeNonce, message: String(err && err.message ? err.message : err) });
        }
      }
    },
    onConfigUpdate: function (cb) {
      if (typeof cb !== "function") return;
      updateListeners.push(cb);
    },
    onSubmitRequest: function (cb) {
      if (typeof cb !== "function") return;
      submitRequestListeners.push(cb);
      postToHost({ type: "kabiru:capabilities", nonce: activeNonce, supportsExternalSubmit: true });
    },
    setCanSubmit: function (canSubmit) {
      hasExplicitCanSubmit = true;
      postToHost({ type: "kabiru:can_submit", nonce: activeNonce, canSubmit: Boolean(canSubmit) });
    },
    isExternalSubmit: function () {
      return Boolean(currentState.externalSubmit);
    },
    submitScore: function (score) {
      var numeric = Number(score);
      if (!Number.isFinite(numeric)) numeric = 0;
      postToHost({ type: "kabiru:score", nonce: activeNonce, score: numeric });
    },
    complete: function (payload) {
      var body = payload && typeof payload === "object" ? payload : {};
      return new Promise(function (resolve) {
        pendingCompleteResolve = resolve;
        postToHost(Object.assign({ type: "kabiru:complete", nonce: activeNonce }, body));
      });
    },
    reportError: function (message) {
      postToHost({ type: "kabiru:error", nonce: activeNonce, message: String(message || "Runtime error").slice(0, 500) });
    },
    getConfig: function () { return currentState.config; },
    getMaxScore: function () { return currentState.maxScore; },
    readFile: function (relativePath) {
      var key = String(relativePath || "").replace(/^\\.\\//, "").replace(/^\\/+/, "");
      return VIRTUAL_FILES[key] !== undefined ? VIRTUAL_FILES[key] : null;
    },
    readJson: function (relativePath) {
      var raw = this.readFile(relativePath);
      if (raw === null) return null;
      try { return JSON.parse(raw); } catch (err) { return null; }
    }
  };

  applyCssVars(INITIAL_CONFIG);
  window.addEventListener("DOMContentLoaded", function () {
    postToHost({ type: "kabiru:ready", nonce: activeNonce });

    // Sinkronisasi otomatis status tombol submit untuk template/modul lama
    if (EXTERNAL_SUBMIT) {
      var legacyBtn = document.getElementById("submit-btn") || document.getElementById("check-btn");
      if (legacyBtn) {
        postToHost({ type: "kabiru:capabilities", nonce: activeNonce, supportsExternalSubmit: true });
        var syncLegacyState = function () {
          if (hasExplicitCanSubmit) return;
          postToHost({ type: "kabiru:can_submit", nonce: activeNonce, canSubmit: !legacyBtn.disabled });
        };
        syncLegacyState();
        if (typeof MutationObserver === "function") {
          var obs = new MutationObserver(syncLegacyState);
          obs.observe(legacyBtn, { attributes: true, attributeFilter: ["disabled"] });
        }
      }
    }
  });
})();
</script>`;

  const inlinedCssPaths = new Set<string>();
  const inlinedJsPaths = new Set<string>();

  let processedHtml = rawHtml
    .replace(
      /<link\b[^>]*rel=["']stylesheet["'][^>]*href=["']([^"']+)["'][^>]*\/?>/gi,
      (fullMatch, href: string) => {
        if (/^https?:\/\//i.test(href)) return fullMatch;
        const normalized = normalizeRelativeRef(href);
        const found = fileMap.get(normalized);
        if (!found) return fullMatch;
        inlinedCssPaths.add(normalized);
        return `<style data-virtual-file="${normalized}">\n${found.content}\n</style>`;
      },
    )
    .replace(
      /<script\b[^>]*src=["']([^"']+)["'][^>]*>\s*<\/script>/gi,
      (fullMatch, src: string) => {
        if (/^https?:\/\//i.test(src)) return fullMatch;
        const normalized = normalizeRelativeRef(src);
        const found = fileMap.get(normalized);
        if (!found) return fullMatch;
        inlinedJsPaths.add(normalized);
        return `<script data-virtual-file="${normalized}">\n${found.content.replace(/<\/script>/gi, "<\\/script>")}\n</script>`;
      },
    );

  const extraCssBlocks: string[] = [];
  const extraJsBlocks: string[] = [];
  for (const [relPath, fileObj] of fileMap.entries()) {
    if (relPath.endsWith(".css") && !inlinedCssPaths.has(relPath)) {
      extraCssBlocks.push(`<style data-virtual-file="${relPath}">\n${fileObj.content}\n</style>`);
    } else if (relPath.endsWith(".js") && !inlinedJsPaths.has(relPath)) {
      extraJsBlocks.push(
        `<script data-virtual-file="${relPath}">\n${fileObj.content.replace(/<\/script>/gi, "<\\/script>")}\n</script>`,
      );
    }
  }

  const headInject = `${cspMeta}\n${baseTag}\n${externalSubmitStyle}\n${sdkScript}\n${extraCssBlocks.join("\n")}`;
  const bodyInject = extraJsBlocks.join("\n");

  if (/<head[^>]*>/i.test(processedHtml)) {
    processedHtml = processedHtml.replace(/<head[^>]*>/i, (m) => `${m}\n${headInject}`);
  } else if (/<html[^>]*>/i.test(processedHtml)) {
    processedHtml = processedHtml.replace(/<html[^>]*>/i, (m) => `${m}\n<head>\n${headInject}\n</head>`);
  } else {
    processedHtml = `<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" />${headInject}</head><body>${processedHtml}</body></html>`;
  }

  if (bodyInject) {
    if (/<\/body>/i.test(processedHtml)) {
      processedHtml = processedHtml.replace(/<\/body>/i, `${bodyInject}\n</body>`);
    } else {
      processedHtml = `${processedHtml}\n${bodyInject}`;
    }
  }

  return processedHtml;
}

export interface CreateGameBridgeOptions {
  getFrameWindow: () => Window | null;
  nonce: string;
  getMaxScore: () => number;
  getConfig: () => Record<string, unknown>;
  externalSubmit?: boolean;
  onReady?: () => void;
  onScore?: (score: number) => void;
  onCapabilities?: (caps: { supportsExternalSubmit: boolean }) => void;
  onCanSubmitChange?: (canSubmit: boolean) => void;
  onComplete: (
    payload: CompleteMessagePayload,
    replyResult: (result: GameSubmissionResult) => void,
  ) => void | Promise<void>;
  onError?: (message: string) => void;
}

export function sendSubmitRequest(frameWin: Window | null, nonce: string): boolean {
  if (!frameWin) return false;
  frameWin.postMessage({ type: "kabiru:request_submit", nonce }, "*");
  return true;
}

export function createGameBridge(options: CreateGameBridgeOptions): () => void {
  const {
    getFrameWindow,
    nonce,
    getMaxScore,
    getConfig,
    externalSubmit = false,
    onReady,
    onScore,
    onCapabilities,
    onCanSubmitChange,
    onComplete,
    onError,
  } = options;

  const handleMessage = (event: MessageEvent) => {
    const frameWin = getFrameWindow();
    if (!frameWin || event.source !== frameWin) return;

    const msg = parseChildMessage(event.data);
    if (!msg || msg.nonce !== nonce) return;

    if (msg.type === "kabiru:ready") {
      onReady?.();
      frameWin.postMessage(
        {
          type: "kabiru:init",
          nonce,
          config: getConfig(),
          maxScore: getMaxScore(),
          externalSubmit,
        },
        "*",
      );
      return;
    }

    if (msg.type === "kabiru:capabilities") {
      onCapabilities?.({ supportsExternalSubmit: msg.supportsExternalSubmit });
      return;
    }

    if (msg.type === "kabiru:can_submit") {
      onCanSubmitChange?.(msg.canSubmit);
      return;
    }

    if (msg.type === "kabiru:score") {
      const limit = getMaxScore();
      const clamped = Math.max(0, Math.min(limit, msg.score));
      onScore?.(clamped);
      return;
    }

    if (msg.type === "kabiru:error") {
      onError?.(msg.message);
      return;
    }

    if (msg.type === "kabiru:complete") {
      const replyResult = (result: GameSubmissionResult) => {
        const currentFrame = getFrameWindow();
        if (!currentFrame) return;
        currentFrame.postMessage(
          {
            type: "kabiru:result",
            nonce,
            result,
          },
          "*",
        );
      };
      void onComplete(msg, replyResult);
    }
  };

  window.addEventListener("message", handleMessage);
  return () => {
    window.removeEventListener("message", handleMessage);
  };
}
