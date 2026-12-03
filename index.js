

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
  console.error(`Faltan variables obligatorias: ${missing.join(', ')}`);
  process.exit(1);
}

if (Buffer.byteLength(process.env.JWT_SECRET) < 32) {
  console.error('JWT_SECRET debe contener al menos 32 bytes.');
  process.exit(1);
}

const app = express();

// Configuración de CORS
const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({ origin: allowedOrigins }));

// Interpretar peticiones JSON
app.use(bodyParser.json({ limit: '100kb' }));

// Mostrar el frontend desde la carpeta public
app.use(express.static('public'));

// Redirigir la ruta principal al frontend
app.get('/', (req, res) => {
  res.redirect(302, '/index.html');
});

// Rutas de la API REST
app.use('/api/products', productsRouter);
app.use('/auth', authRouter);

// Manejo de rutas inexistentes
app.use((req, res) => {
  res.status(404).json({
    error: 'Ruta no encontrada.'
  });
});

// Manejo global de errores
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
