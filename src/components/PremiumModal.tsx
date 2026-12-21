import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { QRCodeSVG } from 'qrcode.react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Crown,
  ExternalLink,
  Loader2,
  LogIn,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';
import {
  buildUpiPaymentLink,
  getDaysRemaining,
  PREMIUM_CONFIG,
  PREMIUM_PLANS,
  type PremiumPlanId,
} from '../config/premium';
import type { PremiumRequestRecord } from '../lib/firestoreSync';

interface PremiumModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  isPremium: boolean;
  premiumPlan: PremiumPlanId | null;
  premiumExpiresAtMs: number | null;
  premiumExpired: boolean;
  request: PremiumRequestRecord | null;
  onSignIn: () => void;
  onSubmitPayment: (utr: string, note: string, planId: PremiumPlanId) => Promise<void>;
  onRefreshStatus: () => Promise<void>;
}

function formatExpiryDate(ms?: number | null): string {
  if (!ms) return '';
  try {
    return new Date(ms).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

export function PremiumModal({
  isOpen,
  onClose,
  user,
  isPremium,
  premiumPlan,
  premiumExpiresAtMs,
  premiumExpired,
  request,
  onSignIn,
  onSubmitPayment,
  onRefreshStatus,
}: PremiumModalProps) {
  const [selectedPlan, setSelectedPlan] = useState<PremiumPlanId>('monthly');
  const [showUpgradeForm, setShowUpgradeForm] = useState(false);
  const [utr, setUtr] = useState('');
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setShowUpgradeForm(false);
    if (request?.status === 'rejected') {
      setSelectedPlan(request.plan || 'monthly');
      setUtr(request.utr || '');
      setNote(request.note || '');
    } else if (isPremium && premiumPlan === 'monthly') {
      setSelectedPlan('lifetime');
    } else {
      setSelectedPlan('monthly');
    }
  }, [isOpen, request, isPremium, premiumPlan]);

  if (!isOpen) return null;

  const activePlan = PREMIUM_PLANS[selectedPlan];
  const upiLink = buildUpiPaymentLink(user?.email, selectedPlan);
  const daysLeft = getDaysRemaining(premiumExpiresAtMs);
  const isActiveMonthly = isPremium && premiumPlan === 'monthly';
  const showActiveBanner = isPremium && !showUpgradeForm && request?.status !== 'pending';

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(PREMIUM_CONFIG.upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedUtr = utr.trim();
    if (cleanedUtr.length < 6) {
      setError('Please enter a valid UPI Transaction / UTR number (minimum 6 characters).');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSubmitPayment(cleanedUtr, note.trim(), selectedPlan);
      setUtr('');
      setNote('');
      setShowUpgradeForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit payment request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await onRefreshStatus();
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="VoiceCraft Studio Premium"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto glass-panel rounded-2xl border border-amber-500/30 p-5 sm:p-7 space-y-5 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close premium dialog"
          className="absolute top-4 right-4 w-9 h-9 rounded-xl bg-black/5 dark:bg-white/10 text-zinc-600 dark:text-zinc-300 hover:bg-black/10 dark:hover:bg-white/20 flex items-center justify-center cursor-pointer transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="flex items-start gap-3.5 pr-10">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/25 shrink-0">
            <Crown className="w-5 h-5 text-zinc-950" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111318] dark:text-white font-[var(--font-display)]">
              VoiceCraft <span className="text-amber-600 dark:text-amber-400">Premium</span>
            </h2>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-0.5">
              Choose <strong className="text-[#111318] dark:text-white">₹20 / 1 Month</strong> (auto-expires after 30 days) or <strong className="text-[#111318] dark:text-white">₹99 Lifetime</strong> to unlock all 244 voices &amp; unlimited cloud scripts.
            </p>
          </div>
        </div>

        {/* Expired Notice */}
        {premiumExpired && !isPremium && (
          <div className="rounded-xl p-3 bg-amber-500/12 border border-amber-500/40 flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-200">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
            <span>
              Your ₹20 1-Month Pass has expired and your account is back on the Free plan. Renew for 30 days or upgrade to Lifetime below.
            </span>
          </div>
        )}

        {/* Plan Comparison / Selector */}
        {!showActiveBanner && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {(['monthly', 'lifetime'] as const).map((planId) => {
              const plan = PREMIUM_PLANS[planId];
              const isSelected = selectedPlan === planId;
              return (
                <button
                  key={planId}
                  type="button"
                  onClick={() => setSelectedPlan(planId)}
                  className={`text-left rounded-xl p-4 border transition-all cursor-pointer space-y-2 ${
                    isSelected
                      ? 'bg-amber-500/12 border-amber-500 ring-2 ring-amber-500/35'
                      : 'bg-black/[0.03] dark:bg-white/[0.03] border-black/10 dark:border-white/10 hover:border-amber-500/45'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-sm text-[#111318] dark:text-white">
                        {plan.name}
                      </div>
                      <div className="text-[11px] font-medium text-amber-700 dark:text-amber-400">
                        {plan.badge}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-2xl font-bold text-[#111318] dark:text-white leading-none">
                        ₹{plan.amountInr}
                      </div>
                      <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-1">
                        {planId === 'monthly' ? 'per 30 days' : 'one-time'}
                      </div>
                    </div>
                  </div>
                  <ul className="space-y-1 text-zinc-700 dark:text-zinc-300 pt-1">
                    <li className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>All 244 voices incl. 6 Studio Pro</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>Unlimited cloud saved scripts</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>
                        {planId === 'monthly'
                          ? 'Auto-locks to Free after 1 month'
                          : 'Never expires — lifetime access'}
                      </span>
                    </li>
                  </ul>
                </button>
              );
            })}
          </div>
        )}

        {/* Free tier quick note */}
        {!showActiveBanner && (
          <div className="text-[11px] text-zinc-500 dark:text-zinc-400 flex flex-wrap items-center justify-between gap-2 px-1">
            <span>
              Free plan includes 238 voices, 10 languages, 23 modes &amp; {PREMIUM_CONFIG.freeMaxCloudSongs} cloud scripts.
            </span>
          </div>
        )}

        {/* Already Premium State */}
        {showActiveBanner ? (
          <div className="rounded-2xl p-6 bg-emerald-500/10 border border-emerald-500/35 text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
            <div className="space-y-1">
              <div className="text-lg font-bold text-emerald-800 dark:text-emerald-200">
                {isActiveMonthly ? '1 Month Pass Active!' : 'Lifetime Pro Active!'}
              </div>
              <p className="text-xs sm:text-sm text-emerald-700/90 dark:text-emerald-300/90">
                {isActiveMonthly && premiumExpiresAtMs ? (
                  <>
                    Full access unlocked for <strong>{user?.email}</strong>. Expires on{' '}
                    <strong className="font-mono">{formatExpiryDate(premiumExpiresAtMs)}</strong> ({daysLeft}{' '}
                    {daysLeft === 1 ? 'day' : 'days'} left), then auto-switches back to Free.
                  </>
                ) : (
                  <>
                    Your account (<strong>{user?.email}</strong>) has lifetime access to all 244 voices and unlimited cloud scripts.
                  </>
                )}
              </p>
            </div>
            {isActiveMonthly && (
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPlan('monthly');
                    setShowUpgradeForm(true);
                  }}
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-500/20 cursor-pointer"
                >
                  Renew 1 Month (₹20)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPlan('lifetime');
                    setShowUpgradeForm(true);
                  }}
                  className="btn-brand-gradient px-3.5 py-2 rounded-lg text-xs font-bold text-zinc-950 cursor-pointer"
                >
                  Upgrade to Lifetime (₹99)
                </button>
              </div>
            )}
          </div>
        ) : !user ? (
          /* Require Sign-In so Gmail ID is linked */
          <div className="rounded-2xl p-5 bg-black/[0.03] dark:bg-white/[0.04] border border-black/10 dark:border-white/10 text-center space-y-3">
            <p className="text-sm font-semibold text-[#111318] dark:text-white">
              First, sign in with your Gmail account
            </p>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 max-w-md mx-auto">
              Signing in connects your ₹{activePlan.amountInr} {activePlan.name} payment to your Gmail ID so the admin can approve and unlock Premium on your account.
            </p>
            <button
              type="button"
              onClick={onSignIn}
              className="btn-brand-gradient inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-zinc-950 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign in with Google</span>
            </button>
          </div>
        ) : request?.status === 'pending' ? (
          /* Pending Verification */
          <div className="rounded-2xl p-5 bg-amber-500/10 border border-amber-500/40 space-y-3">
            <div className="flex items-start gap-3">
              <Clock className="w-6 h-6 text-amber-500 shrink-0 mt-0.5" />
              <div className="space-y-1 flex-1 min-w-0">
                <div className="text-base font-bold text-amber-900 dark:text-amber-200">
                  Payment Verification Pending
                </div>
                <p className="text-xs text-amber-800/90 dark:text-amber-200/80">
                  We received your <strong>₹{request.amount} ({request.plan === 'monthly' ? '1 Month Pass' : 'Lifetime Pro'})</strong> UPI request. As soon as the admin approves it, Premium will unlock automatically for <strong>{user.email}</strong>.
                </p>
                <div className="text-xs font-mono bg-white/70 dark:bg-black/30 rounded-lg px-3 py-2 text-zinc-800 dark:text-zinc-100">
                  UTR / Ref ID: <strong>{request.utr}</strong>
                </div>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleRefresh}
                disabled={refreshing}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-amber-500/40 bg-amber-500/15 text-amber-900 dark:text-amber-200 hover:bg-amber-500/25 cursor-pointer disabled:opacity-60"
              >
                {refreshing && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Check Approval Status</span>
              </button>
            </div>
          </div>
        ) : (
          /* Payment QR + UTR Form */
          <div className="space-y-4">
            {request?.status === 'rejected' && (
              <div className="rounded-xl p-3 bg-rose-500/10 border border-rose-500/35 flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-300">
                <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Your previous payment request was not approved{request.note ? `: "${request.note}"` : '.'} Please verify your UTR number and resubmit.
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center rounded-2xl p-4 bg-white/80 dark:bg-[#111114] border border-black/10 dark:border-white/10">
              {/* Scannable QR */}
              <div className="md:col-span-5 flex flex-col items-center gap-2">
                <div className="p-3 bg-white rounded-2xl shadow-md">
                  <QRCodeSVG
                    value={upiLink}
                    size={152}
                    level="M"
                    includeMargin={false}
                  />
                </div>
                <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 text-center">
                  Scan with GPay, PhonePe, Paytm or any UPI app
                </span>
              </div>

              {/* UPI Details */}
              <div className="md:col-span-7 space-y-3">
                <div className="space-y-0.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Pay Exactly ({activePlan.name})
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-[#111318] dark:text-white font-mono">
                      ₹{activePlan.amountInr}
                    </span>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">
                      {activePlan.id === 'monthly' ? 'Valid 30 days' : 'Lifetime access'}
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    UPI ID
                  </div>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 px-3 py-2 rounded-xl bg-black/[0.05] dark:bg-white/10 text-xs sm:text-sm font-mono font-bold text-[#111318] dark:text-amber-300 truncate">
                      {PREMIUM_CONFIG.upiId}
                    </code>
                    <button
                      type="button"
                      onClick={handleCopyUpi}
                      className="px-3 py-2 rounded-xl text-xs font-semibold border border-black/15 dark:border-white/20 bg-white dark:bg-white/5 text-zinc-800 dark:text-white hover:bg-black/5 dark:hover:bg-white/15 inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>

                <a
                  href={upiLink}
                  className="btn-brand-gradient w-full py-2.5 rounded-xl text-xs sm:text-sm font-bold text-zinc-950 inline-flex items-center justify-center gap-2"
                >
                  <span>Open UPI App to Pay ₹{activePlan.amountInr}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <div className="text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span className="truncate">
                    Linking to Gmail: <strong className="text-zinc-800 dark:text-zinc-200">{user.email}</strong>
                  </span>
                </div>
              </div>
            </div>

            {/* Submit UTR Proof Form */}
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-200 mb-1">
                    UTR / UPI Transaction ID *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={6}
                    maxLength={40}
                    value={utr}
                    onChange={(e) => setUtr(e.target.value)}
                    placeholder="e.g. 435612345678"
                    className="w-full h-10 px-3 rounded-xl text-sm font-mono bg-white dark:bg-[#111114] border border-black/15 dark:border-white/15 text-[#111318] dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-200 mb-1">
                    Payer Name / Note (optional)
                  </label>
                  <input
                    type="text"
                    maxLength={200}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Name on UPI account"
                    className="w-full h-10 px-3 rounded-xl text-sm bg-white dark:bg-[#111114] border border-black/15 dark:border-white/15 text-[#111318] dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              {error && (
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>
              )}

              <div className="flex items-center gap-2">
                {isActiveMonthly && showUpgradeForm && (
                  <button
                    type="button"
                    onClick={() => setShowUpgradeForm(false)}
                    className="px-4 h-11 rounded-xl text-xs font-semibold border border-black/15 dark:border-white/15 text-zinc-700 dark:text-zinc-300 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer shrink-0"
                  >
                    Back
                  </button>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-download-green flex-1 h-11 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>
                    {submitting
                      ? 'Submitting Request...'
                      : `I Have Paid ₹${activePlan.amountInr} (${activePlan.shortLabel}) — Request Approval`}
                  </span>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
