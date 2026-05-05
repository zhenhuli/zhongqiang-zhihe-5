const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'frontend')));

const rooms = {};
const users = {};
const danmakuPool = {};

const sensitiveWords = [
  '脏话', '侮辱', '垃圾', '傻逼', '妈的', '操', '干', '日',
  '去死', '笨蛋', '白痴', '脑残', '智障', '傻瓜', '废物'
];

const levelColors = [
  '#999999',
  '#333333',
  '#0066cc',
  '#009933',
  '#ff9900',
  '#ff3333',
  '#9933ff',
  '#ff3399'
];

function getLevelColor(level) {
  const index = Math.min(level, levelColors.length - 1);
  return levelColors[index];
}

function filterSensitiveWords(text) {
  let filteredText = text;
  for (const word of sensitiveWords) {
    const regex = new RegExp(word, 'gi');
    filteredText = filteredText.replace(regex, '***');
  }
  return filteredText;
}

function containsSensitiveWord(text) {
  for (const word of sensitiveWords) {
    if (text.toLowerCase().includes(word.toLowerCase())) {
      return true;
    }
  }
  return false;
}

function getRoom(roomId) {
  if (!rooms[roomId]) {
    rooms[roomId] = {
      id: roomId,
      onlineUsers: [],
      danmakuList: [],
      createdTime: Date.now()
    };
  }
  return rooms[roomId];
}

function addUserToRoom(userId, roomId, nickname, level) {
  const room = getRoom(roomId);
  
  if (!users[userId]) {
    users[userId] = {
      id: userId,
      nickname: nickname,
      level: level,
      roomId: roomId,
      joinTime: Date.now(),
      blockedUsers: []
    };
  }
  
  const user = users[userId];
  user.roomId = roomId;
  user.nickname = nickname;
  user.level = level;
  
  const existingUserIndex = room.onlineUsers.findIndex(u => u.id === userId);
  if (existingUserIndex === -1) {
    room.onlineUsers.push({
      id: userId,
      nickname: nickname,
      level: level
    });
  } else {
    room.onlineUsers[existingUserIndex] = {
      id: userId,
      nickname: nickname,
      level: level
    };
  }
  
  return user;
}

function removeUserFromRoom(userId, roomId) {
  if (rooms[roomId]) {
    rooms[roomId].onlineUsers = rooms[roomId].onlineUsers.filter(u => u.id !== userId);
  }
  if (users[userId]) {
    delete users[userId];
  }
}

function sendDanmaku(roomId, userId, content, color = null) {
  const room = getRoom(roomId);
  const user = users[userId];
  
  if (!user) {
    return { success: false, message: '用户未登录' };
  }
  
  if (containsSensitiveWord(content)) {
    return { success: false, message: '弹幕包含敏感词，已被过滤' };
  }
  
  const filteredContent = filterSensitiveWords(content);
  const danmaku = {
    id: Date.now().toString(36) + Math.random().toString(36).substr(2),
    roomId: roomId,
    userId: userId,
    nickname: user.nickname,
    level: user.level,
    content: filteredContent,
    color: color || getLevelColor(user.level),
    timestamp: Date.now()
  };
  
  room.danmakuList.push(danmaku);
  
  if (room.danmakuList.length > 100) {
    room.danmakuList = room.danmakuList.slice(-100);
  }
  
  io.to(roomId).emit('danmaku', danmaku);
  
  return { success: true, danmaku: danmaku };
}

function getOnlineCount(roomId) {
  const room = getRoom(roomId);
  return room.onlineUsers.length;
}

function getRecentDanmaku(roomId, limit = 50) {
  const room = getRoom(roomId);
  return room.danmakuList.slice(-limit);
}

function blockUser(currentUserId, targetUserId) {
  if (users[currentUserId]) {
    if (!users[currentUserId].blockedUsers.includes(targetUserId)) {
      users[currentUserId].blockedUsers.push(targetUserId);
    }
    return { success: true, message: '已屏蔽该用户' };
  }
  return { success: false, message: '用户不存在' };
}

function unblockUser(currentUserId, targetUserId) {
  if (users[currentUserId]) {
    users[currentUserId].blockedUsers = users[currentUserId].blockedUsers.filter(id => id !== targetUserId);
    return { success: true, message: '已取消屏蔽' };
  }
  return { success: false, message: '用户不存在' };
}

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

app.get('/api/rooms/:roomId/online', (req, res) => {
  const roomId = req.params.roomId;
  const count = getOnlineCount(roomId);
  res.json({ roomId: roomId, onlineCount: count });
});

