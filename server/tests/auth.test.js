const { app, request, sequelize, veritabaniniHazirla } = require('./yardimci');

beforeAll(veritabaniniHazirla);
afterAll(() => sequelize.close());

describe('Kimlik doğrulama', () => {
  const yeni = { ad: 'Ali', soyad: 'Kaya', email: 'ali@test.com', sifre: 'Sifre12345' };

  test('kayıt başarılı olunca 201 ve token döner, şifre dönmez', async () => {
    const res = await request(app).post('/api/auth/kayit').send(yeni);

    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.kullanici.rol).toBe('kullanici');
    expect(res.body.kullanici.sifre_hash).toBeUndefined();
  });

  test('kayıtta rol gönderilse bile yönetici olunamaz', async () => {
    const res = await request(app).post('/api/auth/kayit')
      .send({ ...yeni, email: 'hacker@test.com', rol: 'yonetici' });

    expect(res.status).toBe(201);
    expect(res.body.kullanici.rol).toBe('kullanici');
  });

  test('aynı e-posta ile tekrar kayıt 409 döner', async () => {
    const res = await request(app).post('/api/auth/kayit').send(yeni);
    expect(res.status).toBe(409);
  });

  test('eksik veri ile kayıt 400 döner', async () => {
    const res = await request(app).post('/api/auth/kayit').send({ email: 'gecersiz' });

    expect(res.status).toBe(400);
    expect(res.body.hatalar.length).toBeGreaterThan(0);
  });

  test('yanlış şifre ile giriş 401 döner', async () => {
    const res = await request(app).post('/api/auth/giris')
      .send({ email: yeni.email, sifre: 'yanlisSifre' });
    expect(res.status).toBe(401);
  });

  test('doğru bilgilerle giriş 200 ve token döner', async () => {
    const res = await request(app).post('/api/auth/giris')
      .send({ email: yeni.email, sifre: yeni.sifre });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });
});