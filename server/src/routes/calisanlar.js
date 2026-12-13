const express = require('express');
const router = express.Router();

const auth = require('../middlewares/auth');
const rolKontrol = require('../middlewares/rolKontrol');
const dogrulamaSonucu = require('../middlewares/dogrulamaSonucu');
const { idKurali, rolKurallari, listeKurallari } = require('../validators/calisanValidator');
const calisanController = require('../controllers/calisanController');

router.use(auth);

router.get('/', listeKurallari, dogrulamaSonucu, calisanController.listele);
router.patch('/:id/rol', rolKontrol('yonetici'), idKurali, rolKurallari, dogrulamaSonucu, calisanController.rolGuncelle);

module.exports = router;