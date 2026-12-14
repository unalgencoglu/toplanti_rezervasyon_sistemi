const {
  app, request, sequelize, veritabaniniHazirla, yoneticiTokeni, kullaniciOlustur,
} = require('./yardimci');

let yonetici;
let kullanici;

beforeAll(async () => {
  await veritabaniniHazirla();
  yonetici = await yoneticiTokeni();
  kullanici = (await kullaniciOlustur('oda@test.com')).token;
});
afterAll(() => sequelize.close());

describe('Odalar', () => {
  test('token olmadan liste 401 döner', async () => {
    const res = await request(app).get('/api/odalar');
    expect(res.status).toBe(401);
  });

  test('kullanıcı oda ekleyemez, 403 döner', async () => {
    const res = await request(app).post('/api/odalar')
      .set('Authorization', `Bearer ${kullanici}`)
      .send({ ad: 'X1', kapasite: 10, kat: 1 });
    expect(res.status).toBe(403);
  });

  test('yönetici oda ekleyince 201 döner', async () => {
    const res = await request(app).post('/api/odalar')
      .set('Authorization', `Bearer ${yonetici}`)
      .send({ ad: 'T300', kapasite: 20, kat: 3 });

    expect(res.status).toBe(201);
    expect(res.body.ad).toBe('T300');
  });

  test('hatalı veri ile oda eklemek 400 döner', async () => {
    const res = await request(app).post('/api/odalar')
      .set('Authorization', `Bearer ${yonetici}`)
      .send({ ad: '', kapasite: 0, kat: 'a' });
    expect(res.status).toBe(400);
  });

  test('olmayan oda 404 döner', async () => {
    const res = await request(app).get('/api/odalar/9999')
      .set('Authorization', `Bearer ${kullanici}`);
    expect(res.status).toBe(404);
  });

  test('arama ve sayfalama doğru çalışır', async () => {
    const res = await request(app).get('/api/odalar?q=T&limit=2&sayfa=2')
      .set('Authorization', `Bearer ${kullanici}`);

    expect(res.status).toBe(200);
    expect(res.body.toplam).toBe(3);
    expect(res.body.toplamSayfa).toBe(2);
    expect(res.body.veriler).toHaveLength(1);
  });

  test('yönetici odayı silince 204 döner', async () => {
    const res = await request(app).delete('/api/odalar/3')
      .set('Authorization', `Bearer ${yonetici}`);
    expect(res.status).toBe(204);
  });
});