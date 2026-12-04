module.exports = (sequelize, DataTypes) => {
  const Oda = sequelize.define('Oda', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    ad: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    kapasite: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 1 },
    },
    kat: { type: DataTypes.INTEGER, allowNull: false },
  }, {
    tableName: 'odalar',
    underscored: true,
  });

  return Oda;
};
