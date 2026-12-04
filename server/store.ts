import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { UserProfile } from '../src/types/career.ts';
import { createDemoProfile, createFreshUserProfile } from './demoData.ts';

interface StoredUserRecord {
  id: string;
  email: string;
  passwordHash: string;
  salt: string;
  profile: UserProfile;
}

interface StoreData {
  users: Record<string, StoredUserRecord>;
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const STORE_PATH = path.resolve(DATA_DIR, 'career-clarity.json');

// Verify path confinement
if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid store path configuration');
}

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

let memoryStore: StoreData | null = null;
let writeQueue: Promise<void> = Promise.resolve();

async function ensureStoreLoaded(): Promise<StoreData> {
  if (memoryStore) return memoryStore;
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const raw = await fs.readFile(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as StoreData;
    if (parsed && typeof parsed === 'object' && parsed.users) {
      memoryStore = parsed;
    } else {
      memoryStore = { users: {} };
    }
  } catch {
    memoryStore = { users: {} };
  }

  // Ensure demo account always exists cleanly
  const demoId = 'demo-maya-lin';
  if (!memoryStore.users[demoId]) {
    const demoProfile = createDemoProfile();
    memoryStore.users[demoId] = {
      id: demoId,
      email: demoProfile.email,
      passwordHash: '',
      salt: '',
      profile: demoProfile,
    };
    await persistStore();
  }
  return memoryStore;
}

async function persistStore(): Promise<void> {
  if (!memoryStore) return;
  const snapshot = JSON.stringify(memoryStore, null, 2);
  writeQueue = writeQueue.then(async () => {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tmpPath = `${STORE_PATH}.tmp`;
    await fs.writeFile(tmpPath, snapshot, 'utf-8');
    await fs.rename(tmpPath, STORE_PATH);
  });
  await writeQueue;
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function signToken(userId: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      uid: userId,
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyToken(token: string): string | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [payload, sig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', SESSION_SECRET)
      .update(payload)
      .digest('base64url');
    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length) return null;
    if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as {
      uid?: string;
      exp?: number;
    };
    if (!decoded.uid || !decoded.exp || decoded.exp < Date.now()) {
      return null;
    }
    return decoded.uid;
  } catch {
    return null;
  }
}

export async function registerUser(
  name: string,
  email: string,
  password: string
): Promise<{ token: string; profile: UserProfile }> {
  const store = await ensureStoreLoaded();
  const normalizedEmail = email.trim().toLowerCase();
  const existing = Object.values(store.users).find(
    (u) => u.email.toLowerCase() === normalizedEmail
  );
  if (existing) {
    throw new Error('An account with this email already exists.');
  }

  const id = `usr_${crypto.randomUUID()}`;
  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = hashPassword(password, salt);
  const profile = createFreshUserProfile(id, name.trim(), normalizedEmail);

  store.users[id] = {
    id,
    email: normalizedEmail,
    passwordHash,
    salt,
    profile,
  };
  await persistStore();
  return { token: signToken(id), profile };
}

export async function loginUser(
  email: string,
  password: string
): Promise<{ token: string; profile: UserProfile }> {
  const store = await ensureStoreLoaded();
  const normalizedEmail = email.trim().toLowerCase();
  const user = Object.values(store.users).find(
    (u) => !u.profile.isDemo && u.email.toLowerCase() === normalizedEmail
  );
  if (!user || !user.passwordHash || !user.salt) {
    throw new Error('Invalid email or password.');
  }
  const candidateHash = hashPassword(password, user.salt);
  const hashBuf = Buffer.from(user.passwordHash, 'hex');
  const candidateBuf = Buffer.from(candidateHash, 'hex');
  if (
    hashBuf.length !== candidateBuf.length ||
    !crypto.timingSafeEqual(hashBuf, candidateBuf)
  ) {
    throw new Error('Invalid email or password.');
  }
  return { token: signToken(user.id), profile: user.profile };
}

export async function createDemoSession(): Promise<{
  token: string;
  profile: UserProfile;
}> {
  const store = await ensureStoreLoaded();
  const demoId = 'demo-maya-lin';
  if (!store.users[demoId]) {
    const demoProfile = createDemoProfile();
    store.users[demoId] = {
      id: demoId,
      email: demoProfile.email,
      passwordHash: '',
      salt: '',
      profile: demoProfile,
    };
    await persistStore();
  }
  return { token: signToken(demoId), profile: store.users[demoId].profile };
}

export async function resetDemoProfile(): Promise<UserProfile> {
  const store = await ensureStoreLoaded();
  const demoProfile = createDemoProfile();
  store.users['demo-maya-lin'] = {
    id: 'demo-maya-lin',
    email: demoProfile.email,
    passwordHash: '',
    salt: '',
    profile: demoProfile,
  };
  await persistStore();
  return demoProfile;
}

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  const store = await ensureStoreLoaded();
  return store.users[userId]?.profile ?? null;
}

export async function saveUserProfile(
  userId: string,
  updater: (current: UserProfile) => UserProfile
): Promise<UserProfile> {
  const store = await ensureStoreLoaded();
  const record = store.users[userId];
  if (!record) {
    throw new Error('User workspace not found.');
  }
  const updated = updater(record.profile);
  updated.id = record.id;
  updated.email = record.email;
  updated.updatedAt = new Date().toISOString();
  record.profile = updated;
  await persistStore();
  return updated;
}
