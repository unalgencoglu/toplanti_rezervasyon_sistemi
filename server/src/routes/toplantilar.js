const express = require('express');
const router = express.Router();

const auth = require('../middlewares/auth');
const dogrulamaSonucu = require('../middlewares/dogrulamaSonucu');
const {
  idKurali, calisanIdKurali, toplantiKurallari, katilimciKurallari, listeKurallari,
} = require('../validators/toplantiValidator');
const toplantiController = require('../controllers/toplantiController');

router.use(auth);

router.get('/', listeKurallari, dogrulamaSonucu, toplantiController.listele);
router.get('/:id', idKurali, dogrulamaSonucu, toplantiController.detay);
router.post('/', toplantiKurallari, dogrulamaSonucu, toplantiController.ekle);
router.put('/:id', idKurali, toplantiKurallari, dogrulamaSonucu, toplantiController.guncelle);
router.delete('/:id', idKurali, dogrulamaSonucu, toplantiController.sil);

router.post('/:id/katilimcilar', idKurali, katilimciKurallari, dogrulamaSonucu, toplantiController.katilimciEkle);
router.delete('/:id/katilimcilar/:calisanId', idKurali, calisanIdKurali, dogrulamaSonucu, toplantiController.katilimciCikar);

module.exports = router;