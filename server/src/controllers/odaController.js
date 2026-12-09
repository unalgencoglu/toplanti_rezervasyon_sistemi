const { Op } = require('sequelize');
const { Oda, Toplanti } = require('../models');
const { sayfalamaAl, sayfaliYanit } = require('../utils/sayfalama');

exports.listele = async (req, res, next) => {
  try {
    const { q, kat, minKapasite } = req.query;
    const where = {};

    if (q) where.ad = { [Op.like]: `%${q}%` };
    if (kat !== undefined) where.kat = kat;
    if (minKapasite !== undefined) where.kapasite = { [Op.gte]: minKapasite };

    const sayfalama = sayfalamaAl(req.query);
    const sonuc = await Oda.findAndCountAll({
      where,
      order: [['ad', 'ASC']],
      limit: sayfalama.limit,
      offset: sayfalama.offset,
    });

    res.status(200).json(sayfaliYanit(sonuc, sayfalama));
  } catch (err) {
    next(err);
  }
};

exports.detay = async (req, res, next) => {
  try {
    const oda = await Oda.findByPk(req.params.id);
    if (!oda) {
      return res.status(404).json({ mesaj: 'Oda bulunamadı' });
    }
    res.status(200).json(oda);
  } catch (err) {
    next(err);
  }
};

exports.ekle = async (req, res, next) => {
  try {
    const { ad, kapasite, kat } = req.body;

    if (await Oda.findOne({ where: { ad } })) {
      return res.status(409).json({ mesaj: 'Bu isimde bir oda zaten var' });
    }

    const oda = await Oda.create({ ad, kapasite, kat });
    res.status(201).json(oda);
  } catch (err) {
    next(err);
  }
};

exports.guncelle = async (req, res, next) => {
  try {
    const oda = await Oda.findByPk(req.params.id);
    if (!oda) {
      return res.status(404).json({ mesaj: 'Oda bulunamadı' });
    }

    const { ad, kapasite, kat } = req.body;

    const ayniIsim = await Oda.findOne({ where: { ad, id: { [Op.ne]: oda.id } } });
    if (ayniIsim) {
      return res.status(409).json({ mesaj: 'Bu isimde bir oda zaten var' });
    }

    await oda.update({ ad, kapasite, kat });
    res.status(200).json(oda);
  } catch (err) {
    next(err);
  }
};

exports.sil = async (req, res, next) => {
  try {
    const oda = await Oda.findByPk(req.params.id);
    if (!oda) {
      return res.status(404).json({ mesaj: 'Oda bulunamadı' });
    }

    const toplantiSayisi = await Toplanti.count({ where: { oda_id: oda.id } });
    if (toplantiSayisi > 0) {
      return res.status(409).json({ mesaj: 'Bu odaya ait toplantılar var, önce onları silin' });
    }

    await oda.destroy();
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};