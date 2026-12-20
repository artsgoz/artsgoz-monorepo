import { useState, useCallback, useEffect, useMemo } from 'react';
import { useAuth } from '@base-components';
import { internshipApi } from '../../../api/index.js';

const STORAGE_KEY = 'artsgoz_bookmarked_internships_v1';
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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
  const { user, profile } = useAuth();
  const isAuthenticated = Boolean(user || profile);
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

  // Sync bookmarks from live backend when logged in
  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    void internshipApi
      .getBookmarkedInternships()
      .then((res) => {
        if (!active || !Array.isArray(res.data)) return;
        const ids = res.data.map((item) => item.id);
        setBookmarkedOrder(ids);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
        } catch {
          // Ignore quota errors in private browsing
        }
      })
      .catch(() => {
        // Keep local bookmarks when offline
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const bookmarkedIds = useMemo(
    () => new Set(bookmarkedOrder),
    [bookmarkedOrder],
  );

  const toggleBookmark = useCallback(
    (id: string) => {
      const willBookmark = !bookmarkedIds.has(id);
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

      if (isAuthenticated && UUID_REGEX.test(id)) {
        const req = willBookmark
          ? internshipApi.addInternshipBookmark(id)
          : internshipApi.removeInternshipBookmark(id);
        void req.catch(() => {
          // Keep optimistic UI state on transient offline failure
        });
      }
    },
    [bookmarkedIds, isAuthenticated],
  );

  const isBookmarked = useCallback(
    (id: string) => bookmarkedIds.has(id),
    [bookmarkedIds],
  );

  return { bookmarkedIds, bookmarkedOrder, toggleBookmark, isBookmarked };
}
