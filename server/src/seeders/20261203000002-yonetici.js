'use strict';

require('dotenv').config();
const bcrypt = require('bcrypt');

const EMAIL = process.env.ADMIN_EMAIL || 'admin@sirket.com';

module.exports = {
  async up(queryInterface) {
    const sifre = process.env.ADMIN_PASSWORD;
    if (!sifre) {
      throw new Error('.env içinde ADMIN_PASSWORD tanımlı değil');
    }

    const simdi = new Date();
    await queryInterface.bulkInsert('calisanlar', [{
      ad: 'Sistem',
      soyad: 'Yöneticisi',
      email: EMAIL,
      sifre_hash: await bcrypt.hash(sifre, 10),
      rol: 'yonetici',
      created_at: simdi,
      updated_at: simdi,
    }]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('calisanlar', { email: EMAIL });
  },
};
