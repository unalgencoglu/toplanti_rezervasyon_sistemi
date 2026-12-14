const request = require('supertest');
const bcrypt = require('bcrypt');
const app = require('../src/app');
const { sequelize, Calisan, Oda } = require('../src/models');

const YONETICI = { email: 'yonetici@test.com', sifre: 'Yonetici123' };

async function veritabaniniHazirla() {
  await sequelize.sync({ force: true });

  await Calisan.create({
    ad: 'Test',
    soyad: 'Yönetici',
    email: YONETICI.email,
    sifre_hash: await bcrypt.hash(YONETICI.sifre, 4),
    rol: 'yonetici',
  });

  await Oda.bulkCreate([
    { ad: 'T100', kapasite: 3, kat: 1 },
    { ad: 'T200', kapasite: 40, kat: 2 },
  ]);
}

async function yoneticiTokeni() {
  const res = await request(app).post('/api/auth/giris').send(YONETICI);
  return res.body.token;
}

async function kullaniciOlustur(email) {
  const res = await request(app).post('/api/auth/kayit').send({
    ad: 'Deneme',
    soyad: 'Kullanıcı',
    email,
    sifre: 'Sifre12345',
  });
  return res.body;
}

function yarinSaat(saat, dakika = 0) {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(saat, dakika, 0, 0);
  return d.toISOString();
}

module.exports = {
  app, request, sequelize, veritabaniniHazirla, yoneticiTokeni, kullaniciOlustur, yarinSaat,
};