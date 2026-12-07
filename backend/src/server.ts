import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { ENV } from './config/env';
import { connectDB } from './config/db';
import routes from './routes';
import { errorHandler } from './middleware/error.middleware';

const app = express();

// Security middleware
app.use(helmet());
app.use(
  cors({
    origin: [ENV.CLIENT_URL, 'http://localhost:3000', 'http://127.0.0.1:3000', 'http://localhost:3001', 'http://127.0.0.1:3001'],
    credentials: true
  })
);

// Logging
if (ENV.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Body parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting for auth routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again after 15 minutes.' }
});
app.use('/api/auth/login', authLimiter);

// Public uploads folder for static serving
app.use('/uploads/public', express.static(path.join(__dirname, '../uploads/public')));
app.use('/uploads', express.static(path.join(__dirname, '../uploads/public')));

// Mount API routes
app.use('/api', routes);

// Global Error Handler
app.use(errorHandler);

const startServer = async () => {
  await connectDB();
  const server = app.listen(ENV.PORT, () => {
    console.log(`[Server] Running on http://localhost:${ENV.PORT} in ${ENV.NODE_ENV} mode`);
  });
  return server;
};

if (process.env.NODE_ENV !== 'test') {
  startServer();
}

export default app;
