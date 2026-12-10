require('dotenv').config();
const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');
const chatDb = require('./db');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] },
  maxHttpBufferSize: 1e7 // 10 MB for custom avatar photos and media
});

const PORT = process.env.PORT || 3000;
const dbReady = chatDb.init();

// Serve static frontend files
app.use(express.static(path.join(__dirname, 'public')));

// Health check endpoint to verify Neon PostgreSQL connection
app.get('/api/health', async (req, res) => {
  await dbReady;
  res.json({
    ok: true,
    database: chatDb.usePostgres ? 'neon-postgres' : 'local-json',
    hasDatabaseUrl: Boolean((process.env.DATABASE_URL || '').trim())
  });
});

// Active Connected Sockets: socketId -> { id, username, avatar, gender, status, room }
const activeUsers = new Map();

const ROOM_METADATA = {
  general: { name: 'General Hub', icon: '💬', description: 'Global public chat for all boys & girls' },
  techtalk: { name: 'Tech & Dev', icon: '⚡', description: 'Code, tech talk & learning' },
  random: { name: 'Random Lounge', icon: '🎉', description: 'Friendly chit-chat, fun & chill' },
  creative: { name: 'Creative Hub', icon: '🎨', description: 'Arts, design, music & hobbies' }
};

// Helper: Get users list (can filter or send all)
function getAllActiveUsers() {
  return Array.from(activeUsers.values());
}

function getRoomUsers(room) {
  return Array.from(activeUsers.values()).filter(u => u.room === room);
}

function getRoomCounts() {
  const counts = { general: 0, techtalk: 0, random: 0, creative: 0 };
  for (const user of activeUsers.values()) {
    if (counts[user.room] !== undefined) counts[user.room]++;
  }
  return counts;
}

function getDMKey(nameA, nameB) {
  return [nameA, nameB].sort().join('___');
}

function allocateUniqueUserId() {
  return chatDb.allocateUniqueUserId();
}

