const cors = require('cors');            // npm i cors
app.use(cors());
app.get('/', (req, res) => res.send('Sunucu çalışıyor'));
app.use('/api', require('./routes/odalar'));

module.exports = app; 