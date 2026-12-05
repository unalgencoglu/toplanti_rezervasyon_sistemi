const { validationResult } = require('express-validator');

// Validator zincirinden sonra kullanılır, hata varsa 400 döner
module.exports = function dogrulamaSonucu(req, res, next) {
  const hatalar = validationResult(req);
  if (!hatalar.isEmpty()) {
    return res.status(400).json({
      mesaj: 'Eksik veya hatalı veri',
      hatalar: hatalar.array().map(h => ({ alan: h.path, mesaj: h.msg })),
    });
  }
  next();
};
