import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/olivia_store',
  jwtSecret: process.env.JWT_SECRET || 'olivia_atelier_dev_secret_2026',
  adminPath: process.env.ADMIN_PATH || '/atelier-ctrl-olivia',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  telegramBotToken: process.env.TELEGRAM_BOT_TOKEN || '',
  telegramChatId: process.env.TELEGRAM_CHAT_ID || '',
  adminEmail: process.env.ADMIN_EMAIL || 'owner@olivia-store.net',
  adminPassword: process.env.ADMIN_PASSWORD || 'Olivia@2026!ChangeMe',
};
