const { Sequelize, DataTypes } = require('sequelize');

const env = process.env.NODE_ENV || 'development';
const config = require('../config/config.js')[env];

const sequelize = config.dialect === 'sqlite'
  ? new Sequelize({ dialect: 'sqlite', storage: config.storage, logging: false })
  : new Sequelize(config.database, config.username, config.password, config);

const Calisan = require('./calisan')(sequelize, DataTypes);
const Oda = require('./oda')(sequelize, DataTypes);
const Toplanti = require('./toplanti')(sequelize, DataTypes);
const Katilimci = require('./katilimci')(sequelize, DataTypes);

// İlişkiler
Oda.hasMany(Toplanti, { foreignKey: 'oda_id', as: 'toplantilar' });
Toplanti.belongsTo(Oda, { foreignKey: 'oda_id', as: 'oda' });

Calisan.hasMany(Toplanti, { foreignKey: 'duzenleyen_id', as: 'duzenledigiToplantilar' });
Toplanti.belongsTo(Calisan, { foreignKey: 'duzenleyen_id', as: 'duzenleyen' });

Toplanti.belongsToMany(Calisan, {
  through: Katilimci,
  foreignKey: 'toplanti_id',
  otherKey: 'calisan_id',
  as: 'katilimcilar',
});
Calisan.belongsToMany(Toplanti, {
  through: Katilimci,
  foreignKey: 'calisan_id',
  otherKey: 'toplanti_id',
  as: 'katildigiToplantilar',
});

module.exports = { sequelize, Sequelize, Calisan, Oda, Toplanti, Katilimci };
