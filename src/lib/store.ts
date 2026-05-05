import { User, Message } from './types';
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const MESSAGES_FILE = path.join(DATA_DIR, 'messages.json');

const defaultUsers: User[] = [
  {
    id: '1',
    username: 'admin',
    password: '123456',
    nickname: '管理员',
    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=default%20user%20avatar%20simple%20cartoon%20style&image_size=square',
    gender: 'male',
    signature: '这是我的签名，欢迎来到我的个人中心！'
  }
];

const defaultMessages: Message[] = [
  {
    id: '1',
    title: '系统通知',
    content: '欢迎使用个人中心应用，您可以在这里修改您的个人资料和查看消息通知。',
    type: 'system',
    isRead: false,
    createdAt: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: '2',
    title: '新功能上线',
    content: '我们已经上线了头像裁剪功能，您可以上传并裁剪您的头像了！',
    type: 'notification',
    isRead: false,
    createdAt: new Date(Date.now() - 172800000).toISOString()
  },
  {
    id: '3',
    title: '安全提醒',
    content: '请妥善保管您的账号密码，定期更换密码以确保账号安全。',
    type: 'system',
    isRead: true,
    createdAt: new Date(Date.now() - 259200000).toISOString()
  }
];

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadUsers(): User[] {
  ensureDataDir();
  if (fs.existsSync(USERS_FILE)) {
    try {
      const data = fs.readFileSync(USERS_FILE, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      console.error('加载用户数据失败:', error);
      return defaultUsers;
    }
  } else {
    saveUsers(defaultUsers);
    return defaultUsers;
  }
}

function saveUsers(users: User[]) {
  ensureDataDir();
  try {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf-8');
  } catch (error) {
    console.error('保存用户数据失败:', error);
  }
}

function loadMessages(): Message[] {
  ensureDataDir();
  if (fs.existsSync(MESSAGES_FILE)) {
    try {
      const data = fs.readFileSync(MESSAGES_FILE, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      console.error('加载消息数据失败:', error);
      return defaultMessages;
    }
  } else {
    saveMessages(defaultMessages);
    return defaultMessages;
  }
}

function saveMessages(messages: Message[]) {
  ensureDataDir();
  try {
    fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2), 'utf-8');
  } catch (error) {
    console.error('保存消息数据失败:', error);
  }
}

export const getUsers = () => loadUsers();

export const findUserByUsername = (username: string) => {
  const users = loadUsers();
  return users.find(user => user.username === username);
};

export const findUserById = (id: string) => {
  const users = loadUsers();
  return users.find(user => user.id === id);
};

export const updateUser = (id: string, updates: Partial<User>) => {
  const users = loadUsers();
  const index = users.findIndex(user => user.id === id);
  if (index !== -1) {
    users[index] = { ...users[index], ...updates };
    saveUsers(users);
    return users[index];
  }
  return null;
};

export const getMessages = () => {
  const messages = loadMessages();
  return [...messages].sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
};

export const getUnreadCount = () => {
  const messages = loadMessages();
  return messages.filter(m => !m.isRead).length;
};

export const markMessageAsRead = (id: string) => {
  const messages = loadMessages();
  const message = messages.find(m => m.id === id);
  if (message) {
    message.isRead = true;
    saveMessages(messages);
    return true;
  }
  return false;
};

export const markAllMessagesAsRead = () => {
  const messages = loadMessages();
  messages.forEach(m => m.isRead = true);
  saveMessages(messages);
  return true;
};

export const addMessage = (message: Omit<Message, 'id' | 'createdAt' | 'isRead'>) => {
  const messages = loadMessages();
  const newMessage: Message = {
    ...message,
    id: String(Date.now()),
    isRead: false,
    createdAt: new Date().toISOString()
  };
  messages.unshift(newMessage);
  saveMessages(messages);
  return newMessage;
};
