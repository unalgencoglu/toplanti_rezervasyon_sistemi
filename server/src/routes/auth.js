const express = require('express');
const router = express.Router();

const auth = require('../middlewares/auth');
const dogrulamaSonucu = require('../middlewares/dogrulamaSonucu');
const { kayitKurallari, girisKurallari } = require('../validators/authValidator');
const authController = require('../controllers/authController');

router.post('/kayit', kayitKurallari, dogrulamaSonucu, authController.kayit);
router.post('/giris', girisKurallari, dogrulamaSonucu, authController.giris);
router.get('/ben', auth, authController.ben);

module.exports = router;
