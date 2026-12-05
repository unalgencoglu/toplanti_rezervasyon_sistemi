const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Calisan } = require('../models');

const SALT_TUR = 10;

function tokenUret(calisan) {
  return jwt.sign(
    { id: calisan.id, rol: calisan.rol },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
}

function disaAktar(calisan) {
  const { id, ad, soyad, email, rol } = calisan;
  return { id, ad, soyad, email, rol };
}

exports.kayit = async (req, res, next) => {
  try {
    const { ad, soyad, email, sifre } = req.body;

    const mevcut = await Calisan.findOne({ where: { email } });
    if (mevcut) {
      return res.status(409).json({ mesaj: 'Bu e-posta zaten kayıtlı' });
    }

    const sifre_hash = await bcrypt.hash(sifre, SALT_TUR);
    // Rol istemciden alınmaz; herkes 'kullanici' olarak kaydolur
    const calisan = await Calisan.create({ ad, soyad, email, sifre_hash, rol: 'kullanici' });

    res.status(201).json({ token: tokenUret(calisan), kullanici: disaAktar(calisan) });
  } catch (err) {
    next(err);
  }
};

exports.giris = async (req, res, next) => {
  try {
    const { email, sifre } = req.body;

    const calisan = await Calisan.scope('sifreli').findOne({ where: { email } });
    const dogru = calisan && await bcrypt.compare(sifre, calisan.sifre_hash);

    if (!dogru) {
      // Hangisinin yanlış olduğunu söylemiyoruz
      return res.status(401).json({ mesaj: 'E-posta veya şifre hatalı' });
    }

    res.status(200).json({ token: tokenUret(calisan), kullanici: disaAktar(calisan) });
  } catch (err) {
    next(err);
  }
};

exports.ben = async (req, res, next) => {
  try {
    const calisan = await Calisan.findByPk(req.kullanici.id);
    if (!calisan) {
      return res.status(404).json({ mesaj: 'Kullanıcı bulunamadı' });
    }
    res.status(200).json(disaAktar(calisan));
  } catch (err) {
    next(err);
  }
};
