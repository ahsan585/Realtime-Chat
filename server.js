const express = require('express');
const http = require('http');
const path = require('path');
const fs = require('fs');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] },
  maxHttpBufferSize: 1e7 // 10 MB for custom avatar photos and media
});

const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, 'db.json');

// ==========================================
// Database Helper (db.json persistence)
// ==========================================
function loadDB() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      const initialData = {
        // persistentUsers: keyed by permanent userId (UUID)
        persistentUsers: {},
        // users: keyed by username (legacy/online tracking)
        users: {},
        rooms: {
          general: [],
          techtalk: [],
          random: [],
          creative: []
        },
        directMessages: {}
      };
      fs.writeFileSync(DB_PATH, JSON.stringify(initialData, null, 2), 'utf-8');
      return initialData;
    }
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    // Migrate old db without persistentUsers field
    if (!parsed.persistentUsers) parsed.persistentUsers = {};
    return parsed;
  } catch (err) {
    console.error('Error loading db.json:', err);
    return { persistentUsers: {}, users: {}, rooms: { general: [] }, directMessages: {} };
  }
}

let db = loadDB();

let saveTimeout = null;
function saveDB() {
  if (saveTimeout) clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    try {
      fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
    } catch (err) {
      console.error('Error saving to db.json:', err);
    }
  }, 300);
}

