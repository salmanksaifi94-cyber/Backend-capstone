import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { connectDB } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import providerRoutes from './routes/providerRoutes.js';
import requestRoutes from './routes/requestRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { overview } from './controllers/publicController.js';
import { errorMiddleware } from './middleware/errorMiddleware.js';

const app = express();
app.disable('x-powered-by');
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '20kb' }));
app.use((req, _res, next) => { req.body ??= {}; next(); });
app.use(cookieParser());
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 50 }), authRoutes);
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.get('/api/overview', overview);
app.use('/api/providers', providerRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/admin', adminRoutes);
app.use((_req, res) => res.status(404).json({ message: 'Route not found' }));
app.use(errorMiddleware);

const port = Number(process.env.PORT) || 5001;
async function start() {
  try {
    await connectDB();
    const server = app.listen(port, () => console.log(`FixNear API listening on ${port}`));
    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.error(`Port ${port} is already in use. Stop the existing FixNear process or set PORT to another value.`);
        process.exitCode = 1;
        return;
      }
      throw error;
    });
  } catch (error) {
    console.error('Unable to start FixNear API:', error.message);
    process.exitCode = 1;
  }
}

start();
