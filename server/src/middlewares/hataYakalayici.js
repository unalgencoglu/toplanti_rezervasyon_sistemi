// En sona eklenir; beklenmeyen hatalarda iç detayı istemciye sızdırmaz
module.exports = function hataYakalayici(err, req, res, next) {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ mesaj: 'Geçersiz JSON' });
  }
  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
    return res.status(400).json({
      mesaj: 'Eksik veya hatalı veri',
      hatalar: err.errors.map(e => ({ alan: e.path, mesaj: e.message })),
    });
  }
  console.error(err);
  res.status(500).json({ mesaj: 'Sunucu hatası' });
};
