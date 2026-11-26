/**
 * Built-in audio source: the browser's own speech recognition (Chrome / Edge), no install needed.
 * It hears whatever the microphone hears, so with speakers on it picks up both sides of the call;
 * with headphones it only hears you. Lines are untagged because a single mic stream is mixed.
 */
import type { TranscriptLine } from "./screenpipe";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Recognition = any;

export function micSupported(): boolean {
  return typeof window !== "undefined" && !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
}

export class MicListener {
  private rec: Recognition | null = null;
  private queue: TranscriptLine[] = [];
  private running = false;
  private n = 0;
  error: string | null = null;

  start() {
    if (this.running) return;
    if (!micSupported()) {
      this.error = "This browser can't transcribe speech — open the app in Chrome or Edge.";
      return;
    }
    const Ctor = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const rec: Recognition = new Ctor();
    rec.continuous = true;
    rec.interimResults = false;
    rec.lang = navigator.language || "en-US";
    rec.onresult = (e: any) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        const text = r.isFinal ? String(r[0]?.transcript ?? "").trim() : "";
        if (text) this.queue.push({ key: `mic-${++this.n}`, timestamp: new Date().toISOString(), text, device: "microphone", speaker: null });
      }
    };
    rec.onerror = (e: any) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        this.error = "Microphone is blocked — click the mic/lock icon in the address bar and allow it, then reload.";
        this.running = false;
      } else if (e.error === "audio-capture") {
        this.error = "No microphone found — plug one in or pick one in your system sound settings.";
      }
      // "no-speech", "aborted", "network": harmless, onend will restart
    };
    rec.onstart = () => {
      this.error = null;
    };
    rec.onend = () => {
      if (this.running) setTimeout(() => this.running && this.safeStart(), 300); // Chrome stops every ~60s; keep going
    };
    this.rec = rec;
    this.running = true;
    this.safeStart();
  }

  private safeStart() {
    try {
      this.rec?.start();
    } catch {
      /* already started */
    }
  }

  stop() {
    this.running = false;
    try {
      this.rec?.abort();
    } catch {
      /* ignore */
    }
    this.rec = null;
  }

  drain(): TranscriptLine[] {
    const out = this.queue;
    this.queue = [];
    return out;
  }
}
