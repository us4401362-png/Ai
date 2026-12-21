export const PREMIUM_CONFIG = {
  upiId: 'sudhanshuv135-1@okicici',
  payeeName: 'VoiceCraft Studio',
  amountInr: 99,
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

export function buildUpiPaymentLink(userEmail?: string | null): string {
  const note = userEmail
    ? `VoiceCraft Premium ${userEmail.split('@')[0]}`.slice(0, 40)
    : 'VoiceCraft Premium';
  const params = new URLSearchParams({
    pa: PREMIUM_CONFIG.upiId,
    pn: PREMIUM_CONFIG.payeeName,
    am: String(PREMIUM_CONFIG.amountInr),
    cu: PREMIUM_CONFIG.currency,
    tn: note,
  });
  return `upi://pay?${params.toString()}`;
}
