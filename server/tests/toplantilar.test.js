const {
  app, request, sequelize, veritabaniniHazirla, kullaniciOlustur, yarinSaat,
} = require('./yardimci');

let ali;
let ayse;
let toplantiId;

beforeAll(async () => {
  await veritabaniniHazirla();
  ali = await kullaniciOlustur('ali.toplanti@test.com');
  ayse = await kullaniciOlustur('ayse.toplanti@test.com');
});
afterAll(() => sequelize.close());

describe('Toplantılar', () => {
  test('toplantı oluşturulunca 201 döner', async () => {
    const res = await request(app).post('/api/toplantilar')
      .set('Authorization', `Bearer ${ali.token}`)
      .send({
        baslik: 'Sprint planlama',
        baslangic: yarinSaat(10),
        bitis: yarinSaat(11),
        oda_id: 1,
        katilimcilar: [ayse.kullanici.id],
      });

    expect(res.status).toBe(201);
    expect(res.body.katilimcilar).toHaveLength(1);
    toplantiId = res.body.id;
  });

  test('aynı odada çakışan saat 409 döner', async () => {
    const res = await request(app).post('/api/toplantilar')
      .set('Authorization', `Bearer ${ayse.token}`)
      .send({ baslik: 'Çakışan', baslangic: yarinSaat(10, 30), bitis: yarinSaat(11, 30), oda_id: 1 });
    expect(res.status).toBe(409);
  });

  test('geçmiş tarihe toplantı 400 döner', async () => {
    const res = await request(app).post('/api/toplantilar')
      .set('Authorization', `Bearer ${ali.token}`)
      .send({ baslik: 'Eski', baslangic: '2020-01-01T10:00:00Z', bitis: '2020-01-01T11:00:00Z', oda_id: 2 });
    expect(res.status).toBe(400);
  });

  test('başkasının toplantısını silmek 403 döner', async () => {
    const res = await request(app).delete(`/api/toplantilar/${toplantiId}`)
      .set('Authorization', `Bearer ${ayse.token}`);
    expect(res.status).toBe(403);
  });

  test('düzenleyen kendi toplantısını silince 204 döner', async () => {
    const res = await request(app).delete(`/api/toplantilar/${toplantiId}`)
      .set('Authorization', `Bearer ${ali.token}`);
    expect(res.status).toBe(204);
  });
});