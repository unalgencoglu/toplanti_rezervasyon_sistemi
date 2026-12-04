require('dotenv').config();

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
  // Testler ve CI için MySQL gerekmesin diye bellek içi SQLite
  test: {
    dialect: 'sqlite',
    storage: ':memory:',
    logging: false,
  },
};
