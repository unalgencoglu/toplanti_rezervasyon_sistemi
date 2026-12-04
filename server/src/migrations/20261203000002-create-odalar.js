'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('odalar', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
      ad: { type: Sequelize.STRING(50), allowNull: false, unique: true },
      kapasite: { type: Sequelize.INTEGER, allowNull: false },
      kat: { type: Sequelize.INTEGER, allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('odalar');
  },
};
