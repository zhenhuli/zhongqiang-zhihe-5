import { User, Favorite, PlayHistory, UserSession } from '@/types';
import * as fs from 'fs';
import * as path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const FAVORITES_FILE = path.join(DATA_DIR, 'favorites.json');
const HISTORY_FILE = path.join(DATA_DIR, 'history.json');
const SESSIONS_FILE = path.join(DATA_DIR, 'sessions.json');

const ensureDataDir = () => {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
};

const readJsonFile = <T>(filePath: string, defaultValue: T): T => {
  ensureDataDir();
  try {
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(data) as T;
    }
  } catch (error) {
    console.error(`Error reading ${filePath}:`, error);
  }
  return defaultValue;
};

const writeJsonFile = <T>(filePath: string, data: T): void => {
  ensureDataDir();
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error(`Error writing ${filePath}:`, error);
  }
};

export const db = {
  getUsers: (): User[] => {
    return readJsonFile<User[]>(USERS_FILE, []);
  },

  getUserById: (id: string): User | undefined => {
    const users = db.getUsers();
    return users.find(u => u.id === id);
  },

  getUserByUsername: (username: string): User | undefined => {
    const users = db.getUsers();
    return users.find(u => u.username.toLowerCase() === username.toLowerCase());
  },

  getUserByEmail: (email: string): User | undefined => {
    const users = db.getUsers();
    return users.find(u => u.email.toLowerCase() === email.toLowerCase());
  },

  createUser: (user: Omit<User, 'id' | 'createdAt'>): User => {
    const users = db.getUsers();
    const newUser: User = {
      ...user,
      id: generateId(),
      createdAt: new Date(),
    };
    users.push(newUser);
    writeJsonFile(USERS_FILE, users);
    return newUser;
  },

  getSessions: (): UserSession[] => {
    return readJsonFile<UserSession[]>(SESSIONS_FILE, []);
  },

  getSessionByToken: (token: string): UserSession | undefined => {
    const sessions = db.getSessions();
    return sessions.find(s => s.token === token);
  },

  createSession: (userId: string, username: string): UserSession => {
    const sessions = db.getSessions();
    const token = generateToken();
    const session: UserSession = {
      userId,
      username,
      token,
      createdAt: new Date(),
    };
    sessions.push(session);
    writeJsonFile(SESSIONS_FILE, sessions);
    return session;
  },

  deleteSession: (token: string): void => {
    const sessions = db.getSessions();
    const filteredSessions = sessions.filter(s => s.token !== token);
    writeJsonFile(SESSIONS_FILE, filteredSessions);
  },

  getFavorites: (): Favorite[] => {
    return readJsonFile<Favorite[]>(FAVORITES_FILE, []);
  },

  getFavoritesByUserId: (userId: string): Favorite[] => {
    const favorites = db.getFavorites();
    return favorites
      .filter(f => f.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  isFavorite: (userId: string, dramaId: string): boolean => {
    const favorites = db.getFavorites();
    return favorites.some(f => f.userId === userId && f.dramaId === dramaId);
  },

  toggleFavorite: (userId: string, dramaId: string): boolean => {
    const favorites = db.getFavorites();
    const existingIndex = favorites.findIndex(
      f => f.userId === userId && f.dramaId === dramaId
    );

    if (existingIndex > -1) {
      favorites.splice(existingIndex, 1);
      writeJsonFile(FAVORITES_FILE, favorites);
      return false;
    } else {
      favorites.push({
        id: generateId(),
        dramaId,
        userId,
        createdAt: new Date(),
      });
      writeJsonFile(FAVORITES_FILE, favorites);
      return true;
    }
  },

  getPlayHistory: (): PlayHistory[] => {
    return readJsonFile<PlayHistory[]>(HISTORY_FILE, []);
  },

  getPlayHistoryByUserId: (userId: string): PlayHistory[] => {
    const history = db.getPlayHistory();
    return history
      .filter(h => h.userId === userId)
      .sort((a, b) => new Date(b.watchedAt).getTime() - new Date(a.watchedAt).getTime());
  },

  addPlayHistory: (
    userId: string,
    dramaId: string,
    episodeId: string,
    progress: number = 0
  ): void => {
    const history = db.getPlayHistory();
    const existingIndex = history.findIndex(
      h => h.userId === userId && h.dramaId === dramaId && h.episodeId === episodeId
    );

    if (existingIndex > -1) {
      history[existingIndex] = {
        ...history[existingIndex],
        watchedAt: new Date(),
        progress,
      };
    } else {
      history.push({
        id: generateId(),
        dramaId,
        episodeId,
        userId,
        watchedAt: new Date(),
        progress,
      });
    }

    writeJsonFile(HISTORY_FILE, history);
  },
};

const generateId = (): string => {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

const generateToken = (): string => {
  return 'token_' + Math.random().toString(36).substring(2, 15) + 
         Math.random().toString(36).substring(2, 15) + 
         Date.now().toString(36);
};
