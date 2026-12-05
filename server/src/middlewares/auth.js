const jwt = require('jsonwebtoken');

// Authorization: Bearer <token> başlığını doğrular, req.kullanici'yi doldurur
module.exports = function auth(req, res, next) {
  const baslik = req.headers.authorization || '';
  const [tur, token] = baslik.split(' ');

  if (tur !== 'Bearer' || !token) {
    return res.status(401).json({ mesaj: 'Giriş yapmanız gerekiyor' });
  }

  try {
    const veri = jwt.verify(token, process.env.JWT_SECRET);
    req.kullanici = { id: veri.id, rol: veri.rol };
    next();
  } catch {
    return res.status(401).json({ mesaj: 'Geçersiz veya süresi dolmuş oturum' });
  }
};
