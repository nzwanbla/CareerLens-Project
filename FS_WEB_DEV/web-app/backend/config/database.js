require('dotenv').config();
const { Sequelize } = require('sequelize');

const useSsl = process.env.DB_SSL === 'true';
const dialectOptions = useSsl
  ? {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    }
  : undefined;

const commonOptions = {
  dialect: process.env.DB_DIALECT || 'postgres',
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  dialectOptions,
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  }
};

// Database configuration from environment variables (supports DATABASE_URL or individual DB_* vars)
const sequelize = process.env.DATABASE_URL
  ? new Sequelize(process.env.DATABASE_URL, commonOptions)
  : new Sequelize({
      ...commonOptions,
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      database: process.env.DB_NAME || 'careerlens',
      username: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || '',
      storage: process.env.DB_DIALECT === 'sqlite' ? (process.env.DB_STORAGE || 'database.sqlite') : undefined
    });

module.exports = sequelize;