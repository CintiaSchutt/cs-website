const STORAGE_KEY = 'flashcards-known';

/** Ids of the cards this visitor marked "Know it". Saved in their browser only. */
export function loadKnown(): Set<string> {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]');
    return new Set(Array.isArray(value) ? value.filter((id) => typeof id === 'string') : []);
  } catch {
    return new Set();
  }
}

export function saveKnown(known: Set<string>): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...known]));
  } catch {
    /* Storage unavailable: progress lasts until the page is closed. */
  }
}
