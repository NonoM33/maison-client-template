/**
 * Minimal concierge widget — gold FAB + slide-up panel.
 *
 * This is a starting point. The Claude Design canvas usually produces a richer
 * UI (toast, quick replies, lead capture). When you integrate the design,
 * either:
 *   a) port the additional UI bits into this file, or
 *   b) replace this widget entirely with a richer one inspired by `fwurtz`.
 *
 * What matters for the SDK contract:
 *   - POST `/api/concierge` with { history, page }
 *   - Response: { text, fallback? }
 */

import type { Message, PageContext } from "../domain/types";
import {
  CONCIERGE_NAME,
  detectPage,
  fallbackReply,
  greetingFor,
} from "../domain/widget-content";

interface UIMessage extends Message {
  readonly time: string;
}

const STORAGE_KEY = "maison-concierge-v1";
const TOAST_DELAY_MS = 16_000;
const HISTORY_CAP = 16;

interface PersistedState {
  messages: UIMessage[];
  toastShown: boolean;
  opened: boolean;
}

const defaultState = (): PersistedState => ({
  messages: [],
  toastShown: false,
  opened: false,
});

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    return { ...defaultState(), ...(JSON.parse(raw) as Partial<PersistedState>) };
  } catch {
    return defaultState();
  }
}

function timeLabel(): string {
  return new Date()
    .toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })
    .replace(":", "h");
}

function escapeHtml(text: string): string {
  return text.replace(/[&<>]/g, (c) =>
    c === "&" ? "&amp;" : c === "<" ? "&lt;" : "&gt;",
  );
}

async function callApi(history: readonly Message[], page: PageContext): Promise<string> {
  try {
    const res = await fetch("/api/concierge", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ history, page }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const body = (await res.json()) as { text?: string };
    return body.text ?? fallbackReply();
  } catch {
    return fallbackReply();
  }
}

function init(): void {
  if (typeof window === "undefined") return;
  if (document.getElementById("maison-concierge-root")) return;

  const state = loadState();
  const page: PageContext = detectPage(window.location.pathname);

  const root = document.createElement("div");
  root.id = "maison-concierge-root";
  root.innerHTML = `
    <style>
      .mc-fab {
        position: fixed; right: 24px; bottom: 24px; z-index: 9999;
        width: 56px; height: 56px; border-radius: 50%;
        background: var(--brand-accent, #C9A86A);
        color: white; border: none; cursor: pointer;
        box-shadow: 0 10px 24px rgba(0,0,0,.18);
        display: flex; align-items: center; justify-content: center;
        font-size: 24px;
      }
      .mc-panel {
        position: fixed; right: 24px; bottom: 96px; z-index: 9999;
        width: min(380px, calc(100vw - 32px)); max-height: 70vh;
        background: white; color: var(--brand-ink, #1A1A1A);
        border-radius: 16px;
        box-shadow: 0 20px 50px rgba(0,0,0,.25);
        display: none; flex-direction: column;
        font-family: var(--font-body, system-ui);
      }
      .mc-panel.open { display: flex; }
      .mc-header { padding: 16px; border-bottom: 1px solid #eee; font-family: var(--font-heading, serif); font-size: 18px; }
      .mc-body { flex: 1; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 12px; }
      .mc-msg { padding: 10px 14px; border-radius: 12px; max-width: 80%; line-height: 1.4; }
      .mc-msg.user { background: var(--brand-ink, #1A1A1A); color: white; align-self: flex-end; }
      .mc-msg.concierge { background: #f5f5f5; align-self: flex-start; }
      .mc-time { font-size: 11px; opacity: .55; margin: -6px 4px 4px; }
      .mc-input { display: flex; gap: 8px; padding: 12px; border-top: 1px solid #eee; }
      .mc-input input { flex: 1; padding: 10px 12px; border: 1px solid #ddd; border-radius: 8px; font: inherit; }
      .mc-input button { padding: 10px 16px; background: var(--brand-primary, #0F0F0F); color: white; border: none; border-radius: 8px; cursor: pointer; }
    </style>
    <button class="mc-fab" aria-label="Ouvrir le concierge">✦</button>
    <div class="mc-panel" role="dialog" aria-label="Concierge">
      <div class="mc-header">${escapeHtml(CONCIERGE_NAME)}</div>
      <div class="mc-body" id="mc-body"></div>
      <form class="mc-input">
        <input type="text" placeholder="Écrivez votre message..." required />
        <button type="submit">→</button>
      </form>
    </div>
  `;
  document.body.appendChild(root);

  const fab = root.querySelector<HTMLButtonElement>(".mc-fab")!;
  const panel = root.querySelector<HTMLDivElement>(".mc-panel")!;
  const body = root.querySelector<HTMLDivElement>("#mc-body")!;
  const input = root.querySelector<HTMLInputElement>("input")!;
  const form = root.querySelector<HTMLFormElement>("form")!;

  function persist(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // localStorage unavailable — fine
    }
  }

  function render(): void {
    body.innerHTML = state.messages
      .map(
        (m) => `
          <div class="mc-msg ${m.role === "user" ? "user" : "concierge"}">${escapeHtml(m.text)}</div>
          <div class="mc-time" style="text-align:${m.role === "user" ? "right" : "left"};">${m.time}</div>
        `,
      )
      .join("");
    body.scrollTop = body.scrollHeight;
  }

  function open(): void {
    if (!state.opened) {
      state.opened = true;
      if (state.messages.length === 0) {
        state.messages.push({
          role: "concierge",
          text: greetingFor(page),
          time: timeLabel(),
        });
      }
      persist();
    }
    panel.classList.add("open");
    render();
    input.focus();
  }

  function close(): void {
    panel.classList.remove("open");
  }

  fab.addEventListener("click", () => {
    if (panel.classList.contains("open")) close();
    else open();
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;

    state.messages.push({ role: "user", text, time: timeLabel() });
    input.value = "";
    persist();
    render();

    const history = state.messages
      .slice(-HISTORY_CAP)
      .map(({ role, text: t }) => ({ role, text: t }));
    const reply = await callApi(history, page);

    state.messages.push({ role: "concierge", text: reply, time: timeLabel() });
    persist();
    render();
  });

  if (!state.toastShown) {
    window.setTimeout(() => {
      if (!state.opened) {
        state.toastShown = true;
        persist();
      }
    }, TOAST_DELAY_MS);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init, { once: true });
} else {
  init();
}
