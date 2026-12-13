// Persistent Settings (Gemini API Key & Model Name) in localStorage

const SETTINGS_KEY = 'russian_spire_settings_v1';

export const DEFAULT_SETTINGS = {
  apiKey: '',
  model: 'gemini-3.5-flash-lite',
};

export function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw);
    return {
      apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey.trim() : '',
      model:
        typeof parsed.model === 'string' && parsed.model.trim()
          ? parsed.model.trim()
          : DEFAULT_SETTINGS.model,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings({ apiKey, model }) {
  const clean = {
    apiKey: String(apiKey || '').trim(),
    model: String(model || '').trim() || DEFAULT_SETTINGS.model,
  };
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(clean));
  } catch {
    // ignore quota errors
  }
  return clean;
}

export function hasApiKey() {
  return Boolean(loadSettings().apiKey);
}
