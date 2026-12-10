const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

const DB_PATH = path.join(__dirname, 'db.json');

const ROOM_KEYS = ['general', 'techtalk', 'random', 'creative'];

function createEmptyState() {
  return {
    persistentUsers: {},
    users: {},
    nextUserSeq: 1001,
    usedIds: [],
    rooms: {
      general: [],
      techtalk: [],
      random: [],
      creative: []
    },
    directMessages: {}
  };
}

class ChatDatabase {
  constructor() {
    this.state = createEmptyState();
    this.pool = null;
    this.usePostgres = false;
    this.saveTimeout = null;
  }

  async init() {
    const connStr = (process.env.DATABASE_URL || '').trim();
    if (connStr) {
      try {
        this.pool = new Pool({
          connectionString: connStr,
          ssl: { rejectUnauthorized: false }
        });
        await this.pool.query('SELECT 1');
        await this.ensureSchema();
        await this.hydrateFromPostgres();
        this.usePostgres = true;
        console.log('🐘 Connected to Neon PostgreSQL database');
        return;
      } catch (err) {
        console.error('❌ Failed to connect to Neon PostgreSQL, falling back to db.json:', err.message);
        if (this.pool) {
          await this.pool.end().catch(() => {});
          this.pool = null;
        }
      }
    } else {
      console.log('⚠️  DATABASE_URL not set in .env — using local db.json fallback');
    }

    this.loadLocalJson();
  }

  async ensureSchema() {
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS app_meta (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS persistent_users (
        persistent_id TEXT PRIMARY KEY,
        username TEXT NOT NULL,
        avatar TEXT,
        gender TEXT,
        created_at BIGINT,
        last_seen BIGINT
      );
      CREATE TABLE IF NOT EXISTS used_ids (
        id_label TEXT PRIMARY KEY,
        created_at BIGINT
      );
      CREATE TABLE IF NOT EXISTS messages (
        id TEXT PRIMARY KEY,
        scope TEXT NOT NULL,
        target_key TEXT NOT NULL,
        sender_id TEXT,
        sender_name TEXT,
        avatar TEXT,
        gender TEXT,
        to_username TEXT,
        text TEXT,
        type TEXT,
        media_data TEXT,
        reply_to JSONB,
        reactions JSONB,
        time TEXT,
        timestamp BIGINT
      );
      CREATE INDEX IF NOT EXISTS idx_messages_scope_target ON messages (scope, target_key, timestamp);
    `);

    await this.pool.query(
      `INSERT INTO app_meta (key, value) VALUES ('nextUserSeq', '1001') ON CONFLICT (key) DO NOTHING;`
    );
  }

  async hydrateFromPostgres() {
    const fresh = createEmptyState();

    const metaRes = await this.pool.query(`SELECT value FROM app_meta WHERE key = 'nextUserSeq'`);
    if (metaRes.rows[0]) {
      fresh.nextUserSeq = Math.max(1001, parseInt(metaRes.rows[0].value, 10) || 1001);
    }

    const usedRes = await this.pool.query(`SELECT id_label FROM used_ids`);
    fresh.usedIds = usedRes.rows.map(r => r.id_label);

    const usersRes = await this.pool.query(`SELECT * FROM persistent_users`);
    for (const row of usersRes.rows) {
      fresh.persistentUsers[row.persistent_id] = {
        persistentId: row.persistent_id,
        username: row.username,
        avatar: row.avatar || 'icon:user',
        gender: row.gender || 'male',
        createdAt: Number(row.created_at) || Date.now(),
        lastSeen: Number(row.last_seen) || Date.now()
      };
      fresh.users[row.username] = {
        username: row.username,
        avatar: row.avatar || 'icon:user',
        gender: row.gender || 'male',
        lastSeen: Number(row.last_seen) || Date.now()
      };
    }

    const msgRes = await this.pool.query(`SELECT * FROM messages ORDER BY timestamp ASC`);
    for (const row of msgRes.rows) {
      const msg = {
        id: row.id,
        senderId: row.sender_id,
        senderName: row.sender_name,
        avatar: row.avatar,
        gender: row.gender,
        toUsername: row.to_username || undefined,
        text: row.text || '',
        type: row.type || 'text',
        mediaData: row.media_data || null,
        replyTo: row.reply_to || null,
        reactions: row.reactions || {},
        time: row.time,
        timestamp: Number(row.timestamp) || Date.now()
      };
      if (row.scope === 'room') {
        if (!fresh.rooms[row.target_key]) fresh.rooms[row.target_key] = [];
        fresh.rooms[row.target_key].push(msg);
      } else if (row.scope === 'dm') {
        if (!fresh.directMessages[row.target_key]) fresh.directMessages[row.target_key] = [];
        fresh.directMessages[row.target_key].push(msg);
      }
    }

    for (const r of ROOM_KEYS) {
      if (fresh.rooms[r].length > 150) {
        fresh.rooms[r] = fresh.rooms[r].slice(-150);
      }
    }

    this.state = fresh;
  }

  loadLocalJson() {
    try {
      if (!fs.existsSync(DB_PATH)) {
        this.state = createEmptyState();
        fs.writeFileSync(DB_PATH, JSON.stringify(this.state, null, 2), 'utf-8');
        return;
      }
      const parsed = JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
      const base = createEmptyState();
      this.state = {
        ...base,
        ...parsed,
        persistentUsers: parsed.persistentUsers || {},
        users: parsed.users || {},
        nextUserSeq: Math.max(1001, parsed.nextUserSeq || 1001),
        usedIds: Array.isArray(parsed.usedIds) ? parsed.usedIds : [],
        rooms: { ...base.rooms, ...(parsed.rooms || {}) },
        directMessages: parsed.directMessages || {}
      };
    } catch (err) {
      console.error('Error loading db.json:', err);
      this.state = createEmptyState();
    }
  }

  saveLocalJson() {
    if (this.saveTimeout) clearTimeout(this.saveTimeout);
    this.saveTimeout = setTimeout(() => {
      try {
        fs.writeFileSync(DB_PATH, JSON.stringify(this.state, null, 2), 'utf-8');
      } catch (err) {
        console.error('Error saving to db.json:', err);
      }
    }, 300);
  }

  runPg(query, params = []) {
    if (!this.usePostgres || !this.pool) return Promise.resolve();
    return this.pool.query(query, params).catch(err => {
      console.error('Neon PostgreSQL write error:', err.message);
    });
  }

  async allocateUniqueUserId() {
    if (!this.state.nextUserSeq || this.state.nextUserSeq < 1001) {
      this.state.nextUserSeq = 1001;
    }
    let candidate;
    do {
      candidate = `ID-${this.state.nextUserSeq++}`;
    } while (this.state.usedIds.includes(candidate));
    this.state.usedIds.push(candidate);

    if (this.usePostgres) {
      await this.runPg(
        `INSERT INTO app_meta (key, value) VALUES ('nextUserSeq', $1)
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
        [String(this.state.nextUserSeq)]
      );
      await this.runPg(
        `INSERT INTO used_ids (id_label, created_at) VALUES ($1, $2) ON CONFLICT (id_label) DO NOTHING`,
        [candidate, Date.now()]
      );
    } else {
      this.saveLocalJson();
    }

