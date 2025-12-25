const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const sgMail = require('@sendgrid/mail');
const twilio = require('twilio');
const Redis = require('ioredis');
const { sql, testConnection, initializeTables } = require('./database.cjs');

const app = express();
const port = process.env.PORT || 4000;
const USE_REDIS = !!process.env.REDIS_URL;

app.use(cors());
app.use(bodyParser.json());

let redisClient;
if (USE_REDIS) {
  redisClient = new Redis(process.env.REDIS_URL);
  console.log('Redis enabled for OTP storage');
}

const inMemoryOtp = new Map();
const SEND_COOLDOWN = 30 * 1000; // 30s
const CODE_TTL = 10 * 60; // seconds

// Optional provider initialisation
if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
  console.log('SendGrid enabled');
}
if (process.env.TWILIO_SID && process.env.TWILIO_TOKEN) {
  console.log('Twilio enabled');
}

const keyFor = (userId) => `otp:${userId}`;

const storeOTP = async (userId, code) => {
  const record = { code, createdAt: Date.now() };
  if (redisClient) {
    await redisClient.setex(keyFor(userId), CODE_TTL, JSON.stringify(record));
  } else {
    inMemoryOtp.set(userId, record);
    setTimeout(() => inMemoryOtp.delete(userId), CODE_TTL * 1000);
  }
};

const readOTP = async (userId) => {
  if (redisClient) {
    const raw = await redisClient.get(keyFor(userId));
    return raw ? JSON.parse(raw) : null;
  }
  return inMemoryOtp.get(userId) || null;
};

const clearOTP = async (userId) => {
  if (redisClient) await redisClient.del(keyFor(userId));
  inMemoryOtp.delete(userId);
};

const sendViaSendGrid = async (to, code) => {
  if (!process.env.SENDGRID_FROM) throw new Error('SENDGRID_FROM not set');
  const msg = {
    to,
    from: process.env.SENDGRID_FROM,
    subject: 'Your VERNAH verification code',
    text: `Your verification code is ${code}. It expires in 10 minutes.`
  };
  await sgMail.send(msg);
};

const sendViaTwilio = async (to, code) => {
  if (!process.env.TWILIO_FROM) throw new Error('TWILIO_FROM not set');
  const client = twilio(process.env.TWILIO_SID, process.env.TWILIO_TOKEN);
  await client.messages.create({ from: process.env.TWILIO_FROM, to, body: `VERNAH verification code: ${code}` });
};

// POST /api/send-otp
app.post('/api/send-otp', async (req, res) => {
  const { userId, email, phone } = req.body || {};
  if (!userId || (!email && !phone)) {
    return res.status(400).json({ error: 'userId and email or phone required' });
  }

  // Enforce cooldown: store lastSend timestamp
  try {
    const lastKey = `otp_last:${userId}`;
    let last = null;
    if (redisClient) last = await redisClient.get(lastKey);
    else last = inMemoryOtp.get(`${lastKey}`);

    if (last && Date.now() - Number(last) < SEND_COOLDOWN) {
      return res.status(429).json({ error: 'Too many requests, try again later' });
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    await storeOTP(userId, code);

    // remember send time
    if (redisClient) await redisClient.set(lastKey, String(Date.now()), 'EX', Math.ceil(SEND_COOLDOWN / 1000) );
    else inMemoryOtp.set(`${lastKey}`, String(Date.now()));

    // Attempt to send via providers if configured
    let sentVia = [];
    try {
      if (email && process.env.SENDGRID_API_KEY) {
        await sendViaSendGrid(email, code);
        sentVia.push('email');
      }
      if (phone && process.env.TWILIO_SID && process.env.TWILIO_TOKEN) {
        await sendViaTwilio(phone, code);
        sentVia.push('sms');
      }
    } catch (e) {
      console.error('Provider send error:', e.message || e);
    }

    // If no provider configured or send failed, fallback to returning simulated flag
    if (sentVia.length === 0) {
      // For development only: return the code in response
      return res.json({ ok: true, simulated: true, code });
    }

    return res.json({ ok: true, sentVia });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'server_error' });
  }
});

