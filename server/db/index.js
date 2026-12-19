require('dotenv').config()
const { Pool } = require('pg')

const pool = new Pool(process.env.DATABASE_URL
  ? {
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : undefined
    }
  : {
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT || 5432),
      database: process.env.DB_NAME || 'evv_demo',
      user: process.env.DB_USER || process.env.USER || process.env.USERNAME,
      password: process.env.DB_PASSWORD || undefined,
      ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : undefined
    })

pool.query('SELECT 1')
  .then(() => {
    console.log('Database connected ✅')
  })
  .catch((err) => {
    console.error('Database connection error:', err.message)
  })

module.exports = pool
