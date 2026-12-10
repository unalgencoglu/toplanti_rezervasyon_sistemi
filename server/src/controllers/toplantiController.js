const { Op } = require('sequelize');
const { sequelize, Toplanti, Oda, Calisan, Katilimci } = require('../models');
const { sayfalamaAl, sayfaliYanit } = require('../utils/sayfalama');

const ODA_ALANLARI = ['id', 'ad', 'kapasite', 'kat'];
const CALISAN_ALANLARI = ['id', 'ad', 'soyad', 'email'];

function yetkiliMi(kullanici, toplanti) {
  return kullanici.rol === 'yonetici' || toplanti.duzenleyen_id === kullanici.id;
}

async function cakismaVarMi({ oda_id, baslangic, bitis, haricId, transaction }) {
  const where = {
    oda_id,
    baslangic: { [Op.lt]: bitis },
    bitis: { [Op.gt]: baslangic },
  };
  if (haricId) where.id = { [Op.ne]: haricId };
  return (await Toplanti.count({ where, transaction })) > 0;
}

async function katilimcilariHazirla(idler = [], duzenleyenId, transaction) {
  const tekil = [...new Set(idler)].filter(id => id !== duzenleyenId);
  if (tekil.length === 0) return { idler: [], eksik: [] };

  const bulunan = await Calisan.findAll({ where: { id: tekil }, attributes: ['id'], transaction });
  const bulunanIdler = bulunan.map(c => c.id);
  return { idler: bulunanIdler, eksik: tekil.filter(id => !bulunanIdler.includes(id)) };
}

function detayGetir(id, transaction) {
  return Toplanti.findByPk(id, {
    include: [
      { model: Oda, as: 'oda', attributes: ODA_ALANLARI },
      { model: Calisan, as: 'duzenleyen', attributes: CALISAN_ALANLARI },
      { model: Calisan, as: 'katilimcilar', attributes: CALISAN_ALANLARI, through: { attributes: [] } },
    ],
    transaction,
  });
}

async function kontrolEt({ veri, duzenleyenId, haricId, transaction }) {
  const { baslangic, bitis, oda_id, katilimcilar } = veri;

  if (baslangic <= new Date()) {
    return { kod: 400, mesaj: 'Geçmiş bir zamana toplantı oluşturulamaz' };
  }

  const oda = await Oda.findByPk(oda_id, { transaction });
  if (!oda) {
    return { kod: 404, mesaj: 'Oda bulunamadı' };
  }

  const hazir = await katilimcilariHazirla(katilimcilar, duzenleyenId, transaction);
  if (hazir.eksik.length > 0) {
    return { kod: 400, mesaj: `Bulunamayan çalışan: ${hazir.eksik.join(', ')}` };
  }

  if (hazir.idler.length + 1 > oda.kapasite) {
    return { kod: 400, mesaj: `Oda kapasitesi (${oda.kapasite}) aşılıyor` };
  }

  if (await cakismaVarMi({ oda_id, baslangic, bitis, haricId, transaction })) {
    return { kod: 409, mesaj: 'Bu oda seçilen saatlerde dolu' };
  }

  return { katilimciIdler: hazir.idler };
}

exports.listele = async (req, res, next) => {
  try {
    const { q, oda_id, tarih, benim, gecmis } = req.query;
    const where = {};

    if (q) where.baslik = { [Op.like]: `%${q}%` };
    if (oda_id) where.oda_id = oda_id;

    if (tarih) {
      const gunBasi = new Date(`${tarih}T00:00:00`);
      const gunSonu = new Date(gunBasi.getTime() + 24 * 60 * 60 * 1000);
      where.baslangic = { [Op.gte]: gunBasi, [Op.lt]: gunSonu };
    } else if (gecmis !== 'true') {
      where.bitis = { [Op.gte]: new Date() };
    }

    if (benim === 'true') {
      const katildiklari = await Katilimci.findAll({
        where: { calisan_id: req.kullanici.id },
        attributes: ['toplanti_id'],
      });
      where[Op.or] = [
        { duzenleyen_id: req.kullanici.id },
        { id: katildiklari.map(k => k.toplanti_id) },
      ];
    }

    const sayfalama = sayfalamaAl(req.query);
    const sonuc = await Toplanti.findAndCountAll({
      where,
      include: [
        { model: Oda, as: 'oda', attributes: ODA_ALANLARI },
        { model: Calisan, as: 'duzenleyen', attributes: CALISAN_ALANLARI },
      ],
      order: [['baslangic', gecmis === 'true' ? 'DESC' : 'ASC']],
      limit: sayfalama.limit,
      offset: sayfalama.offset,
      distinct: true,
    });

    res.status(200).json(sayfaliYanit(sonuc, sayfalama));
  } catch (err) {
    next(err);
  }
};

exports.detay = async (req, res, next) => {
  try {
    const toplanti = await detayGetir(req.params.id);
    if (!toplanti) {
      return res.status(404).json({ mesaj: 'Toplantı bulunamadı' });
    }
    res.status(200).json(toplanti);
  } catch (err) {
    next(err);
  }
};

