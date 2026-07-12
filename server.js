require('dotenv').config();
const app = require('./src/app');
const { initDb } = require('./src/db');

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';

initDb()
  .then(() => {
    app.listen(PORT, HOST, () => {
      console.log(`Server running on http://${HOST}:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('[startup] Failed to initialise database:', err);
    process.exit(1);
  });
