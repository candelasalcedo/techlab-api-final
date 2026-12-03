
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import productsRouter from './routes/products.routes.js';
import authRouter from './routes/auth.routes.js';
import { errorHandler } from './middlewares/error.middleware.js';

const mandatory = ['JWT_SECRET', 'ADMIN_EMAIL', 'ADMIN_PASSWORD'];

const missing = mandatory.filter((name) => !process.env[name]);

if (missing.length) {
  console.error(`Faltan variables obligatorias en .env: ${missing.join(', ')}`);
  process.exit(1);
}

if (Buffer.byteLength(process.env.JWT_SECRET) < 32) {
  console.error('JWT_SECRET debe contener al menos 32 bytes.');
  process.exit(1);
}

const app = express();

const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({ origin: allowedOrigins }));
app.use(bodyParser.json({ limit: '100kb' }));

app.get('/', (req, res) => {
  res.json({ message: 'API TechLab funcionando' });
});

app.use('/api/products', productsRouter);
app.use('/auth', authRouter);

app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada.' });
});

app.use(errorHandler);

// Exportar Express para Vercel
export default app;

// Iniciar servidor solamente en entorno local
if (!process.env.VERCEL) {
  const port = Number(process.env.PORT) || 3000;

  app.listen(port, () => {
    console.log(`API en http://localhost:${port}`);
  });
}




if (!process.env.VERCEL) {
  const port = Number(process.env.PORT) || 3000;

  app.listen(port, () => {
    console.log(`API en http://localhost:${port}`);
  });
}
