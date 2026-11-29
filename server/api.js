import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'content.json');
const UPLOAD_DIR = path.join(__dirname, '..', 'public', 'uploads');

const buildAccounts = () => {
  const accounts = [
    {
      email: process.env.ADMIN_EMAIL || 'admin@natyakshetra.com',
      password: process.env.ADMIN_PASSWORD || 'Natya@2026',
      role: 'admin',
      name: process.env.ADMIN_NAME || 'Administrator',
    },
  ];

  if (process.env.FOUNDER_EMAIL && process.env.FOUNDER_PASSWORD) {
    accounts.push({
      email: process.env.FOUNDER_EMAIL,
      password: process.env.FOUNDER_PASSWORD,
      role: 'founder',
      name: process.env.FOUNDER_NAME || 'Academy Founder',
    });
  }

  return accounts.map((account) => ({
    ...account,
    email: account.email.trim().toLowerCase(),
    passwordHash: bcrypt.hashSync(account.password, 10),
  }));
};

const ACCOUNTS = buildAccounts();

const JWT_SECRET =
  process.env.JWT_SECRET || 'natyakshetra-local-admin-secret-change-me';
const TOKEN_TTL = '12h';

/* Simple in-memory login throttling (per IP). */
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 8;
const loginAttempts = new Map();

const recentFailures = (ip) => {
  const now = Date.now();
  const attempts = (loginAttempts.get(ip) || []).filter(
    (time) => now - time < LOGIN_WINDOW_MS
  );
  loginAttempts.set(ip, attempts);
  return attempts;
};

const recordFailure = (ip) => {
  const attempts = recentFailures(ip);
  attempts.push(Date.now());
  loginAttempts.set(ip, attempts);
};

const isThrottled = (ip) => recentFailures(ip).length >= LOGIN_MAX_ATTEMPTS;

const ensureDirs = () => {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
};

const readContent = () => {
  try {
    if (!fs.existsSync(DATA_FILE)) return null;
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (error) {
    console.error('Could not read content file:', error);
    return null;
  }
};

const writeContent = (content) => {
  ensureDirs();
  fs.writeFileSync(DATA_FILE, JSON.stringify(content, null, 2), 'utf8');
};

const requireAuth = (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) {
    return res.status(401).json({ message: 'Please sign in to continue.' });
  }
  try {
    req.admin = jwt.verify(token, JWT_SECRET);
    return next();
  } catch {
    return res
      .status(401)
      .json({ message: 'Your session has expired. Please sign in again.' });
  }
};

const isContentShapeValid = (content) => {
  if (!content || typeof content !== 'object') return false;
  if (!Array.isArray(content.art_forms)) return false;
  if (!Array.isArray(content.journey_items)) return false;
  if (!Array.isArray(content.team_members)) return false;

  const everyRecord = (items) =>
    items.every(
      (item) => item && typeof item === 'object' && typeof item.id === 'string'
    );

  if (!everyRecord(content.art_forms)) return false;
  if (!everyRecord(content.team_members)) return false;
  if (
    !content.journey_items.every(
      (item) =>
        item &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        (item.type === 'production' || item.type === 'stage')
    )
  ) {
    return false;
  }

  return true;
};

export const createApiRouter = () => {
  const router = express.Router();

  router.use(cors());
  router.use(express.json({ limit: '20mb' }));

  router.get('/health', (_req, res) => {
    res.json({ status: 'OK', message: 'API is running' });
  });

  router.post('/auth/login', (req, res) => {
    const ip = req.ip || req.socket?.remoteAddress || 'unknown';

    if (isThrottled(ip)) {
      return res.status(429).json({
        message: 'Too many failed attempts. Please try again in 15 minutes.',
      });
    }

    const { email, password } = req.body || {};
    const candidate =
      typeof email === 'string' ? email.trim().toLowerCase() : '';
    const account = ACCOUNTS.find((item) => item.email === candidate);
    const passwordOk =
      typeof password === 'string' &&
      account !== undefined &&
      bcrypt.compareSync(password, account.passwordHash);

    if (!account || !passwordOk) {
      recordFailure(ip);
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    loginAttempts.delete(ip);

    const token = jwt.sign(
      { email: account.email, role: account.role, name: account.name },
      JWT_SECRET,
      { expiresIn: TOKEN_TTL }
    );

    return res.json({
      token,
      email: account.email,
      role: account.role,
      name: account.name,
    });
  });

  router.get('/auth/verify', requireAuth, (req, res) => {
    res.json({
      valid: true,
      email: req.admin.email,
      role: req.admin.role,
      name: req.admin.name,
    });
  });

  router.get('/content', (_req, res) => {
    res.json({ content: readContent() });
  });

  router.put('/content', requireAuth, (req, res) => {
    const content = req.body?.content;
    if (!isContentShapeValid(content)) {
      return res.status(400).json({ message: 'Content data is not valid.' });
    }
    const next = { ...content, updatedAt: new Date().toISOString() };
    writeContent(next);
    return res.json({ content: next });
  });

  router.post('/upload', requireAuth, (req, res) => {
    const { dataUrl, filename } = req.body || {};
    if (typeof dataUrl !== 'string') {
      return res.status(400).json({ message: 'No image data received.' });
    }

    const match = dataUrl.match(
      /^data:(image\/(png|jpe?g|webp|gif|avif));base64,([A-Za-z0-9+/=]+)$/
    );
    if (!match) {
      return res
        .status(400)
        .json({ message: 'Please upload a PNG, JPG, WEBP, GIF or AVIF image.' });
    }

    const mime = match[1];
    const base64 = match[3];
    const buffer = Buffer.from(base64, 'base64');
    if (buffer.length > 8 * 1024 * 1024) {
      return res.status(400).json({ message: 'Image must be smaller than 8 MB.' });
    }

    const ext =
      mime === 'image/jpeg' || mime === 'image/jpg'
        ? 'jpg'
        : mime === 'image/png'
          ? 'png'
          : mime === 'image/webp'
            ? 'webp'
            : mime === 'image/gif'
              ? 'gif'
              : 'avif';

    const safeName =
      String(filename || 'image')
        .replace(/\.[^.]+$/, '')
        .replace(/[^a-zA-Z0-9-_]+/g, '-')
        .replace(/(^-|-$)/g, '')
        .slice(0, 60) || 'image';

    const name = `${Date.now()}-${safeName}.${ext}`;
    ensureDirs();
    fs.writeFileSync(path.join(UPLOAD_DIR, name), buffer);

    return res.json({ url: `/uploads/${name}` });
  });

  router.use((_req, res) => {
    res.status(404).json({ message: 'Not found' });
  });

  return router;
};

// Used by the Vite dev server. It must be a full Express app (not a bare
// router) so res.json / res.status are available, and it passes non-API
// requests back to Vite's own middleware chain.
export const createApiMiddleware = () => {
  const app = express();
  app.set('trust proxy', true);
  app.use('/api', createApiRouter());
  app.use((_req, _res, next) => next());
  return app;
};