// Serve static frontend files
app.use(express.static(path.join(__dirname, 'public')));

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

    const saved = db.persistentUsers[persistentId];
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
    db.persistentUsers[persistentId].lastSeen = Date.now();
    saveDB();

    socket.join(validRoom);
    if (!db.rooms[validRoom]) db.rooms[validRoom] = [];

    const genderTag = userProfile.gender === 'female' ? '👧' : '👦';
    const sysMsg = {
      id: 'sys_' + Date.now(),
      type: 'system',
      text: `${genderTag} ${saved.username} rejoined the chat`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      timestamp: Date.now()
    };
    db.rooms[validRoom].push(sysMsg);
    if (db.rooms[validRoom].length > 150) db.rooms[validRoom].shift();
    saveDB();

    socket.emit('user:restore_result', {
      found: true,
      profile: userProfile,
      room: validRoom,
      info: ROOM_METADATA[validRoom],
      history: db.rooms[validRoom] || []
    });

    io.emit('users:all', getAllActiveUsers());
    io.to(validRoom).emit('room:users', getRoomUsers(validRoom));
    socket.to(validRoom).emit('chat:message', sysMsg);
    io.emit('rooms:counts', getRoomCounts());
  });

  // ==========================================
  // Delete Account (clears persistentId from db)
  // ==========================================
  socket.on('user:delete_account', ({ persistentId }) => {
    if (!persistentId) return;

    const saved = db.persistentUsers[persistentId];
    const username = saved ? saved.username : null;

    // Remove from persistentUsers
    delete db.persistentUsers[persistentId];

    // Remove from username users index too
    if (username && db.users[username]) {
      delete db.users[username];
    }

    saveDB();
    console.log(`[Account Deleted] persistentId: ${persistentId}, username: ${username}`);

    socket.emit('user:account_deleted');
  });

  // ==========================================
  // New User Join (first time, creates persistentId entry)
  // ==========================================
  socket.on('user:join', ({ persistentId, username, avatar, gender = 'male', room = 'general' }) => {
    const cleanUsername = (username || 'User_' + socket.id.substr(0, 4)).trim().slice(0, 30);
    const validRoom = ROOM_METADATA[room] ? room : 'general';

    const userProfile = {
      id: socket.id,
      persistentId: persistentId || null,
      username: cleanUsername,
      avatar: avatar || '👦',
      gender: gender || 'male',
      status: 'online',
      room: validRoom
    };

    activeUsers.set(socket.id, userProfile);

    // Save / update persistent profile by persistentId
    if (persistentId) {
      db.persistentUsers[persistentId] = {
        persistentId,
        username: cleanUsername,
        avatar: userProfile.avatar,
        gender: userProfile.gender,
        createdAt: db.persistentUsers[persistentId]?.createdAt || Date.now(),
        lastSeen: Date.now()
      };
    }

    // Also update username index
    db.users[cleanUsername] = {
      username: cleanUsername,
      avatar: userProfile.avatar,
      gender: userProfile.gender,
      lastSeen: Date.now()
    };
    saveDB();

    socket.join(validRoom);
    if (!db.rooms[validRoom]) db.rooms[validRoom] = [];

    const genderTag = userProfile.gender === 'female' ? '👧' : '👦';
    const sysMsg = {
      id: 'sys_' + Date.now(),
      type: 'system',
      text: `${genderTag} ${cleanUsername} joined the chat`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      timestamp: Date.now()
    };

    db.rooms[validRoom].push(sysMsg);
    if (db.rooms[validRoom].length > 150) db.rooms[validRoom].shift();
    saveDB();

    socket.emit('room:joined', {
      room: validRoom,
      info: ROOM_METADATA[validRoom],
      history: db.rooms[validRoom] || [],
      currentUser: userProfile
    });

    io.emit('users:all', getAllActiveUsers());
    io.to(validRoom).emit('room:users', getRoomUsers(validRoom));
    socket.to(validRoom).emit('chat:message', sysMsg);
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

    if (!db.rooms[newRoom]) db.rooms[newRoom] = [];

    socket.emit('room:joined', {
      room: newRoom,
      info: ROOM_METADATA[newRoom],
      history: db.rooms[newRoom],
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

    if (!db.rooms[user.room]) db.rooms[user.room] = [];
    db.rooms[user.room].push(message);
    if (db.rooms[user.room].length > 150) db.rooms[user.room].shift();
    saveDB();

    io.to(user.room).emit('chat:message', message);
  });

  // Send Direct Message (1-on-1 private chat between boys & girls)
  socket.on('dm:send', ({ toUsername, text, type, mediaData }) => {
    const sender = activeUsers.get(socket.id);
    if (!sender || !toUsername) return;

    const dmKey = getDMKey(sender.username, toUsername);
    if (!db.directMessages[dmKey]) db.directMessages[dmKey] = [];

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
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      timestamp: Date.now()
    };

    db.directMessages[dmKey].push(dmMessage);
    saveDB();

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
    const history = db.directMessages[dmKey] || [];
    socket.emit('dm:history_loaded', {
      withUser: targetUsername,
      history
    });
  });

  // Message Reactions
  socket.on('chat:react', ({ messageId, emoji }) => {
    const user = activeUsers.get(socket.id);
    if (!user) return;

    const room = user.room;
    const history = db.rooms[room];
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
      saveDB();

      io.to(room).emit('chat:reaction_updated', {
        messageId,
        reactions: msg.reactions
      });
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

      const leaveMsg = {
        id: 'sys_' + Date.now(),
        type: 'system',
        text: `${user.username} left the chat`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        timestamp: Date.now()
      };

      if (db.rooms[user.room]) {
        db.rooms[user.room].push(leaveMsg);
        if (db.rooms[user.room].length > 150) db.rooms[user.room].shift();
        saveDB();
      }

      io.to(user.room).emit('chat:message', leaveMsg);
      io.to(user.room).emit('room:users', getRoomUsers(user.room));
      io.emit('users:all', getAllActiveUsers());
      io.emit('rooms:counts', getRoomCounts());
    }
  });
});

server.listen(PORT, () => {
  console.log(`\n==========================================`);
  console.log(`🚀 PulseChat Server running on http://localhost:${PORT}`);
  console.log(`💾 Database: db.json persistence active`);
  console.log(`📹 Free Video Call & WebRTC signaling ready`);
  console.log(`==========================================\n`);
});
