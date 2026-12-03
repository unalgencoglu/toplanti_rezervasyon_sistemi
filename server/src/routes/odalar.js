const express = require('express');
const router = express.Router();

const odalar = [
    { id: 1, ad: 'T100', kapasite: 15, kat: 1 },
    { id: 2, ad: 'T101', kapasite: 15, kat: 1 },
    { id: 3, ad: 'T200', kapasite: 40, kat: 2 },
    { id: 4, ad: 'T201', kapasite: 40, kat: 2 },
];

let sonId = odalar.length;

function odaGecerliMi({ ad, kapasite, kat }) {
    return (
        typeof ad === 'string' &&
        ad.trim() !== '' &&
        Number.isInteger(kapasite) &&
        Number.isInteger(kat) &&
        kapasite >= 1
    );
}

router.get('/odalar', (req, res) => {
    res.status(200).json(odalar);
});

router.get('/odalar/:id', (req, res) => {
    const id = Number(req.params.id);
    const oda = odalar.find(o => o.id === id);

    if (!oda) {
        return res.status(404).json({ mesaj: 'Oda bulunamadı' });
    }

    res.status(200).json(oda);
});

router.post('/odalar', (req, res) => {
    const { ad, kapasite, kat } = req.body ?? {};

    if (!odaGecerliMi({ ad, kapasite, kat })) {
        return res.status(400).json({ mesaj: 'Eksik veya hatalı veri' });
    }

    sonId += 1;

    const yeniOda = {
        id: sonId,
        ad: ad.trim(),
        kapasite,
        kat,
    };

    odalar.push(yeniOda);
    res.status(201).json(yeniOda);
});

router.put('/odalar/:id', (req, res) => {
    const id = Number(req.params.id);
    const oda = odalar.find(o => o.id === id);

    if (!oda) {
        return res.status(404).json({ mesaj: 'Oda bulunamadı' });
    }

    const { ad, kapasite, kat } = req.body ?? {};

    if (!odaGecerliMi({ ad, kapasite, kat })) {
        return res.status(400).json({ mesaj: 'Eksik veya hatalı veri' });
    }

    oda.ad = ad.trim();
    oda.kapasite = kapasite;
    oda.kat = kat;

    res.status(200).json(oda);
});

router.delete('/odalar/:id', (req, res) => {
    const id = Number(req.params.id);
    const index = odalar.findIndex(o => o.id === id);

    if (index === -1) {
        return res.status(404).json({ mesaj: 'Oda bulunamadı' });
    }

    odalar.splice(index, 1);
    res.status(204).send();
});

module.exports = router;
