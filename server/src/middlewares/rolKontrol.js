// Kullanım: rolKontrol('yonetici') veya rolKontrol('yonetici', 'kullanici')
module.exports = function rolKontrol(...izinliRoller) {
  return (req, res, next) => {
    if (!req.kullanici) {
      return res.status(401).json({ mesaj: 'Giriş yapmanız gerekiyor' });
    }
    if (!izinliRoller.includes(req.kullanici.rol)) {
      return res.status(403).json({ mesaj: 'Bu işlem için yetkiniz yok' });
    }
    next();
  };
};
