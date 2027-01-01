import crypto from 'crypto';
import prisma from '../prisma.js';

const TOKEN_SECRET = process.env.AUTH_SECRET || 'bibliotech-local-dev-secret-change-in-prod';

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function signToken(payload) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(`${header}.${body}`)
    .digest('base64url');
  return `${header}.${body}.${signature}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, body, signature] = parts;
  const expected = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(`${header}.${body}`)
    .digest('base64url');
  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (payload.exp && Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, ...safeUser } = user;
  void passwordHash;
  return safeUser;
}

function extractToken(req) {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    return auth.slice(7).trim();
  }
  return null;
}

export async function register(req, res) {
  try {
    const { nom, email, password } = req.body;
    const cleanEmail = email?.trim().toLowerCase();
    const cleanNom = nom?.trim() || (cleanEmail ? cleanEmail.split('@')[0] : '');

    if (!cleanEmail || !password) {
      return res.status(400).json({ error: 'Email et mot de passe obligatoires.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Le mot de passe doit contenir au moins 6 caractères.' });
    }

    const existing = await prisma.user.findUnique({ where: { email: cleanEmail } });
    if (existing) {
      return res.status(409).json({ error: 'Un compte avec cet email existe déjà.' });
    }

    const user = await prisma.user.create({
      data: {
        nom: cleanNom,
        email: cleanEmail,
        passwordHash: hashPassword(password),
        role: 'MEMBRE',
      },
    });

    const token = signToken({
      sub: user.id,
      email: user.email,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (error) {
    console.error('Erreur register:', error);
    return res.status(500).json({ error: "Erreur lors de la création du compte", details: error.message });
  }
}

async function ensureDefaultAdmin() {
  const existing = await prisma.user.findUnique({ where: { email: 'admin' } });
  if (existing) return existing;
  return prisma.user.create({
    data: {
      nom: 'Administrateur',
      email: 'admin',
      passwordHash: hashPassword('admin'),
      role: 'ADMIN',
      bio: 'Compte administrateur par défaut de BiblioTech.',
    },
  });
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;
    const cleanEmail = email?.trim().toLowerCase();

    if (!cleanEmail || !password) {
      return res.status(400).json({ error: 'Identifiant et mot de passe obligatoires.' });
    }

    if (cleanEmail === 'admin') {
      await ensureDefaultAdmin();
    }

    const user = await prisma.user.findUnique({ where: { email: cleanEmail } });
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ error: 'Identifiant ou mot de passe incorrect.' });
    }

    const token = signToken({
      sub: user.id,
      email: user.email,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });

    return res.json({ token, user: sanitizeUser(user) });
  } catch (error) {
    console.error('Erreur login:', error);
    return res.status(500).json({ error: 'Erreur lors de la connexion', details: error.message });
  }
}

export async function getMe(req, res) {
  try {
    const token = extractToken(req);
    const payload = verifyToken(token);
    if (!payload) {
      return res.status(401).json({ error: 'Session invalide ou expirée.' });
    }

    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user) {
      return res.status(404).json({ error: 'Utilisateur introuvable.' });
    }

    return res.json({ user: sanitizeUser(user) });
  } catch (error) {
    console.error('Erreur getMe:', error);
    return res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
}

export async function updateProfile(req, res) {
  try {
    const token = extractToken(req);
    const payload = verifyToken(token);
    if (!payload) {
      return res.status(401).json({ error: 'Session invalide ou expirée.' });
    }

    const { nom, bio, avatarUrl } = req.body;
    const data = {};
    if (nom !== undefined && nom.trim()) data.nom = nom.trim();
    if (bio !== undefined) data.bio = bio.trim() || null;
    if (avatarUrl !== undefined) data.avatarUrl = avatarUrl.trim() || null;

    const user = await prisma.user.update({
      where: { id: payload.sub },
      data,
    });

    return res.json({ user: sanitizeUser(user) });
  } catch (error) {
    console.error('Erreur updateProfile:', error);
    return res.status(500).json({ error: 'Erreur lors de la mise à jour du profil', details: error.message });
  }
}
