require('dotenv').config({ quiet: true });

const ortak = {
  username: process.env.DB_USER,
  password: process.env.DB_PASS || null,
  database: process.env.DB_NAME,
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  dialect: 'mysql',
  timezone: '+03:00',
  logging: false,
};

module.exports = {
  development: ortak,
  production: ortak,
  test: { ...ortak, database: process.env.DB_NAME_TEST },
};
