const { body } = require('express-validator');

const kayitKurallari = [
  body('ad').trim().notEmpty().withMessage('Ad zorunlu')
    .isLength({ max: 50 }).withMessage('Ad en fazla 50 karakter olabilir'),
  body('soyad').trim().notEmpty().withMessage('Soyad zorunlu')
    .isLength({ max: 50 }).withMessage('Soyad en fazla 50 karakter olabilir'),
  body('email').trim().isEmail().withMessage('Geçerli bir e-posta girin')
    .normalizeEmail(),
  body('sifre').isLength({ min: 8, max: 72 }).withMessage('Şifre 8-72 karakter olmalı'),
];

const girisKurallari = [
  body('email').trim().isEmail().withMessage('Geçerli bir e-posta girin')
    .normalizeEmail(),
  body('sifre').notEmpty().withMessage('Şifre zorunlu'),
];

module.exports = { kayitKurallari, girisKurallari };
