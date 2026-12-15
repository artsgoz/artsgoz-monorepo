import { useState, useCallback, useEffect, useMemo } from 'react';

const STORAGE_KEY = 'artsgoz_bookmarked_internships_v1';

function readStorageArray(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

export function useBookmarkedInternships() {
  const [bookmarkedOrder, setBookmarkedOrder] = useState<string[]>(() =>
    readStorageArray(),
  );

  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        setBookmarkedOrder(readStorageArray());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const bookmarkedIds = useMemo(
    () => new Set(bookmarkedOrder),
    [bookmarkedOrder],
  );

  const toggleBookmark = useCallback((id: string) => {
    setBookmarkedOrder((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota errors in private browsing
      }
      return next;
    });
  }, []);

  const isBookmarked = useCallback(
    (id: string) => bookmarkedIds.has(id),
    [bookmarkedIds],
  );

  return { bookmarkedIds, bookmarkedOrder, toggleBookmark, isBookmarked };
}
