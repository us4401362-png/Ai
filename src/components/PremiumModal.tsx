import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { QRCodeSVG } from 'qrcode.react';
import {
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
import { buildUpiPaymentLink, PREMIUM_CONFIG } from '../config/premium';
import type { PremiumRequestRecord } from '../lib/firestoreSync';

interface PremiumModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  isPremium: boolean;
  request: PremiumRequestRecord | null;
  onSignIn: () => void;
  onSubmitPayment: (utr: string, note: string) => Promise<void>;
  onRefreshStatus: () => Promise<void>;
}

export function PremiumModal({
  isOpen,
  onClose,
  user,
  isPremium,
  request,
  onSignIn,
  onSubmitPayment,
  onRefreshStatus,
}: PremiumModalProps) {
  const [utr, setUtr] = useState('');
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    if (request?.status === 'rejected') {
      setUtr(request.utr || '');
      setNote(request.note || '');
    }
  }, [isOpen, request]);

  if (!isOpen) return null;

  const upiLink = buildUpiPaymentLink(user?.email);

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
      await onSubmitPayment(cleanedUtr, note.trim());
      setUtr('');
      setNote('');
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="VoiceCraft Studio Premium"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto glass-panel rounded-2xl border border-violet-400/30 p-5 sm:p-7 space-y-5 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close premium dialog"
          className="absolute top-4 right-4 w-9 h-9 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/20 flex items-center justify-center cursor-pointer transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="flex items-start gap-3.5 pr-10">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 via-orange-500 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-amber-500/30 shrink-0">
            <Crown className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              VoiceCraft <span className="hero-gradient-text">Premium</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
              One-time <strong className="text-slate-900 dark:text-white">₹{PREMIUM_CONFIG.amountInr}</strong> UPI payment — unlock all 22 voices (including Pro Deep, Emotional & Studio voices) & unlimited cloud scripts.
            </p>
          </div>
        </div>

        {/* Free vs Premium Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl p-3.5 bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 space-y-1.5">
            <div className="font-bold text-slate-700 dark:text-slate-200">Free Plan</div>
            <ul className="space-y-1 text-slate-600 dark:text-slate-400">
              <li>• 16 voices: Male, Female, Kids, Elder, Deep & Funny</li>
              <li>• 10 languages & 14 emotion styles</li>
              <li>• Dual-speaker Dialogue & WAV download</li>
              <li>• Up to {PREMIUM_CONFIG.freeMaxCloudSongs} cloud saved scripts</li>
            </ul>
          </div>
          <div className="rounded-xl p-3.5 bg-gradient-to-br from-violet-500/15 via-fuchsia-500/10 to-sky-500/15 border border-violet-400/40 space-y-1.5">
            <div className="font-bold text-violet-800 dark:text-amber-300 flex items-center justify-between">
              <span>Premium Plan</span>
              <span className="font-mono text-sm">₹{PREMIUM_CONFIG.amountInr}</span>
            </div>
            <ul className="space-y-1 text-slate-700 dark:text-slate-200">
              <li className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>Unlock Pro voices: Diya, Neha, Arjun, Dev, Zoya & Shaurya</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>Unlimited cloud saved voiceover scripts</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>Priority AI script writer & podcast mode</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>Verified Premium badge on your account</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Already Premium State */}
        {isPremium ? (
          <div className="rounded-2xl p-5 bg-emerald-500/10 border border-emerald-500/35 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
            <div className="text-lg font-bold text-emerald-800 dark:text-emerald-200">
              Premium Active!
            </div>
            <p className="text-xs sm:text-sm text-emerald-700/90 dark:text-emerald-300/90">
              Your account ({user?.email}) has full access to all Premium features.
            </p>
          </div>
        ) : !user ? (
          /* Require Sign-In so Gmail ID is linked */
          <div className="rounded-2xl p-5 bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200 dark:border-indigo-400/25 text-center space-y-3">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              First, sign in with your Gmail account
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Signing in connects your ₹99 UPI payment request to your Gmail ID so the admin can approve and activate Premium on your account.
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
          <div className="rounded-2xl p-5 bg-amber-500/10 border border-amber-400/40 space-y-3">
            <div className="flex items-start gap-3">
              <Clock className="w-6 h-6 text-amber-500 shrink-0 mt-0.5" />
              <div className="space-y-1 flex-1 min-w-0">
                <div className="text-base font-bold text-amber-900 dark:text-amber-200">
                  Payment Verification Pending
                </div>
                <p className="text-xs text-amber-800/90 dark:text-amber-200/80">
                  We received your ₹{request.amount} UPI request. As soon as the admin approves it, Premium will unlock automatically for <strong>{user.email}</strong>.
                </p>
                <div className="text-xs font-mono bg-white/60 dark:bg-black/25 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100">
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

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center rounded-2xl p-4 bg-white/80 dark:bg-[#080d24]/85 border border-slate-200 dark:border-indigo-400/25">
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
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 text-center">
                  Scan with GPay, PhonePe, Paytm or any UPI app
                </span>
              </div>

              {/* UPI Details */}
              <div className="md:col-span-7 space-y-3">
                <div className="space-y-1">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Pay Exactly
                  </div>
                  <div className="text-2xl font-extrabold text-slate-900 dark:text-white font-mono">
                    ₹{PREMIUM_CONFIG.amountInr}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    UPI ID
                  </div>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/10 text-xs sm:text-sm font-mono font-bold text-slate-900 dark:text-sky-300 truncate">
                      {PREMIUM_CONFIG.upiId}
                    </code>
                    <button
                      type="button"
                      onClick={handleCopyUpi}
                      className="px-3 py-2 rounded-xl text-xs font-semibold border border-slate-300 dark:border-white/20 bg-white dark:bg-white/5 text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-white/15 inline-flex items-center gap-1.5 cursor-pointer shrink-0"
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
                  <span>Open UPI App to Pay ₹{PREMIUM_CONFIG.amountInr}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span className="truncate">Linking to Gmail: <strong className="text-slate-700 dark:text-slate-200">{user.email}</strong></span>
                </div>
              </div>
            </div>

            {/* Submit UTR Proof Form */}
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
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
                    className="w-full h-10 px-3 rounded-xl text-sm font-mono bg-white dark:bg-[#0d1433] border border-slate-300 dark:border-indigo-400/25 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    Payer Name / Note (optional)
                  </label>
                  <input
                    type="text"
                    maxLength={200}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Name on UPI account"
                    className="w-full h-10 px-3 rounded-xl text-sm bg-white dark:bg-[#0d1433] border border-slate-300 dark:border-indigo-400/25 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                  />
                </div>
              </div>

              {error && (
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn-download-green w-full h-11 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{submitting ? 'Submitting Request...' : 'I Have Paid ₹99 — Request Approval'}</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
