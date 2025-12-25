const { neon } = require('@neondatabase/serverless');

// Initialize Neon database connection
const sql = neon(process.env.DATABASE_URL || 'postgresql://username:password@hostname/database');

// Database connection test
const testConnection = async () => {
  try {
    const result = await sql`SELECT NOW()`;
    console.log('Neon database connected successfully:', result[0]);
    return true;
  } catch (error) {
    console.error('Neon database connection failed:', error);
    return false;
  }
};

// Initialize database tables
const initializeTables = async () => {
  try {
    // Create users table
    await sql`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(255) PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255),
        student_id VARCHAR(255),
        phone VARCHAR(255),
        role VARCHAR(50) NOT NULL,
        name VARCHAR(255) NOT NULL,
        aura INTEGER DEFAULT 0,
        bio TEXT,
        school VARCHAR(255),
        avatar TEXT,
        wallet_balance DECIMAL(10,2) DEFAULT 0.00,
        syncs INTEGER DEFAULT 0,
        verified BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Create posts table
    await sql`
      CREATE TABLE IF NOT EXISTS posts (
        id VARCHAR(255) PRIMARY KEY,
        author_id VARCHAR(255) REFERENCES users(id),
        author_name VARCHAR(255) NOT NULL,
        author_role VARCHAR(50),
        content TEXT,
        image TEXT,
        video TEXT,
        likes INTEGER DEFAULT 0,
        date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        status VARCHAR(20) DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Create peeps table
    await sql`
      CREATE TABLE IF NOT EXISTS peeps (
        id VARCHAR(255) PRIMARY KEY,
        author_id VARCHAR(255) REFERENCES users(id),
        author_name VARCHAR(255) NOT NULL,
        media TEXT NOT NULL,
        media_type VARCHAR(10) NOT NULL,
        timestamp BIGINT NOT NULL,
        viewed BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Create conversations table
    await sql`
      CREATE TABLE IF NOT EXISTS conversations (
        id VARCHAR(255) PRIMARY KEY,
        type VARCHAR(10) NOT NULL,
        name VARCHAR(255) NOT NULL,
        last_message TEXT,
        unread_count INTEGER DEFAULT 0,
        participants TEXT[], -- Array of participant IDs
        avatar TEXT,
        house_id VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Create messages table
    await sql`
      CREATE TABLE IF NOT EXISTS messages (
        id VARCHAR(255) PRIMARY KEY,
        conversation_id VARCHAR(255) REFERENCES conversations(id),
        sender_id VARCHAR(255) REFERENCES users(id),
        sender_name VARCHAR(255),
        text TEXT,
        timestamp VARCHAR(255),
        status VARCHAR(20) DEFAULT 'sent',
        attachment_id VARCHAR(255),
        voice_url TEXT,
        duration INTEGER,
        location_lat DECIMAL(10,8),
        location_lng DECIMAL(11,8),
        location_address TEXT,
        call_log_type VARCHAR(10),
        call_log_duration INTEGER,
        call_log_status VARCHAR(20),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Create channels table
    await sql`
      CREATE TABLE IF NOT EXISTS channels (
        id VARCHAR(255) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        type VARCHAR(10) DEFAULT 'public',
        member_count INTEGER DEFAULT 0,
        last_activity VARCHAR(255),
        unread_count INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Create channel_messages table
    await sql`
      CREATE TABLE IF NOT EXISTS channel_messages (
        id VARCHAR(255) PRIMARY KEY,
        channel_id VARCHAR(255) REFERENCES channels(id),
        sender_id VARCHAR(255) REFERENCES users(id),
        text TEXT,
        timestamp VARCHAR(255),
        status VARCHAR(20) DEFAULT 'sent',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    console.log('Database tables initialized successfully');
    return true;
  } catch (error) {
    console.error('Failed to initialize database tables:', error);
    return false;
  }
};

module.exports = {
  sql,
  testConnection,
  initializeTables
};