    return candidate;
  }

  async upsertPersistentUser(profile) {
    if (!profile.persistentId) return;
    this.state.persistentUsers[profile.persistentId] = profile;
    this.state.users[profile.username] = {
      username: profile.username,
      avatar: profile.avatar,
      gender: profile.gender,
      lastSeen: profile.lastSeen
    };

    if (this.usePostgres) {
      await this.runPg(
        `INSERT INTO persistent_users (persistent_id, username, avatar, gender, created_at, last_seen)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (persistent_id) DO UPDATE SET
           username = EXCLUDED.username,
           avatar = EXCLUDED.avatar,
           gender = EXCLUDED.gender,
           last_seen = EXCLUDED.last_seen`,
        [
          profile.persistentId,
          profile.username,
          profile.avatar,
          profile.gender,
          profile.createdAt,
          profile.lastSeen
        ]
      );
    } else {
      this.saveLocalJson();
    }
  }

  async touchUserLastSeen(persistentId) {
    const saved = this.state.persistentUsers[persistentId];
    if (!saved) return;
    saved.lastSeen = Date.now();
    if (this.usePostgres) {
      await this.runPg(`UPDATE persistent_users SET last_seen = $1 WHERE persistent_id = $2`, [
        saved.lastSeen,
        persistentId
      ]);
    } else {
      this.saveLocalJson();
    }
  }

  async deletePersistentUser(persistentId) {
    const saved = this.state.persistentUsers[persistentId];
    const username = saved ? saved.username : null;
    delete this.state.persistentUsers[persistentId];
    if (username && this.state.users[username]) {
      delete this.state.users[username];
    }

    if (this.usePostgres) {
      await this.runPg(`DELETE FROM persistent_users WHERE persistent_id = $1`, [persistentId]);
    } else {
      this.saveLocalJson();
    }
    return username;
  }

  async saveMessage(scope, targetKey, msg) {
    if (scope === 'room') {
      if (!this.state.rooms[targetKey]) this.state.rooms[targetKey] = [];
      this.state.rooms[targetKey].push(msg);
      if (this.state.rooms[targetKey].length > 150) {
        this.state.rooms[targetKey].shift();
      }
    } else {
      if (!this.state.directMessages[targetKey]) this.state.directMessages[targetKey] = [];
      this.state.directMessages[targetKey].push(msg);
    }

    if (this.usePostgres) {
      await this.runPg(
        `INSERT INTO messages (id, scope, target_key, sender_id, sender_name, avatar, gender, to_username, text, type, media_data, reply_to, reactions, time, timestamp)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
         ON CONFLICT (id) DO NOTHING`,
        [
          msg.id,
          scope,
          targetKey,
          msg.senderId,
          msg.senderName,
          msg.avatar,
          msg.gender,
          msg.toUsername || null,
          msg.text || '',
          msg.type || 'text',
          msg.mediaData || null,
          msg.replyTo ? JSON.stringify(msg.replyTo) : null,
          JSON.stringify(msg.reactions || {}),
          msg.time,
          msg.timestamp
        ]
      );
    } else {
      this.saveLocalJson();
    }
  }

  async updateMessageReactions(messageId, reactions) {
    if (this.usePostgres) {
      await this.runPg(`UPDATE messages SET reactions = $1 WHERE id = $2`, [
        JSON.stringify(reactions || {}),
        messageId
      ]);
    } else {
      this.saveLocalJson();
    }
  }

  async deleteMessage(messageId) {
    if (this.usePostgres) {
      await this.runPg(`DELETE FROM messages WHERE id = $1`, [messageId]);
    } else {
      this.saveLocalJson();
    }
  }

  async refreshFromPostgres() {
    if (this.usePostgres && this.pool) {
      await this.hydrateFromPostgres();
    }
  }
}

module.exports = new ChatDatabase();