exports.ekle = async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const { baslik, aciklama, baslangic, bitis, oda_id } = req.body;
    const duzenleyenId = req.kullanici.id;

    const sonuc = await kontrolEt({ veri: req.body, duzenleyenId, transaction: t });
    if (sonuc.kod) {
      await t.rollback();
      return res.status(sonuc.kod).json({ mesaj: sonuc.mesaj });
    }

    const toplanti = await Toplanti.create(
      { baslik, aciklama: aciklama || null, baslangic, bitis, oda_id, duzenleyen_id: duzenleyenId },
      { transaction: t }
    );
    await toplanti.setKatilimcilar(sonuc.katilimciIdler, { transaction: t });

    await t.commit();
    res.status(201).json(await detayGetir(toplanti.id));
  } catch (err) {
    await t.rollback();
    next(err);
  }
};

exports.guncelle = async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const toplanti = await Toplanti.findByPk(req.params.id, { transaction: t });
    if (!toplanti) {
      await t.rollback();
      return res.status(404).json({ mesaj: 'Toplantı bulunamadı' });
    }
    if (!yetkiliMi(req.kullanici, toplanti)) {
      await t.rollback();
      return res.status(403).json({ mesaj: 'Bu toplantıyı düzenleme yetkiniz yok' });
    }

    const { baslik, aciklama, baslangic, bitis, oda_id } = req.body;

    const sonuc = await kontrolEt({
      veri: req.body,
      duzenleyenId: toplanti.duzenleyen_id,
      haricId: toplanti.id,
      transaction: t,
    });
    if (sonuc.kod) {
      await t.rollback();
      return res.status(sonuc.kod).json({ mesaj: sonuc.mesaj });
    }

    await toplanti.update(
      { baslik, aciklama: aciklama || null, baslangic, bitis, oda_id },
      { transaction: t }
    );
    if (Array.isArray(req.body.katilimcilar)) {
      await toplanti.setKatilimcilar(sonuc.katilimciIdler, { transaction: t });
    }

    await t.commit();
    res.status(200).json(await detayGetir(toplanti.id));
  } catch (err) {
    await t.rollback();
    next(err);
  }
};

exports.sil = async (req, res, next) => {
  try {
    const toplanti = await Toplanti.findByPk(req.params.id);
    if (!toplanti) {
      return res.status(404).json({ mesaj: 'Toplantı bulunamadı' });
    }
    if (!yetkiliMi(req.kullanici, toplanti)) {
      return res.status(403).json({ mesaj: 'Bu toplantıyı silme yetkiniz yok' });
    }

    await toplanti.destroy();
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

exports.katilimciEkle = async (req, res, next) => {
  try {
    const toplanti = await Toplanti.findByPk(req.params.id, {
      include: [{ model: Oda, as: 'oda' }],
    });
    if (!toplanti) {
      return res.status(404).json({ mesaj: 'Toplantı bulunamadı' });
    }
    if (!yetkiliMi(req.kullanici, toplanti)) {
      return res.status(403).json({ mesaj: 'Bu toplantıya katılımcı ekleme yetkiniz yok' });
    }

    const { calisan_id } = req.body;

    const calisan = await Calisan.findByPk(calisan_id);
    if (!calisan) {
      return res.status(404).json({ mesaj: 'Çalışan bulunamadı' });
    }
    if (calisan_id === toplanti.duzenleyen_id) {
      return res.status(400).json({ mesaj: 'Düzenleyen zaten toplantıda' });
    }
    if (await Katilimci.findOne({ where: { toplanti_id: toplanti.id, calisan_id } })) {
      return res.status(409).json({ mesaj: 'Bu çalışan zaten katılımcı' });
    }

    const mevcutSayi = await Katilimci.count({ where: { toplanti_id: toplanti.id } });
    if (mevcutSayi + 2 > toplanti.oda.kapasite) {
      return res.status(400).json({ mesaj: `Oda kapasitesi (${toplanti.oda.kapasite}) aşılıyor` });
    }

    await Katilimci.create({ toplanti_id: toplanti.id, calisan_id });
    res.status(201).json(await detayGetir(toplanti.id));
  } catch (err) {
    next(err);
  }
};

exports.katilimciCikar = async (req, res, next) => {
  try {
    const toplanti = await Toplanti.findByPk(req.params.id);
    if (!toplanti) {
      return res.status(404).json({ mesaj: 'Toplantı bulunamadı' });
    }

    const kendisi = req.params.calisanId === req.kullanici.id;
    if (!kendisi && !yetkiliMi(req.kullanici, toplanti)) {
      return res.status(403).json({ mesaj: 'Bu işlem için yetkiniz yok' });
    }

    const silinen = await Katilimci.destroy({
      where: { toplanti_id: toplanti.id, calisan_id: req.params.calisanId },
    });
    if (!silinen) {
      return res.status(404).json({ mesaj: 'Bu çalışan toplantıda değil' });
    }

    res.status(204).send();
  } catch (err) {
    next(err);
  }
};