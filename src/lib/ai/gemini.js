import { GoogleGenAI } from "@google/genai";
import { SYSTEM_PROMPT } from "./prompts.js";

export function getApiKeys(env = process.env) {
  const keys = [
    env.GEMINI_API_KEY,
    ...(env.GEMINI_API_KEYS || "").split(/[,\s]+/),
    ...Array.from({ length: 10 }, (_, i) => env[`GEMINI_API_KEY_${i + 1}`]),
  ]
    .map((k) => (k || "").trim())
    .filter(Boolean);
  return [...new Set(keys)];
}

const clients = new Map();
function clientFor(key) {
  let client = clients.get(key);
  if (!client) clients.set(key, (client = new GoogleGenAI({ apiKey: key })));
  return client;
}

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const cooldownUntil = new Map();
const COOLDOWN_QUOTA_MS = 60 * 1000;
const COOLDOWN_AUTH_MS = 10 * 60 * 1000;

function orderedKeys() {
  const now = Date.now();
  const all = shuffle(getApiKeys());
  return [...all.filter((k) => (cooldownUntil.get(k) ?? 0) <= now), ...all.filter((k) => (cooldownUntil.get(k) ?? 0) > now)];
}

function rotation(error) {
  const status = error?.status ?? error?.code;
  if (status === 429 || status === 503) return COOLDOWN_QUOTA_MS;
  if (status === 401 || status === 403) return COOLDOWN_AUTH_MS;
  if (status === 400 && /API key/i.test(error?.message || "")) return COOLDOWN_AUTH_MS;
  return 0;
}

export async function* streamGemini({ model, contents, signal }) {
  const keys = orderedKeys();
  if (keys.length === 0) {
    const err = new Error("GEMINI_API_KEY is not configured on the server.");
    err.code = "NO_API_KEY";
    throw err;
  }

  const config = {
    systemInstruction: SYSTEM_PROMPT,
    maxOutputTokens: 32768,
    abortSignal: signal,
  };
  const thinking = (process.env.GEMINI_THINKING || "").toUpperCase();
  if (["MINIMAL", "LOW", "MEDIUM", "HIGH"].includes(thinking)) {
    config.thinkingConfig = { thinkingLevel: thinking };
  }

  let lastError;
  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    let started = false;
    try {
      const stream = await clientFor(key).models.generateContentStream({ model, contents, config });
      for await (const chunk of stream) {
        const text = chunk.text;
        if (text) {
          started = true;
          yield text;
        }
      }
      return;
    } catch (error) {
      const cooldown = rotation(error);
      if (started || signal?.aborted || !cooldown || i === keys.length - 1) throw error;
      cooldownUntil.set(key, Date.now() + cooldown);
      console.warn(`[gemini] key ${i + 1}/${keys.length} failed (status ${error?.status ?? error?.code}), trying another key`);
      lastError = error;
    }
  }
  throw lastError;
}

export function friendlyAiError(error) {
  if (error?.code === "NO_API_KEY") return "The AI key is not configured on the server.";
  const status = error?.status ?? error?.code;
  if (status === 429) return "The AI service is busy or the quota is used up. Please try again in a minute.";
  if (status === 400 && /API key/i.test(error?.message || "")) return "The configured AI key is invalid.";
  if (status === 401 || status === 403) return "The AI key was rejected. Check GEMINI_API_KEY.";
  if (status === 404) return "The selected AI model is not available. Pick another model.";
  if (status >= 500) return "The AI service had a problem. Please try again.";
  return "Generation failed. Please try again.";
}
