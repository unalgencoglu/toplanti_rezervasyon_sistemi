const { body, param, query } = require('express-validator');

const idKurali = param('id').isInt({ min: 1 }).withMessage('Geçersiz id').toInt();

const odaKurallari = [
    body('ad').isString().withMessage('Ad metin olmalı').trim()
    .notEmpty().withMessage('Ad zorunlu')
    .isLength({ max: 50 }).withMessage('Ad en fazla 50 karakter olabilir'),
    body('kapasite').isInt({ min: 1, max: 500 }).withMessage('Kapasite 1-500 arası tam sayı olmalı').toInt(),
    body('kat').isInt({ min: -5, max: 100}).withMessage('Kat tam sayı olmalı').toInt(),
];

const listeKurallari = [
    query('q').optional().isString().trim().isLength({ max: 50 }),
    query('kat').optional().isInt().withMessage('Kat tam sayı olmalı').toInt(),
    query('minKapasite').optional().isInt({ min: 1 }).withMessage('Kapasite pozitif tam sayı olmalı').toInt(),
    query('sayfa').optional().isInt({ min: 1 }).withMessage('Sayfa pozitif tam sayı olmalı'),
    query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit 1-50 arası olmalı'),
];

module.exports = { idKurali, odaKurallari, listeKurallari };