'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('calisanlar', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
      ad: { type: Sequelize.STRING(50), allowNull: false },
      soyad: { type: Sequelize.STRING(50), allowNull: false },
      email: { type: Sequelize.STRING(100), allowNull: false, unique: true },
      sifre_hash: { type: Sequelize.STRING(100), allowNull: false },
      rol: {
        type: Sequelize.ENUM('yonetici', 'kullanici'),
        allowNull: false,
        defaultValue: 'kullanici',
      },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('calisanlar');
  },
};
