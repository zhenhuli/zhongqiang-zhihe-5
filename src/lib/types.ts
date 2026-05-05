export interface User {
  id: string;
  username: string;
  password: string;
  nickname: string;
  avatar: string;
  gender: 'male' | 'female' | 'unknown';
  signature: string;
}

export interface Message {
  id: string;
  title: string;
  content: string;
  type: 'system' | 'notification' | 'message';
  isRead: boolean;
  createdAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