// POST /api/verify-otp
app.post('/api/verify-otp', async (req, res) => {
  const { userId, code } = req.body || {};
  if (!userId || !code) return res.status(400).json({ error: 'userId and code required' });
  try {
    const rec = await readOTP(userId);
    if (!rec) return res.status(400).json({ error: 'no_code' });
    if (rec.code !== String(code)) return res.status(400).json({ error: 'invalid_code' });
    await clearOTP(userId);
    // In real app, mark user verified in DB here
    return res.json({ ok: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'server_error' });
  }
});

// Database API endpoints

// GET /api/users - Get all users
app.get('/api/users', async (req, res) => {
  try {
    const users = await sql`SELECT * FROM users ORDER BY created_at DESC`;
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// POST /api/users - Create a new user
app.post('/api/users', async (req, res) => {
  try {
    const { id, email, role, name, ...userData } = req.body;
    const result = await sql`
      INSERT INTO users (id, email, role, name, ${Object.keys(userData).join(', ')})
      VALUES (${id}, ${email}, ${role}, ${name}, ${Object.values(userData)})
      RETURNING *
    `;
    res.json(result[0]);
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

// GET /api/posts - Get all posts
app.get('/api/posts', async (req, res) => {
  try {
    const posts = await sql`SELECT * FROM posts ORDER BY date DESC`;
    res.json(posts);
  } catch (error) {
    console.error('Error fetching posts:', error);
    res.status(500).json({ error: 'Failed to fetch posts' });
  }
});

// POST /api/posts - Create a new post
app.post('/api/posts', async (req, res) => {
  try {
    const { id, author_id, author_name, content, image, video, ...postData } = req.body;
    const result = await sql`
      INSERT INTO posts (id, author_id, author_name, content, image, video, ${Object.keys(postData).join(', ')})
      VALUES (${id}, ${author_id}, ${author_name}, ${content}, ${image}, ${video}, ${Object.values(postData)})
      RETURNING *
    `;
    res.json(result[0]);
  } catch (error) {
    console.error('Error creating post:', error);
    res.status(500).json({ error: 'Failed to create post' });
  }
});

// GET /api/conversations - Get all conversations
app.get('/api/conversations', async (req, res) => {
  try {
    const conversations = await sql`SELECT * FROM conversations ORDER BY updated_at DESC`;
    res.json(conversations);
  } catch (error) {
    console.error('Error fetching conversations:', error);
    res.status(500).json({ error: 'Failed to fetch conversations' });
  }
});

// GET /api/messages/:conversationId - Get messages for a conversation
app.get('/api/messages/:conversationId', async (req, res) => {
  try {
    const { conversationId } = req.params;
    const messages = await sql`SELECT * FROM messages WHERE conversation_id = ${conversationId} ORDER BY created_at ASC`;
    res.json(messages);
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// GET /api/channels - Get all channels
app.get('/api/channels', async (req, res) => {
  try {
    const channels = await sql`SELECT * FROM channels ORDER BY updated_at DESC`;
    res.json(channels);
  } catch (error) {
    console.error('Error fetching channels:', error);
    res.status(500).json({ error: 'Failed to fetch channels' });
  }
});

// GET /api/channel-messages/:channelId - Get messages for a channel
app.get('/api/channel-messages/:channelId', async (req, res) => {
  try {
    const { channelId } = req.params;
    const messages = await sql`SELECT * FROM channel_messages WHERE channel_id = ${channelId} ORDER BY created_at ASC`;
    res.json(messages);
  } catch (error) {
    console.error('Error fetching channel messages:', error);
    res.status(500).json({ error: 'Failed to fetch channel messages' });
  }
});

// Serve static frontend if built (Railway/production-ready)
const path = require('path');
const distPath = path.join(__dirname, '..', 'dist');

if (require('fs').existsSync(distPath)) {
  app.use(express.static(distPath));
  // Serve index.html for client-side routes
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'not_found' });
    res.sendFile(path.join(distPath, 'index.html'));
  });
} else {
  app.get('/', (req, res) => {
    res.send('VERNAH API running. Frontend not built — run `npm run build` to generate /dist.');
  });
}

// Initialize database and start server
const startServer = async () => {
  try {
    // Test database connection
    const dbConnected = await testConnection();
    if (dbConnected) {
      // Initialize database tables
      await initializeTables();
    }
    
    // Start the server
    app.listen(port, () => console.log(`VERNAH API server listening on http://0.0.0.0:${port}`));
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
