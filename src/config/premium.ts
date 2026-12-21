export type PremiumPlanId = 'monthly' | 'lifetime';

export interface PremiumPlanConfig {
  id: PremiumPlanId;
  name: string;
  shortLabel: string;
  badge: string;
  amountInr: number;
  durationDays: number | null;
  durationMs: number | null;
  description: string;
}

export const PREMIUM_PLANS: Record<PremiumPlanId, PremiumPlanConfig> = {
  monthly: {
    id: 'monthly',
    name: '1 Month Pass',
    shortLabel: '1 Month',
    badge: '30 Days',
    amountInr: 20,
    durationDays: 30,
    durationMs: 30 * 24 * 60 * 60 * 1000,
    description: 'All 244 voices & unlimited cloud scripts for 30 days. Auto-locks back to Free after 1 month.',
  },
  lifetime: {
    id: 'lifetime',
    name: 'Lifetime Pro',
    shortLabel: 'Lifetime',
    badge: 'One-Time',
    amountInr: 99,
    durationDays: null,
    durationMs: null,
    description: 'All 244 voices & unlimited cloud scripts forever with a single one-time payment.',
  },
};

export const PREMIUM_CONFIG = {
  upiId: 'sudhanshuv135-1@okicici',
  payeeName: 'VoiceCraft Studio',
  amountInr: PREMIUM_PLANS.lifetime.amountInr,
  monthlyAmountInr: PREMIUM_PLANS.monthly.amountInr,
  monthlyDurationMs: PREMIUM_PLANS.monthly.durationMs as number,
  currency: 'INR',
  freeMaxBars: 2,
  freeMaxCloudSongs: 3,
  adminEmails: [
    'sudhanshuv135@gmail.com',
    'gamevibe.9533@gmail.com',
  ] as const,
} as const;

export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return PREMIUM_CONFIG.adminEmails.some((e) => e.toLowerCase() === normalized);
}

export function buildUpiPaymentLink(
  userEmail?: string | null,
  planId: PremiumPlanId = 'monthly'
): string {
  const plan = PREMIUM_PLANS[planId];
  const emailTag = userEmail ? userEmail.split('@')[0] : '';
  const planTag = planId === 'monthly' ? '1M' : 'Life';
  const note = emailTag
    ? `VoiceCraft ${planTag} ${emailTag}`.slice(0, 40)
    : `VoiceCraft ${planTag}`;
  const params = new URLSearchParams({
    pa: PREMIUM_CONFIG.upiId,
    pn: PREMIUM_CONFIG.payeeName,
    am: String(plan.amountInr),
    cu: PREMIUM_CONFIG.currency,
    tn: note,
  });
  return `upi://pay?${params.toString()}`;
}

export function isUserPremiumActive(
  isPremium: boolean,
  premiumPlan?: PremiumPlanId | null,
  premiumExpiresAtMs?: number | null,
  nowMs: number = Date.now()
): boolean {
  if (!isPremium) return false;
  if (premiumPlan === 'monthly') {
    return typeof premiumExpiresAtMs === 'number' && premiumExpiresAtMs > nowMs;
  }
  if (typeof premiumExpiresAtMs === 'number' && premiumExpiresAtMs > 0) {
    return premiumExpiresAtMs > nowMs;
  }
  return true;
}

export function isUserPremiumExpired(
  isPremium: boolean,
  premiumPlan?: PremiumPlanId | null,
  premiumExpiresAtMs?: number | null,
  nowMs: number = Date.now()
): boolean {
  return (
    isPremium &&
    premiumPlan === 'monthly' &&
    typeof premiumExpiresAtMs === 'number' &&
    premiumExpiresAtMs <= nowMs
  );
}

export function getDaysRemaining(
  expiresAtMs?: number | null,
  nowMs: number = Date.now()
): number {
  if (typeof expiresAtMs !== 'number' || expiresAtMs <= nowMs) return 0;
  return Math.max(1, Math.ceil((expiresAtMs - nowMs) / (24 * 60 * 60 * 1000)));
}
