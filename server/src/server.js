require('dotenv').config();
const app = require('./app');
const PORT = process.env.PORT || 4500;
app.listen(PORT, () => console.log(`sunucu ayakta: ${PORT}`));