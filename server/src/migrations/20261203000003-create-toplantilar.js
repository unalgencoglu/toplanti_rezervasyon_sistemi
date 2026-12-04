'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('toplantilar', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
      baslik: { type: Sequelize.STRING(100), allowNull: false },
      aciklama: { type: Sequelize.TEXT, allowNull: true },
      baslangic: { type: Sequelize.DATE, allowNull: false },
      bitis: { type: Sequelize.DATE, allowNull: false },
      oda_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'odalar', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      duzenleyen_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'calisanlar', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });

    // Çakışma sorgusu oda + zaman aralığına göre yapılacak
    await queryInterface.addIndex('toplantilar', ['oda_id', 'baslangic', 'bitis']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('toplantilar');
  },
};
