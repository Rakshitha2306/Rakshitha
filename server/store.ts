import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { StudentWorkspace } from '../src/types/career.ts';
import {
  createFreshStudentWorkspace,
  createHackathonDemoWorkspace,
} from './demoData.ts';

interface StoredUser {
  id: string;
  email: string;
  passwordHash: string;
  salt: string;
  workspace: StudentWorkspace;
}

interface StoreData {
  users: Record<string, StoredUser>;
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const STORE_PATH = path.resolve(DATA_DIR, 'careercompass.json');

if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid store path configuration');
}

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const DEMO_ID = 'demo-aarav-sharma';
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

  if (!memoryStore.users[DEMO_ID]) {
    const demo = createHackathonDemoWorkspace();
    memoryStore.users[DEMO_ID] = {
      id: DEMO_ID,
      email: demo.email,
      passwordHash: '',
      salt: '',
      workspace: demo,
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

    const decoded = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf-8')
    ) as { uid?: string; exp?: number };
    if (!decoded.uid || !decoded.exp || decoded.exp < Date.now()) {
      return null;
    }
    return decoded.uid;
  } catch {
    return null;
  }
}

export async function registerStudent(
  fullName: string,
  email: string,
  password: string
): Promise<{ token: string; workspace: StudentWorkspace }> {
  const store = await ensureStoreLoaded();
  const normalized = email.trim().toLowerCase();
  const duplicate = Object.values(store.users).find(
    (u) => u.email.toLowerCase() === normalized
  );
  if (duplicate) {
    throw new Error('An account with this email already exists.');
  }

  const id = `stu_${crypto.randomUUID()}`;
  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = hashPassword(password, salt);
  const workspace = createFreshStudentWorkspace(id, fullName.trim(), normalized);

  store.users[id] = {
    id,
    email: normalized,
    passwordHash,
    salt,
    workspace,
  };
  await persistStore();
  return { token: signToken(id), workspace };
}

export async function loginStudent(
  email: string,
  password: string
): Promise<{ token: string; workspace: StudentWorkspace }> {
  const store = await ensureStoreLoaded();
  const normalized = email.trim().toLowerCase();
  const user = Object.values(store.users).find(
    (u) => !u.workspace.isDemo && u.email.toLowerCase() === normalized
  );
  if (!user || !user.passwordHash || !user.salt) {
    throw new Error('Invalid email or password.');
  }
  const candidate = hashPassword(password, user.salt);
  const hashBuf = Buffer.from(user.passwordHash, 'hex');
  const candBuf = Buffer.from(candidate, 'hex');
  if (
    hashBuf.length !== candBuf.length ||
    !crypto.timingSafeEqual(hashBuf, candBuf)
  ) {
    throw new Error('Invalid email or password.');
  }
  return {
    token: signToken(user.id),
    workspace: normalizeWorkspace(user.workspace),
  };
}

export async function createDemoSession(): Promise<{
  token: string;
  workspace: StudentWorkspace;
}> {
  const store = await ensureStoreLoaded();
  if (!store.users[DEMO_ID]) {
    const demo = createHackathonDemoWorkspace();
    store.users[DEMO_ID] = {
      id: DEMO_ID,
      email: demo.email,
      passwordHash: '',
      salt: '',
      workspace: demo,
    };
    await persistStore();
  }
  return {
    token: signToken(DEMO_ID),
    workspace: normalizeWorkspace(store.users[DEMO_ID].workspace),
  };
}

export async function resetDemoWorkspace(): Promise<StudentWorkspace> {
  const store = await ensureStoreLoaded();
  const demo = createHackathonDemoWorkspace();
  store.users[DEMO_ID] = {
    id: DEMO_ID,
    email: demo.email,
    passwordHash: '',
    salt: '',
    workspace: demo,
  };
  await persistStore();
  return normalizeWorkspace(demo);
}

function normalizeWorkspace(ws: StudentWorkspace): StudentWorkspace {
  return {
    ...ws,
    accessibility: ws.accessibility ?? {
      highContrast: false,
      largeText: false,
      reducedMotion: false,
      learningFormat: 'All Formats',
      workplacePreference: 'Flexible / Standard',
    },
    assessmentHistory: Array.isArray(ws.assessmentHistory) ? ws.assessmentHistory : [],
    learningProgress: ws.learningProgress ?? {},
    latestResumeAnalysis: ws.latestResumeAnalysis ?? null,
    interviewSessions: Array.isArray(ws.interviewSessions) ? ws.interviewSessions : [],
    latestIntelligenceBrief: ws.latestIntelligenceBrief ?? null,
    roadmaps: Array.isArray(ws.roadmaps)
      ? ws.roadmaps.map((rm) => ({
          ...rm,
          tasks: Array.isArray(rm.tasks)
            ? rm.tasks.map((t, idx) => ({
                ...t,
                horizon:
                  t.horizon ||
                  (idx < 2 ? '0-3 months' : idx < 4 ? '3-12 months' : '1-5 years'),
              }))
            : [],
        }))
      : [],
  };
}

export async function getStudentWorkspace(
  userId: string
): Promise<StudentWorkspace | null> {
  const store = await ensureStoreLoaded();
  const ws = store.users[userId]?.workspace;
  return ws ? normalizeWorkspace(ws) : null;
}

export async function updateStudentWorkspace(
  userId: string,
  updater: (current: StudentWorkspace) => StudentWorkspace
): Promise<StudentWorkspace> {
  const store = await ensureStoreLoaded();
  const record = store.users[userId];
  if (!record) {
    throw new Error('Student workspace not found.');
  }
  const updated = updater(normalizeWorkspace(record.workspace));
  updated.id = record.id;
  updated.email = record.email;
  updated.updatedAt = new Date().toISOString();
  record.workspace = updated;
  await persistStore();
  return updated;
}
