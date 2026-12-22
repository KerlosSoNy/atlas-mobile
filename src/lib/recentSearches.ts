// Atlas Mobile - recent searches in AsyncStorage, as the web header keeps them (max 5, newest first).
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'recent_searches';
export const RECENT_SEARCHES_LIMIT = 5;

export async function loadRecentSearches(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    const list: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter((q): q is string => typeof q === 'string').slice(0, RECENT_SEARCHES_LIMIT) : [];
  } catch {
    return [];
  }
}

async function save(list: string[]) {
  await AsyncStorage.setItem(KEY, JSON.stringify(list)).catch(() => undefined);
  return list;
}

/** Adds q first and drops older copies (ignoring case). */
export async function rememberSearch(q: string): Promise<string[]> {
  const query = q.trim();
  if (!query) return loadRecentSearches();
  const list = await loadRecentSearches();
  return save([query, ...list.filter((x) => x.toLowerCase() !== query.toLowerCase())].slice(0, RECENT_SEARCHES_LIMIT));
}

export async function removeRecentSearch(q: string): Promise<string[]> {
  const list = await loadRecentSearches();
  return save(list.filter((x) => x.toLowerCase() !== q.toLowerCase()));
}
