const { Op } = require('sequelize');
const { Calisan } = require('../models');
const { sayfalamaAl, sayfaliYanit } = require('../utils/sayfalama');

const ALANLAR = ['id', 'ad', 'soyad', 'email', 'rol'];

// Katılımcı seçmek için tüm giriş yapmış kullanıcılar listeyi görebilir
exports.listele = async (req, res, next) => {
  try {
    const { q, rol } = req.query;
    const where = {};

    if (q) {
      where[Op.or] = [
        { ad: { [Op.like]: `%${q}%` } },
        { soyad: { [Op.like]: `%${q}%` } },
        { email: { [Op.like]: `%${q}%` } },
      ];
    }
    if (rol) where.rol = rol;

    const sayfalama = sayfalamaAl(req.query);
    const sonuc = await Calisan.findAndCountAll({
      where,
      attributes: ALANLAR,
      order: [['ad', 'ASC'], ['soyad', 'ASC']],
      limit: sayfalama.limit,
      offset: sayfalama.offset,
    });

    res.status(200).json(sayfaliYanit(sonuc, sayfalama));
  } catch (err) {
    next(err);
  }
};

exports.rolGuncelle = async (req, res, next) => {
  try {
    if (req.params.id === req.kullanici.id) {
      return res.status(400).json({ mesaj: 'Kendi rolünüzü değiştiremezsiniz' });
    }

    const calisan = await Calisan.findByPk(req.params.id, { attributes: ALANLAR });
    if (!calisan) {
      return res.status(404).json({ mesaj: 'Çalışan bulunamadı' });
    }

    await calisan.update({ rol: req.body.rol });
    res.status(200).json(calisan);
  } catch (err) {
    next(err);
  }
};