io.on('connection', (socket) => {
  console.log(`[Connected] Socket ID: ${socket.id}`);

  // Send initial room list
  socket.emit('rooms:info', {
    rooms: ROOM_METADATA,
    counts: getRoomCounts()
  });

  // ==========================================
  // Restore Returning User by Persistent ID
  // Called on page refresh — skips profile modal if user exists
  // ==========================================
  socket.on('user:restore', ({ persistentId, room = 'general' }) => {
    if (!persistentId) {
      socket.emit('user:restore_result', { found: false });
      return;
    }

    const saved = chatDb.state.persistentUsers[persistentId];
    if (!saved) {
      socket.emit('user:restore_result', { found: false });
      return;
    }

    const validRoom = ROOM_METADATA[room] ? room : 'general';
    const userProfile = {
      id: socket.id,
      persistentId,
      username: saved.username,
      avatar: saved.avatar,
      gender: saved.gender,
      status: 'online',
      room: validRoom
    };

    activeUsers.set(socket.id, userProfile);

    // Update lastSeen in db
    chatDb.touchUserLastSeen(persistentId);

    socket.join(validRoom);
    if (!chatDb.state.rooms[validRoom]) chatDb.state.rooms[validRoom] = [];

    socket.emit('user:restore_result', {
      found: true,
      profile: userProfile,
      room: validRoom,
      info: ROOM_METADATA[validRoom],
      history: (chatDb.state.rooms[validRoom] || []).filter(m => m.type !== 'system')
    });

    io.emit('users:all', getAllActiveUsers());
    io.to(validRoom).emit('room:users', getRoomUsers(validRoom));
    io.emit('rooms:counts', getRoomCounts());
  });

  // Silent rejoin on brief socket reconnect
  socket.on('user:rejoin_silent', ({ persistentId, username, avatar, gender = 'male', room = 'general' }) => {
    const existing = persistentId ? chatDb.state.persistentUsers[persistentId] : null;
    const assignedId = existing ? existing.username : (username || allocateUniqueUserId());
    const validRoom = ROOM_METADATA[room] ? room : 'general';

    const userProfile = {
      id: socket.id,
      persistentId: persistentId || null,
      username: assignedId,
      avatar: avatar || 'icon:user',
      gender: gender || 'male',
      status: 'online',
      room: validRoom
    };

    activeUsers.set(socket.id, userProfile);
    socket.join(validRoom);

    io.emit('users:all', getAllActiveUsers());
    io.to(validRoom).emit('room:users', getRoomUsers(validRoom));
    io.emit('rooms:counts', getRoomCounts());
  });

  // ==========================================
  // Delete Account (clears persistentId from db)
  // ==========================================
  socket.on('user:delete_account', ({ persistentId }) => {
    if (!persistentId) return;

    const username = chatDb.deletePersistentUser(persistentId);
    console.log(`[Account Deleted] persistentId: ${persistentId}, username: ${username}`);

    socket.emit('user:account_deleted');
  });

  // ==========================================
  // New User Join (first time, assigns a permanent unique ID never given to anyone else)
  // ==========================================
  socket.on('user:join', ({ persistentId, avatar, gender = 'male', room = 'general' }) => {
    const existing = persistentId ? chatDb.state.persistentUsers[persistentId] : null;
    const assignedId = existing ? existing.username : allocateUniqueUserId();
    const validRoom = ROOM_METADATA[room] ? room : 'general';

    const userProfile = {
      id: socket.id,
      persistentId: persistentId || null,
      username: assignedId,
      avatar: avatar || 'icon:user',
      gender: gender || 'male',
      status: 'online',
      room: validRoom
    };

    activeUsers.set(socket.id, userProfile);

    // Save / update persistent profile by persistentId
    if (persistentId) {
      chatDb.upsertPersistentUser({
        persistentId,
        username: assignedId,
        avatar: userProfile.avatar,
        gender: userProfile.gender,
        createdAt: existing?.createdAt || Date.now(),
        lastSeen: Date.now()
      });
    }

    socket.join(validRoom);
    if (!chatDb.state.rooms[validRoom]) chatDb.state.rooms[validRoom] = [];

    socket.emit('room:joined', {
      room: validRoom,
      info: ROOM_METADATA[validRoom],
      history: (chatDb.state.rooms[validRoom] || []).filter(m => m.type !== 'system'),
      currentUser: userProfile
    });

    io.emit('users:all', getAllActiveUsers());
    io.to(validRoom).emit('room:users', getRoomUsers(validRoom));
    io.emit('rooms:counts', getRoomCounts());
  });

  // Silent rejoin on brief socket reconnect
  socket.on('user:rejoin_silent', ({ persistentId, username, avatar, gender = 'male', room = 'general' }) => {
    const existing = persistentId ? db.persistentUsers[persistentId] : null;
    const assignedId = existing ? existing.username : (username || allocateUniqueUserId());
    const validRoom = ROOM_METADATA[room] ? room : 'general';

    const userProfile = {
      id: socket.id,
      persistentId: persistentId || null,
      username: assignedId,
      avatar: avatar || 'icon:user',
      gender: gender || 'male',
      status: 'online',
      room: validRoom
    };

    activeUsers.set(socket.id, userProfile);
    socket.join(validRoom);

    io.emit('users:all', getAllActiveUsers());
    io.to(validRoom).emit('room:users', getRoomUsers(validRoom));
    io.emit('rooms:counts', getRoomCounts());
  });

  // Switch Room
  socket.on('room:switch', (newRoom) => {
    const user = activeUsers.get(socket.id);
    if (!user || !ROOM_METADATA[newRoom] || user.room === newRoom) return;

    const oldRoom = user.room;
    socket.leave(oldRoom);
    user.room = newRoom;
    socket.join(newRoom);

    if (!chatDb.state.rooms[newRoom]) chatDb.state.rooms[newRoom] = [];

    socket.emit('room:joined', {
      room: newRoom,
      info: ROOM_METADATA[newRoom],
      history: (chatDb.state.rooms[newRoom] || []).filter(m => m.type !== 'system'),
      currentUser: user
    });

    io.to(oldRoom).emit('room:users', getRoomUsers(oldRoom));
    io.to(newRoom).emit('room:users', getRoomUsers(newRoom));
    io.emit('rooms:counts', getRoomCounts());
    io.emit('users:all', getAllActiveUsers());
  });

  // Status Change
  socket.on('user:status', (status) => {
    const user = activeUsers.get(socket.id);
    if (user && ['online', 'away', 'busy'].includes(status)) {
      user.status = status;
      io.to(user.room).emit('room:users', getRoomUsers(user.room));
      io.emit('users:all', getAllActiveUsers());
    }
  });

  // Send Room Message
  socket.on('chat:send', (msgData) => {
    const user = activeUsers.get(socket.id);
    if (!user) return;

    const message = {
      id: 'msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
      senderId: socket.id,
      senderName: user.username,
      avatar: user.avatar,
      gender: user.gender,
      text: (msgData.text || '').trim().slice(0, 3000),
      type: msgData.type || 'text', // 'text', 'image', 'audio'
      mediaData: msgData.mediaData || null,
      replyTo: msgData.replyTo || null,
      reactions: {},
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      timestamp: Date.now()
    };

    chatDb.saveMessage('room', user.room, message);

    io.to(user.room).emit('chat:message', message);
  });

  // Send Direct Message (1-on-1 private chat between boys & girls)
  socket.on('dm:send', ({ toUsername, text, type, mediaData, replyTo }) => {
    const sender = activeUsers.get(socket.id);
    if (!sender || !toUsername) return;

    const dmKey = getDMKey(sender.username, toUsername);

    const dmMessage = {
      id: 'dm_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
      senderId: socket.id,
      senderName: sender.username,
      avatar: sender.avatar,
      gender: sender.gender,
      toUsername,
      text: (text || '').trim().slice(0, 3000),
      type: type || 'text',
      mediaData: mediaData || null,
      replyTo: replyTo || null,
      reactions: {},
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      timestamp: Date.now()
    };

    chatDb.saveMessage('dm', dmKey, dmMessage);

    // Send to sender
    socket.emit('dm:message', dmMessage);

    // Find recipient socket
    let recipientSocketId = null;
    for (const [sId, u] of activeUsers.entries()) {
      if (u.username === toUsername) {
        recipientSocketId = sId;
        break;
      }
    }

    if (recipientSocketId) {
      io.to(recipientSocketId).emit('dm:message', dmMessage);
    }
  });

  // Load DM History
  socket.on('dm:history', (targetUsername) => {
    const sender = activeUsers.get(socket.id);
    if (!sender || !targetUsername) return;
    const dmKey = getDMKey(sender.username, targetUsername);
    const history = chatDb.state.directMessages[dmKey] || [];
    socket.emit('dm:history_loaded', {
      withUser: targetUsername,
      history
    });
  });

  // Message Reactions (supports both room and DM messages)
  socket.on('chat:react', ({ messageId, emoji, dmPartner }) => {
    const user = activeUsers.get(socket.id);
    if (!user || !messageId || !emoji) return;

    if (dmPartner) {
      const dmKey = getDMKey(user.username, dmPartner);
      const dmHistory = chatDb.state.directMessages[dmKey];
      if (!dmHistory) return;
      const msg = dmHistory.find(m => m.id === messageId);
      if (!msg) return;

      if (!msg.reactions) msg.reactions = {};
      if (!msg.reactions[emoji]) msg.reactions[emoji] = [];
      const idx = msg.reactions[emoji].indexOf(user.username);
      if (idx > -1) {
        msg.reactions[emoji].splice(idx, 1);
        if (msg.reactions[emoji].length === 0) delete msg.reactions[emoji];
      } else {
        msg.reactions[emoji].push(user.username);
      }
      chatDb.updateMessageReactions(messageId, msg.reactions);

      socket.emit('chat:reaction_updated', { messageId, reactions: msg.reactions });
      for (const [sId, u] of activeUsers.entries()) {
        if (u.username === dmPartner) {
          io.to(sId).emit('chat:reaction_updated', { messageId, reactions: msg.reactions });
          break;
        }
      }
      return;
    }

    const room = user.room;
    const history = chatDb.state.rooms[room];
    if (!history) return;

    const msg = history.find(m => m.id === messageId);
    if (msg) {
      if (!msg.reactions) msg.reactions = {};
      if (!msg.reactions[emoji]) msg.reactions[emoji] = [];

      const idx = msg.reactions[emoji].indexOf(user.username);
      if (idx > -1) {
        msg.reactions[emoji].splice(idx, 1);
        if (msg.reactions[emoji].length === 0) delete msg.reactions[emoji];
      } else {
        msg.reactions[emoji].push(user.username);
      }
      chatDb.updateMessageReactions(messageId, msg.reactions);

      io.to(room).emit('chat:reaction_updated', {
        messageId,
        reactions: msg.reactions
      });
    }
  });

  // Delete Message (supports both room and DM messages, only sender can delete)
  socket.on('chat:delete', ({ messageId, dmPartner }) => {
    const user = activeUsers.get(socket.id);
    if (!user || !messageId) return;

    if (dmPartner) {
      const dmKey = getDMKey(user.username, dmPartner);
      const dmHistory = chatDb.state.directMessages[dmKey];
      if (!dmHistory) return;

      const idx = dmHistory.findIndex(m => m.id === messageId && (m.senderName === user.username || m.senderId === socket.id));
      if (idx === -1) return;

      dmHistory.splice(idx, 1);
      chatDb.deleteMessage(messageId);

      socket.emit('chat:deleted', { messageId });
      for (const [sId, u] of activeUsers.entries()) {
        if (u.username === dmPartner) {
          io.to(sId).emit('chat:deleted', { messageId });
          break;
        }
      }
      return;
    }

    const room = user.room;
    const history = chatDb.state.rooms[room];
    if (!history) return;

    const idx = history.findIndex(m => m.id === messageId && (m.senderName === user.username || m.senderId === socket.id));
    if (idx !== -1) {
      history.splice(idx, 1);
      chatDb.deleteMessage(messageId);
      io.to(room).emit('chat:deleted', { messageId });
    }
  });

  // Typing
  socket.on('chat:typing', (isTyping) => {
    const user = activeUsers.get(socket.id);
    if (!user) return;
    socket.to(user.room).emit('chat:user_typing', {
      username: user.username,
      isTyping: !!isTyping
    });
  });

  // ==========================================
  // WebRTC Video / Audio Calling (100% Free)
  // ==========================================
  // Initiate call to a specific user
  socket.on('call:start', ({ targetSocketId, callType = 'video' }) => {
    const caller = activeUsers.get(socket.id);
    if (!caller) return;

    const recipient = activeUsers.get(targetSocketId);
    if (!recipient) {
      socket.emit('call:unavailable', { message: 'User is currently offline' });
      return;
    }

    io.to(targetSocketId).emit('call:incoming', {
      fromSocketId: socket.id,
      callerName: caller.username,
      callerAvatar: caller.avatar,
      callerGender: caller.gender,
      callType
    });
  });

  // Recipient answers call
  socket.on('call:accept', ({ toSocketId }) => {
    const answerer = activeUsers.get(socket.id);
    io.to(toSocketId).emit('call:accepted', {
      answererSocketId: socket.id,
      answererName: answerer?.username,
      answererAvatar: answerer?.avatar
    });
  });

  // Recipient rejects call
  socket.on('call:reject', ({ toSocketId }) => {
    io.to(toSocketId).emit('call:rejected', {
      reason: 'Call declined'
    });
  });

  // End active call
  socket.on('call:end', ({ toSocketId }) => {
    if (toSocketId) {
      io.to(toSocketId).emit('call:ended');
    }
  });

  // WebRTC Signaling exchange (SDP offer/answer and ICE candidates)
  socket.on('webrtc:signal', ({ toSocketId, signal }) => {
    io.to(toSocketId).emit('webrtc:signal', {
      fromSocketId: socket.id,
      signal
    });
  });

  // Disconnect
  socket.on('disconnect', () => {
    const user = activeUsers.get(socket.id);
    if (user) {
      activeUsers.delete(socket.id);

      io.to(user.room).emit('room:users', getRoomUsers(user.room));
      io.emit('users:all', getAllActiveUsers());
      io.emit('rooms:counts', getRoomCounts());
    }
  });
});

if (require.main === module) {
  dbReady.then(() => {
    server.listen(PORT, () => {
      console.log(`\n==========================================`);
      console.log(`🚀 PulseChat Server running on http://localhost:${PORT}`);
      console.log(`💾 Database: ${chatDb.usePostgres ? 'Neon PostgreSQL' : 'Local db.json fallback'}`);
      console.log(`📹 Free Video Call & WebRTC signaling ready`);
      console.log(`==========================================\n`);
    });
  });
}

module.exports = app;
