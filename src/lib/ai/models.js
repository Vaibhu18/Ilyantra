
export const MODELS = [
  { id: "gemini-3.8-flash", label: "Gemini 3.8 Flash", hint: "Fast, best default", free: true },
  { id: "gemini-3.6-flash", label: "Gemini 3.6 Flash", hint: "Fast and balanced", free: true },
  { id: "gemini-3-flash-preview", label: "Gemini 3 Flash (preview)", hint: "Previous-generation Flash, preview", free: true },
  { id: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash-Lite", hint: "Cheapest and quickest", free: true },
  { id: "gemini-3.1-flash-lite", label: "Gemini 3.1 Flash-Lite", hint: "Lightweight and high-volume", free: true },
  { id: "gemini-3.1-pro-preview", label: "Gemini 3.1 Pro (preview)", hint: "Deeper reasoning – needs a paid API plan", free: false },
];

export const FALLBACK_MODEL = "gemini-3.8-flash";

export function resolveModel(requested) {
  const allowed = new Set(MODELS.map((m) => m.id));
  if (requested && allowed.has(requested)) return requested;
  const fromEnv = process.env.GEMINI_MODEL;
  if (fromEnv && allowed.has(fromEnv)) return fromEnv;
  return FALLBACK_MODEL;
}
