const { body, param, query } = require('express-validator');

const idKurali = param('id').isInt({ min: 1 }).withMessage('Geçersiz id').toInt();

const rolKurallari = [
  body('rol').isIn(['yonetici', 'kullanici']).withMessage("Rol 'yonetici' veya 'kullanici' olmalı"),
];

const listeKurallari = [
  query('q').optional().isString().trim().isLength({ max: 100 }),
  query('rol').optional().isIn(['yonetici', 'kullanici']).withMessage('Geçersiz rol'),
  query('sayfa').optional().isInt({ min: 1 }).withMessage('Sayfa pozitif tam sayı olmalı'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit 1-50 arası olmalı'),
];

module.exports = { idKurali, rolKurallari, listeKurallari };