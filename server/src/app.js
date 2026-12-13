const express = require('express');
const cors = require('cors');
const hataYakalayici = require('./middlewares/hataYakalayici'); 

const app = express();
app.use('/api/auth', require('./routes/auth'));     
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => res.send('Sunucu çalışıyor'));
app.use('/api/odalar', require('./routes/odalar'));
app.use('/api/toplantilar', require('./routes/toplantilar'));
app.use('/api/calisanlar', require('./routes/calisanlar'));

app.use(hataYakalayici);      
module.exports = app;