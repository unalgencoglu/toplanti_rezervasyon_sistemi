module.exports = (sequelize, DataTypes) => {
  const Calisan = sequelize.define('Calisan', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    ad: { type: DataTypes.STRING(50), allowNull: false },
    soyad: { type: DataTypes.STRING(50), allowNull: false },
    email: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
      validate: { isEmail: true },
    },
    sifre_hash: { type: DataTypes.STRING(100), allowNull: false },
    rol: {
      type: DataTypes.ENUM('yonetici', 'kullanici'),
      allowNull: false,
      defaultValue: 'kullanici',
    },
  }, {
    tableName: 'calisanlar',
    underscored: true,
    defaultScope: { attributes: { exclude: ['sifre_hash'] } },
    scopes: { sifreli: { attributes: {} } },
  });

  return Calisan;
};
