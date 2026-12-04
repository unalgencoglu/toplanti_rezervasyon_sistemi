module.exports = (sequelize, DataTypes) => {
  const Toplanti = sequelize.define('Toplanti', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    baslik: { type: DataTypes.STRING(100), allowNull: false },
    aciklama: { type: DataTypes.TEXT, allowNull: true },
    baslangic: { type: DataTypes.DATE, allowNull: false },
    bitis: { type: DataTypes.DATE, allowNull: false },
    oda_id: { type: DataTypes.INTEGER, allowNull: false },
    duzenleyen_id: { type: DataTypes.INTEGER, allowNull: false },
  }, {
    tableName: 'toplantilar',
    underscored: true,
    validate: {
      bitisBaslangictanSonra() {
        if (this.bitis <= this.baslangic) {
          throw new Error('Bitiş zamanı başlangıçtan sonra olmalı');
        }
      },
    },
  });

  return Toplanti;
};
