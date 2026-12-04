'use strict';

module.exports = {
  async up(queryInterface) {
    const simdi = new Date();
    await queryInterface.bulkInsert('odalar', [
      { ad: 'T100', kapasite: 15, kat: 1, created_at: simdi, updated_at: simdi },
      { ad: 'T101', kapasite: 15, kat: 1, created_at: simdi, updated_at: simdi },
      { ad: 'T200', kapasite: 40, kat: 2, created_at: simdi, updated_at: simdi },
      { ad: 'T201', kapasite: 40, kat: 2, created_at: simdi, updated_at: simdi },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('odalar', { ad: ['T100', 'T101', 'T200', 'T201'] });
  },
};
