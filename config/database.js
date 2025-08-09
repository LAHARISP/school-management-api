


const mysql = require('mysql2/promise');

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'school_management',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  // mysql2 supports connectTimeout (ms). Remove unsupported options.
  connectTimeout: 60000
};

// Create connection pool
const pool = mysql.createPool(dbConfig);

// Ensure tables exist
const ensureSchema = async (connection) => {
  // Create schools table if it does not exist
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS schools (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      address VARCHAR(500) NOT NULL,
      latitude DECIMAL(10,7) NOT NULL,
      longitude DECIMAL(10,7) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
};

// Test database connection and initialize schema
const initializeDatabase = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Database connected successfully!');
    try {
      await ensureSchema(connection);
      console.log('🛠️  Database schema verified.');
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    if (process.env.FAIL_ON_DB_ERROR === 'true') {
      process.exit(1);
    } else {
      console.warn('⚠️  Continuing without a verified DB connection. Ensure your database is reachable and configured.');
    }
  }
};

// Initialize database connection test and schema check
initializeDatabase();

module.exports = pool;