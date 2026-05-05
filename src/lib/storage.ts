'use client';

import { Favorite, PlayHistory } from '@/types';

const isBrowser = typeof window !== 'undefined';

const FAVORITES_KEY = 'drama_tracker_favorites';
const HISTORY_KEY = 'drama_tracker_history';

export const storage = {
  getFavorites: (): Favorite[] => {
    if (!isBrowser) return [];
    try {
      const data = localStorage.getItem(FAVORITES_KEY);
      if (!data) return [];
      const parsed = JSON.parse(data);
      return parsed.map((f: any) => ({
        ...f,
        createdAt: new Date(f.createdAt)
      }));
    } catch {
      return [];
    }
  },

  setFavorites: (favorites: Favorite[]): void => {
    if (!isBrowser) return;
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch (e) {
      console.error('Failed to save favorites to localStorage:', e);
    }
  },

  getPlayHistory: (): PlayHistory[] => {
    if (!isBrowser) return [];
    try {
      const data = localStorage.getItem(HISTORY_KEY);
      if (!data) return [];
      const parsed = JSON.parse(data);
      return parsed.map((h: any) => ({
        ...h,
        watchedAt: new Date(h.watchedAt)
      }));
    } catch {
      return [];
    }
  },

  setPlayHistory: (history: PlayHistory[]): void => {
    if (!isBrowser) return;
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch (e) {
      console.error('Failed to save play history to localStorage:', e);
    }
  },

  clearAll: (): void => {
    if (!isBrowser) return;
    localStorage.removeItem(FAVORITES_KEY);
    localStorage.removeItem(HISTORY_KEY);
  }
};
