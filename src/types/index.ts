export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface Episode {
  id: string;
  dramaId: string;
  season: number;
  episodeNumber: number;
  title: string;
  duration: string;
  thumbnail: string;
  videoUrl: string;
}

export interface Drama {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  coverImage: string;
  rating: number;
  year: number;
  region: string;
  categories: string[];
  status: 'ongoing' | 'completed';
  totalEpisodes: number;
  currentEpisodes: number;
  director: string;
  cast: string[];
  episodes: Episode[];
  views: number;
  likes: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  id: string;
  username: string;
  email: string;
  password: string;
  createdAt: Date;
}

export interface UserSession {
  userId: string;
  username: string;
  token: string;
  createdAt: Date;
}

export interface Favorite {
  id: string;
  dramaId: string;
  userId: string;
  createdAt: Date;
}

export interface PlayHistory {
  id: string;
  dramaId: string;
  episodeId: string;
  userId: string;
  watchedAt: Date;
  progress: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  pagination?: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}
