const { body, param, query } = require('express-validator');

const idKurali = param('id').isInt({ min: 1 }).withMessage('Geçersiz id').toInt();
const calisanIdKurali = param('calisanId').isInt({ min: 1 }).withMessage('Geçersiz çalışan id').toInt();

const toplantiKurallari = [
  body('baslik').isString().withMessage('Başlık metin olmalı').trim()
    .notEmpty().withMessage('Başlık zorunlu')
    .isLength({ max: 100 }).withMessage('Başlık en fazla 100 karakter olabilir'),
  body('aciklama').optional({ values: 'null' }).isString().trim()
    .isLength({ max: 1000 }).withMessage('Açıklama en fazla 1000 karakter olabilir'),
  body('baslangic').isISO8601().withMessage('Başlangıç geçerli bir tarih olmalı').toDate(),
  body('bitis').isISO8601().withMessage('Bitiş geçerli bir tarih olmalı').toDate()
    .custom((bitis, { req }) => {
      if (req.body.baslangic instanceof Date && bitis <= req.body.baslangic) {
        throw new Error('Bitiş başlangıçtan sonra olmalı');
      }
      if (req.body.baslangic instanceof Date && bitis - req.body.baslangic > 12 * 60 * 60 * 1000) {
        throw new Error('Toplantı en fazla 12 saat sürebilir');
      }
      return true;
    }),
  body('oda_id').isInt({ min: 1 }).withMessage('Oda seçilmeli').toInt(),
  body('katilimcilar').optional().isArray({ max: 500 }).withMessage('Katılımcılar dizi olmalı'),
  body('katilimcilar.*').isInt({ min: 1 }).withMessage('Geçersiz katılımcı id').toInt(),
];

const katilimciKurallari = [
  body('calisan_id').isInt({ min: 1 }).withMessage('Çalışan seçilmeli').toInt(),
];

const listeKurallari = [
  query('q').optional().isString().trim().isLength({ max: 100 }),
  query('oda_id').optional().isInt({ min: 1 }).withMessage('Geçersiz oda').toInt(),
  query('tarih').optional().isDate({ format: 'YYYY-MM-DD', strictMode: true })
    .withMessage('Tarih YYYY-AA-GG biçiminde olmalı'),
  query('benim').optional().isIn(['true', 'false']).withMessage('benim true/false olmalı'),
  query('gecmis').optional().isIn(['true', 'false']).withMessage('gecmis true/false olmalı'),
  query('sayfa').optional().isInt({ min: 1 }).withMessage('Sayfa pozitif tam sayı olmalı'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit 1-50 arası olmalı'),
];

module.exports = { idKurali, calisanIdKurali, toplantiKurallari, katilimciKurallari, listeKurallari };