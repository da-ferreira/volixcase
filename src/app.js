const express = require('express');
const { calculateTotal, HttpError } = require('./cart');

function createApp({ now = () => new Date() } = {}) {
  const app = express();
  app.use(express.json());

  app.post('/cart/total', (req, res) => {
    res.json(calculateTotal(req.body, now()));
  });

  app.use((err, req, res, next) => {
    if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'JSON inválido' });
    console.error(err);
    res.status(500).json({ error: 'erro interno' });
  });

  return app;
}

module.exports = { createApp };
