const express = require('express');
const router = express.Router();

const auth = require('../middlewares/auth');
const rolKontrol = require('../middlewares/rolKontrol');
const dogrulamaSonucu = require('../middlewares/dogrulamaSonucu');
const { idKurali, odaKurallari, listeKurallari } = require('../validators/odaValidator');
const odaController = require('../controllers/odaController');

const yonetici = rolKontrol('yonetici');

router.use(auth);

router.get('/', listeKurallari, dogrulamaSonucu, odaController.listele);
router.get('/:id', idKurali, dogrulamaSonucu, odaController.detay);
router.post('/', yonetici, odaKurallari, dogrulamaSonucu, odaController.ekle);
router.put('/:id', yonetici, idKurali, odaKurallari, dogrulamaSonucu, odaController.guncelle);
router.delete('/:id', yonetici, idKurali, dogrulamaSonucu, odaController.sil);

module.exports = router;