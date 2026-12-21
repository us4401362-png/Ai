import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  PREMIUM_CONFIG,
  PREMIUM_PLANS,
  type PremiumPlanId,
} from '../config/premium';
import { db, handleFirestoreError, OperationType } from './firebase';
import type { DialogueLine, SpeechSpeed, VoiceMode, VoiceProject } from '../types';

export interface CloudUserProfile {
  uid: string;
  displayName: string;
  email: string;
  theme: 'dark' | 'light';
  isPremium: boolean;
  premiumPlan?: PremiumPlanId | null;
  premiumExpiresAtMs?: number | null;
  createdAtMs?: number;
  updatedAtMs?: number;
}

export type PremiumRequestStatus = 'pending' | 'approved' | 'rejected';

export interface PremiumRequestRecord {
  id: string;
  ownerId: string;
  email: string;
  displayName: string;
  amount: number;
  plan: PremiumPlanId;
  upiId: string;
  utr: string;
  status: PremiumRequestStatus;
  note?: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface AdminPremiumGrantResult {
  isPremium: boolean;
  premiumPlan: PremiumPlanId | null;
  premiumExpiresAtMs: number | null;
}

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128) || `voice-${Date.now()}`;
}

export async function ensureUserProfile(
  user: User,
  theme: 'dark' | 'light'
): Promise<CloudUserProfile> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data() as {
        displayName?: string;
        email?: string;
        theme?: string;
        isPremium?: boolean;
        premiumPlan?: string;
        premiumExpiresAt?: Timestamp;
        createdAt?: Timestamp;
        updatedAt?: Timestamp;
      };
      const isPremium = data.isPremium === true;
      const premiumPlan: PremiumPlanId | null =
        data.premiumPlan === 'monthly' || data.premiumPlan === 'lifetime'
          ? data.premiumPlan
          : isPremium
            ? 'lifetime'
            : null;
      const premiumExpiresAtMs = data.premiumExpiresAt?.toMillis?.() ?? null;
      return {
        uid: user.uid,
        displayName: (data.displayName || user.displayName || 'Creator').slice(0, 80),
        email: data.email || user.email || '',
        theme: data.theme === 'light' ? 'light' : 'dark',
        isPremium,
        premiumPlan,
        premiumExpiresAtMs,
        createdAtMs: data.createdAt?.toMillis?.() ?? 0,
        updatedAtMs: data.updatedAt?.toMillis?.() ?? 0,
      };
    }

    const displayName = (user.displayName || user.email?.split('@')[0] || 'Creator').slice(0, 80);
    const email = (user.email || '').slice(0, 254);

    await setDoc(ref, {
      uid: user.uid,
      displayName,
      email,
      theme,
      isPremium: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      uid: user.uid,
      displayName,
      email,
      theme,
      isPremium: false,
      premiumPlan: null,
      premiumExpiresAtMs: null,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserTheme(userId: string, theme: 'dark' | 'light'): Promise<void> {
  const path = `users/${userId}`;
  const ref = doc(db, 'users', userId);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) return;
    await updateDoc(ref, { theme, updatedAt: serverTimestamp() });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// Reuses the deployed /users/{uid}/songs/{id} schema so rules remain valid without drift
export async function saveVoiceProjectToCloud(
  userId: string,
  project: VoiceProject
): Promise<VoiceProject> {
  const safeId = sanitizeId(project.id);
  const path = `users/${userId}/songs/${safeId}`;
  const ref = doc(db, 'users', userId, 'songs', safeId);

  const safeTitle = (project.title.trim() || 'Untitled Script').slice(0, 80);
  const safeScript = (project.script || '').slice(0, 6000);
  const metaJson = JSON.stringify({
    app: 'voicecraft',
    mode: project.mode,
    voiceId: project.voiceId,
    speaker2VoiceId: project.speaker2VoiceId || 'ananya',
    languageCode: project.languageCode,
    styleId: project.styleId,
    speed: project.speed,
    dialogueLines: project.dialogueLines ?? [],
  }).slice(0, 24000);

  const basePayload = {
    title: safeTitle,
    genre: project.mode === 'dialogue' ? 'Dialogue' : 'Voiceover',
    bpm: 100,
    swing: 0,
    musicalKey: 'C',
    scale: 'major',
    synthPreset: 'warm_pad',
    bars: 1,
    lyrics: safeScript,
    songDataJson: metaJson,
    updatedAt: serverTimestamp(),
  };

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, basePayload);
    } else {
      await setDoc(ref, {
        ownerId: userId,
        ...basePayload,
        createdAt: serverTimestamp(),
      });
    }

    return {
      ...project,
      id: safeId,
      title: safeTitle,
      script: safeScript,
      updatedAtMs: Date.now(),
      source: 'cloud',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listVoiceProjectsFromCloud(userId: string): Promise<VoiceProject[]> {
  const path = `users/${userId}/songs`;
  try {
    const q = query(
      collection(db, 'users', userId, 'songs'),
      where('ownerId', '==', userId),
      limit(30)
    );
    const snap = await getDocs(q);
    const items: VoiceProject[] = [];

    for (const d of snap.docs) {
      const raw = d.data() as {
        title?: string;
        lyrics?: string;
        songDataJson?: string;
        updatedAt?: Timestamp;
      };
      try {
        const meta = JSON.parse(raw.songDataJson || '{}') as {
          app?: string;
          mode?: VoiceMode;
          voiceId?: string;
          speaker2VoiceId?: string;
          languageCode?: string;
          styleId?: string;
          speed?: SpeechSpeed;
          dialogueLines?: DialogueLine[];
        };
        if (meta.app !== 'voicecraft') continue;
        items.push({
          id: d.id,
          title: raw.title || 'Untitled Script',
          script: raw.lyrics || '',
          mode: meta.mode === 'dialogue' ? 'dialogue' : 'single',
          voiceId: meta.voiceId || 'ananya',
          speaker2VoiceId: meta.speaker2VoiceId || 'aarav',
          languageCode: meta.languageCode || 'hi-IN',
          styleId: meta.styleId || 'natural',
          speed: meta.speed === 'slow' || meta.speed === 'fast' ? meta.speed : 'normal',
          dialogueLines: Array.isArray(meta.dialogueLines) ? meta.dialogueLines : [],
          updatedAtMs: raw.updatedAt?.toMillis?.() ?? 0,
          source: 'cloud',
        });
      } catch {
        // skip malformed record
      }
    }

    return items.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteVoiceProjectFromCloud(userId: string, projectId: string): Promise<void> {
  const safeId = sanitizeId(projectId);
  const path = `users/${userId}/songs/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'songs', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Premium Request Helpers (User Side) ---

function normalizePlanFromDoc(raw: Record<string, unknown>): PremiumPlanId {
  if (raw.plan === 'monthly' || raw.plan === 'lifetime') return raw.plan;
  return Number(raw.amount) === PREMIUM_PLANS.monthly.amountInr ? 'monthly' : 'lifetime';
}

function mapRequestDoc(id: string, raw: Record<string, unknown>): PremiumRequestRecord {
  const createdAt = raw.createdAt as Timestamp | undefined;
  const updatedAt = raw.updatedAt as Timestamp | undefined;
  const plan = normalizePlanFromDoc(raw);
  const amount =
    typeof raw.amount === 'number' && Number.isFinite(raw.amount)
      ? raw.amount
      : PREMIUM_PLANS[plan].amountInr;
  return {
    id,
    ownerId: String(raw.ownerId || id),
    email: String(raw.email || ''),
    displayName: String(raw.displayName || 'Creator'),
    amount,
    plan,
    upiId: String(raw.upiId || PREMIUM_CONFIG.upiId),
    utr: String(raw.utr || ''),
    status: raw.status === 'approved' || raw.status === 'rejected' ? raw.status : 'pending',
    note: typeof raw.note === 'string' ? raw.note : undefined,
    createdAtMs: createdAt?.toMillis?.() ?? 0,
    updatedAtMs: updatedAt?.toMillis?.() ?? 0,
  };
}

export async function getMyPremiumRequest(userId: string): Promise<PremiumRequestRecord | null> {
  const path = `premiumRequests/${userId}`;
  try {
    const snap = await getDoc(doc(db, 'premiumRequests', userId));
    if (!snap.exists()) return null;
    return mapRequestDoc(snap.id, snap.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function submitPremiumRequest(
  user: User,
  utrRaw: string,
  noteRaw?: string,
  planId: PremiumPlanId = 'monthly'
): Promise<PremiumRequestRecord> {
  const path = `premiumRequests/${user.uid}`;
  const ref = doc(db, 'premiumRequests', user.uid);
  const utr = utrRaw.trim().slice(0, 40);
  const note = (noteRaw || '').trim().slice(0, 200);
  const displayName = (user.displayName || user.email?.split('@')[0] || 'Creator').slice(0, 80);
  const email = (user.email || '').slice(0, 254);
  const plan = PREMIUM_PLANS[planId];

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      const existingData = existing.data() as Record<string, unknown>;
      const currentStatus = existingData.status;
      const existingPlan = normalizePlanFromDoc(existingData);
      const canResubmit =
        currentStatus === 'rejected' ||
        (currentStatus === 'approved' && existingPlan === 'monthly');
      if (canResubmit) {
        await updateDoc(ref, {
          utr,
          note,
          displayName,
          amount: plan.amountInr,
          plan: plan.id,
          status: 'pending',
          updatedAt: serverTimestamp(),
        });
      } else {
        throw new Error('Your payment request is already submitted.');
      }
    } else {
      await setDoc(ref, {
        ownerId: user.uid,
        email,
        displayName,
        amount: plan.amountInr,
        plan: plan.id,
        upiId: PREMIUM_CONFIG.upiId,
        utr,
        note,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    return {
      id: user.uid,
      ownerId: user.uid,
      email,
      displayName,
      amount: plan.amountInr,
      plan: plan.id,
      upiId: PREMIUM_CONFIG.upiId,
      utr,
      note,
      status: 'pending',
      createdAtMs: Date.now(),
      updatedAtMs: Date.now(),
    };
  } catch (error) {
    if (error instanceof Error && error.message.includes('already submitted')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- Admin Helpers (Owner Gmail Only) ---

export async function adminListAllUsers(): Promise<CloudUserProfile[]> {
  const path = 'users';
  try {
    const q = query(collection(db, 'users'), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const raw = d.data() as {
          uid?: string;
          displayName?: string;
          email?: string;
          theme?: string;
          isPremium?: boolean;
          premiumPlan?: string;
          premiumExpiresAt?: Timestamp;
          createdAt?: Timestamp;
          updatedAt?: Timestamp;
        };
        const isPremium = raw.isPremium === true;
        const premiumPlan: PremiumPlanId | null =
          raw.premiumPlan === 'monthly' || raw.premiumPlan === 'lifetime'
            ? raw.premiumPlan
            : isPremium
              ? 'lifetime'
              : null;
        return {
          uid: raw.uid || d.id,
          displayName: raw.displayName || 'Creator',
          email: raw.email || '',
          theme: raw.theme === 'light' ? 'light' : 'dark',
          isPremium,
          premiumPlan,
          premiumExpiresAtMs: raw.premiumExpiresAt?.toMillis?.() ?? null,
          createdAtMs: raw.createdAt?.toMillis?.() ?? 0,
          updatedAtMs: raw.updatedAt?.toMillis?.() ?? 0,
        } satisfies CloudUserProfile;
      })
      .sort((a, b) => (b.updatedAtMs ?? 0) - (a.updatedAtMs ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminListPremiumRequests(): Promise<PremiumRequestRecord[]> {
  const path = 'premiumRequests';
  try {
    const q = query(collection(db, 'premiumRequests'), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapRequestDoc(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => b.updatedAtMs - a.updatedAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminSetUserPremium(
  userId: string,
  mode: 'monthly' | 'lifetime' | 'free'
): Promise<AdminPremiumGrantResult> {
  const path = `users/${userId}`;
  try {
    if (mode === 'monthly') {
      const expiresAtMs = Date.now() + PREMIUM_CONFIG.monthlyDurationMs;
      await updateDoc(doc(db, 'users', userId), {
        isPremium: true,
        premiumPlan: 'monthly',
        premiumExpiresAt: Timestamp.fromMillis(expiresAtMs),
        premiumUpdatedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return {
        isPremium: true,
        premiumPlan: 'monthly',
        premiumExpiresAtMs: expiresAtMs,
      };
    }

    if (mode === 'lifetime') {
      await updateDoc(doc(db, 'users', userId), {
        isPremium: true,
        premiumPlan: 'lifetime',
        premiumExpiresAt: deleteField(),
        premiumUpdatedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return {
        isPremium: true,
        premiumPlan: 'lifetime',
        premiumExpiresAtMs: null,
      };
    }

    await updateDoc(doc(db, 'users', userId), {
      isPremium: false,
      premiumPlan: deleteField(),
      premiumExpiresAt: deleteField(),
      premiumUpdatedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      isPremium: false,
      premiumPlan: null,
      premiumExpiresAtMs: null,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminUpdatePremiumRequestStatus(
  requestId: string,
  status: PremiumRequestStatus,
  plan: PremiumPlanId,
  note?: string
): Promise<AdminPremiumGrantResult> {
  const path = `premiumRequests/${requestId}`;
  try {
    await updateDoc(doc(db, 'premiumRequests', requestId), {
      status,
      ...(note !== undefined ? { note: note.slice(0, 200) } : {}),
      updatedAt: serverTimestamp(),
    });
    return await adminSetUserPremium(requestId, status === 'approved' ? plan : 'free');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminDeletePremiumRequest(requestId: string): Promise<void> {
  const path = `premiumRequests/${requestId}`;
  try {
    await deleteDoc(doc(db, 'premiumRequests', requestId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
