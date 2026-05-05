import { User, Message } from './types';

// 内存存储
let users: User[] = [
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

let messages: Message[] = [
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

// 用户相关操作
export const getUsers = () => users;

export const findUserByUsername = (username: string) => {
  return users.find(user => user.username === username);
};

export const findUserById = (id: string) => {
  return users.find(user => user.id === id);
};

export const updateUser = (id: string, updates: Partial<User>) => {
  const index = users.findIndex(user => user.id === id);
  if (index !== -1) {
    users[index] = { ...users[index], ...updates };
    return users[index];
  }
  return null;
};

// 消息相关操作
export const getMessages = () => [...messages].sort((a, b) => 
  new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
);

export const getUnreadCount = () => messages.filter(m => !m.isRead).length;

export const markMessageAsRead = (id: string) => {
  const message = messages.find(m => m.id === id);
  if (message) {
    message.isRead = true;
    return true;
  }
  return false;
};

export const markAllMessagesAsRead = () => {
  messages.forEach(m => m.isRead = true);
  return true;
};

export const addMessage = (message: Omit<Message, 'id' | 'createdAt' | 'isRead'>) => {
  const newMessage: Message = {
    ...message,
    id: String(Date.now()),
    isRead: false,
    createdAt: new Date().toISOString()
  };
  messages.unshift(newMessage);
  return newMessage;
};
