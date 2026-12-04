const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => res.send('Sunucu çalışıyor'));
app.use('/api', require('./routes/odalar'));

module.exports = app;