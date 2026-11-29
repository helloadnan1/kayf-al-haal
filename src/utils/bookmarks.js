const STORAGE_KEY = "kayf-bookmarks";

function readAll() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeAll(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // স্টোরেজ পূর্ণ বা অনুপলব্ধ হলে নীরবে উপেক্ষা করা হচ্ছে
  }
}

function getId(source) {
  return (
    source.url || `${source.title}-${(source.banglaTranslation || "").slice(0, 20)}`
  );
}

export function isBookmarked(source) {
  const id = getId(source);
  return readAll().some((item) => getId(item) === id);
}

export function toggleBookmark(source) {
  const id = getId(source);
  const list = readAll();
  const exists = list.some((item) => getId(item) === id);

  const updated = exists
    ? list.filter((item) => getId(item) !== id)
    : [...list, { ...source, savedAt: Date.now() }];

  writeAll(updated);
  return !exists;
}

export function getBookmarks() {
  return readAll().sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
}

export function removeBookmark(source) {
  const id = getId(source);
  writeAll(readAll().filter((item) => getId(item) !== id));
}