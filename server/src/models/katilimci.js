module.exports = (sequelize, DataTypes) => {
  const Katilimci = sequelize.define('Katilimci', {
    toplanti_id: { type: DataTypes.INTEGER, primaryKey: true },
    calisan_id: { type: DataTypes.INTEGER, primaryKey: true },
  }, {
    tableName: 'katilimcilar',
    underscored: true,
    updatedAt: false,
  });

  return Katilimci;
};