app.get('/api/rooms/:roomId/danmaku', (req, res) => {
  const roomId = req.params.roomId;
  const limit = parseInt(req.query.limit) || 50;
  const danmakuList = getRecentDanmaku(roomId, limit);
  res.json({ roomId: roomId, danmakuList: danmakuList });
});

app.post('/api/rooms/:roomId/join', (req, res) => {
  const roomId = req.params.roomId;
  const { userId, nickname, level } = req.body;
  
  if (!userId || !nickname) {
    return res.status(400).json({ success: false, message: '缺少必要参数' });
  }
  
  const userLevel = parseInt(level) || 0;
  const user = addUserToRoom(userId, roomId, nickname, userLevel);
  
  res.json({
    success: true,
    user: {
      id: user.id,
      nickname: user.nickname,
      level: user.level,
      color: getLevelColor(user.level)
    },
    onlineCount: getOnlineCount(roomId)
  });
});

app.post('/api/rooms/:roomId/danmaku', (req, res) => {
  const roomId = req.params.roomId;
  const { userId, content, color } = req.body;
  
  if (!userId || !content) {
    return res.status(400).json({ success: false, message: '缺少必要参数' });
  }
  
  const result = sendDanmaku(roomId, userId, content, color);
  res.json(result);
});

app.post('/api/users/:userId/block', (req, res) => {
  const userId = req.params.userId;
  const { targetUserId } = req.body;
  
  if (!targetUserId) {
    return res.status(400).json({ success: false, message: '缺少目标用户ID' });
  }
  
  const result = blockUser(userId, targetUserId);
  res.json(result);
});

app.post('/api/users/:userId/unblock', (req, res) => {
  const userId = req.params.userId;
  const { targetUserId } = req.body;
  
  if (!targetUserId) {
    return res.status(400).json({ success: false, message: '缺少目标用户ID' });
  }
  
  const result = unblockUser(userId, targetUserId);
  res.json(result);
});

io.on('connection', (socket) => {
  console.log('用户连接:', socket.id);
  
  socket.on('join', ({ roomId, userId, nickname, level }) => {
    console.log(`用户 ${nickname} 加入房间 ${roomId}`);
    
    socket.join(roomId);
    
    const userLevel = parseInt(level) || 0;
    const user = addUserToRoom(userId, roomId, nickname, userLevel);
    
    socket.emit('joined', {
      user: {
        id: user.id,
        nickname: user.nickname,
        level: user.level,
        color: getLevelColor(user.level)
      },
      onlineCount: getOnlineCount(roomId)
    });
    
    io.to(roomId).emit('onlineCount', getOnlineCount(roomId));
    
    const recentDanmaku = getRecentDanmaku(roomId, 30);
    socket.emit('recentDanmaku', recentDanmaku);
    
    socket.emit('systemMessage', {
      type: 'join',
      message: `${nickname} 进入了直播间`
    });
  });
  
  socket.on('danmaku', ({ roomId, userId, content, color }) => {
    const result = sendDanmaku(roomId, userId, content, color);
    socket.emit('danmakuResult', result);
  });
  
  socket.on('block', ({ currentUserId, targetUserId }) => {
    const result = blockUser(currentUserId, targetUserId);
    socket.emit('blockResult', result);
  });
  
  socket.on('unblock', ({ currentUserId, targetUserId }) => {
    const result = unblockUser(currentUserId, targetUserId);
    socket.emit('unblockResult', result);
  });
  
  socket.on('getOnlineCount', ({ roomId }) => {
    socket.emit('onlineCount', getOnlineCount(roomId));
  });
  
  socket.on('leave', ({ roomId, userId }) => {
    console.log(`用户 ${userId} 离开房间 ${roomId}`);
    
    const user = users[userId];
    if (user) {
      socket.to(roomId).emit('systemMessage', {
        type: 'leave',
        message: `${user.nickname} 离开了直播间`
      });
    }
    
    removeUserFromRoom(userId, roomId);
    socket.leave(roomId);
    io.to(roomId).emit('onlineCount', getOnlineCount(roomId));
  });
  
  socket.on('disconnect', () => {
    console.log('用户断开连接:', socket.id);
  });
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log(`弹幕系统服务器运行在 http://localhost:${PORT}`);
  console.log(`API文档: GET /api/health`);
  console.log(`前端界面: http://localhost:${PORT}/`);
});

module.exports = { app, server, io };
