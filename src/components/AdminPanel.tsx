import { useCallback, useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Check,
  Crown,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  LogIn,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import {
  getDaysRemaining,
  isAdminEmail,
  isUserPremiumActive,
  isUserPremiumExpired,
  PREMIUM_CONFIG,
  type PremiumPlanId,
} from '../config/premium';
import {
  adminDeletePremiumRequest,
  adminListAllUsers,
  adminListPremiumRequests,
  adminSetUserPremium,
  adminUpdatePremiumRequestStatus,
  type AdminPremiumGrantResult,
  type CloudUserProfile,
  type PremiumRequestRecord,
} from '../lib/firestoreSync';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  onSignIn: () => void;
  onCurrentUserPremiumChanged: (grant: AdminPremiumGrantResult) => void;
}

function formatDate(ms?: number | null): string {
  if (!ms) return '—';
  try {
    return new Date(ms).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
}

function formatExpiryShort(ms?: number | null): string {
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

export function AdminPanel({
  isOpen,
  onClose,
  user,
  onSignIn,
  onCurrentUserPremiumChanged,
}: AdminPanelProps) {
  const [tab, setTab] = useState<'requests' | 'users'>('requests');
  const [search, setSearch] = useState('');
  const [requests, setRequests] = useState<PremiumRequestRecord[]>([]);
  const [users, setUsers] = useState<CloudUserProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Server-verified password gate state (kept strictly in React memory)
  const [passwordUnlocked, setPasswordUnlocked] = useState(false);
  const [passwordStatusLoading, setPasswordStatusLoading] = useState(false);
  const [passwordConfigured, setPasswordConfigured] = useState<boolean | null>(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const authorized = Boolean(user && isAdminEmail(user.email));

  // Re-lock whenever signed-in user changes or logs out
  useEffect(() => {
    setPasswordUnlocked(false);
    setPasswordInput('');
    setConfirmPasswordInput('');
    setPasswordError(null);
  }, [user?.uid]);

  const checkPasswordStatus = useCallback(async () => {
    setPasswordStatusLoading(true);
    setPasswordError(null);
    try {
      const res = await fetch('/api/admin/status', { cache: 'no-store' });
      const data = (await res.json()) as { configured?: boolean };
      setPasswordConfigured(Boolean(data.configured));
    } catch {
      setPasswordError('Could not reach admin verification server.');
    } finally {
      setPasswordStatusLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen && authorized && !passwordUnlocked) {
      void checkPasswordStatus();
    }
  }, [isOpen, authorized, passwordUnlocked, checkPasswordStatus]);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = passwordInput.trim();
    if (!cleaned) {
      setPasswordError('Please enter the admin password.');
      return;
    }

    if (passwordConfigured === false) {
      if (cleaned.length < 4) {
        setPasswordError('Password must be at least 4 characters.');
        return;
      }
      if (cleaned !== confirmPasswordInput.trim()) {
        setPasswordError('Both password fields must match.');
        return;
      }
    }

    setPasswordBusy(true);
    setPasswordError(null);
    try {
      const endpoint =
        passwordConfigured === false
          ? '/api/admin/setup-password'
          : '/api/admin/verify-password';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: cleaned }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        needsSetup?: boolean;
      };
      if (!res.ok || !data.ok) {
        if (data.needsSetup) setPasswordConfigured(false);
        setPasswordError(data.error || 'Incorrect admin password.');
        return;
      }
      setPasswordConfigured(true);
      setPasswordUnlocked(true);
      setPasswordInput('');
      setConfirmPasswordInput('');
    } catch {
      setPasswordError('Network error while checking password. Please try again.');
    } finally {
      setPasswordBusy(false);
    }
  };

  const loadData = useCallback(async () => {
    if (!authorized || !passwordUnlocked) return;
    setLoading(true);
    setError(null);
    try {
      const [reqList, userList] = await Promise.all([
        adminListPremiumRequests(),
        adminListAllUsers(),
      ]);
      setRequests(reqList);
      setUsers(userList);
    } catch (err) {
      console.error('Admin fetch error:', err);
      setError('Could not load admin data. Make sure you are signed in with an authorized admin Gmail.');
    } finally {
      setLoading(false);
    }
  }, [authorized, passwordUnlocked]);

  useEffect(() => {
    if (isOpen && authorized && passwordUnlocked) {
      void loadData();
    }
  }, [isOpen, authorized, passwordUnlocked, loadData]);

  const queryText = search.trim().toLowerCase();

  const filteredRequests = useMemo(
    () =>
      requests.filter(
        (r) =>
          !queryText ||
          r.email.toLowerCase().includes(queryText) ||
          r.displayName.toLowerCase().includes(queryText) ||
          r.utr.toLowerCase().includes(queryText) ||
          r.plan.toLowerCase().includes(queryText)
      ),
    [requests, queryText]
  );

  const filteredUsers = useMemo(
    () =>
      users.filter(
        (u) =>
          !queryText ||
          u.email.toLowerCase().includes(queryText) ||
          u.displayName.toLowerCase().includes(queryText)
      ),
    [users, queryText]
  );

  if (!isOpen) return null;

  const pendingCount = requests.filter((r) => r.status === 'pending').length;
  const approvedRevenue = requests
    .filter((r) => r.status === 'approved')
    .reduce((sum, r) => sum + (Number.isFinite(r.amount) ? r.amount : 0), 0);
  const activePremiumUsersCount = users.filter((u) =>
    isUserPremiumActive(u.isPremium, u.premiumPlan, u.premiumExpiresAtMs)
  ).length;

  const handleDecision = async (
    req: PremiumRequestRecord,
    status: 'approved' | 'rejected'
  ) => {
    setBusyId(req.id);
    setError(null);
    try {
      const plan: PremiumPlanId = req.plan === 'monthly' ? 'monthly' : 'lifetime';
      const grant = await adminUpdatePremiumRequestStatus(req.id, status, plan);
      setRequests((prev) =>
        prev.map((item) =>
          item.id === req.id ? { ...item, status, updatedAtMs: Date.now() } : item
        )
      );
      setUsers((prev) =>
        prev.map((u) =>
          u.uid === req.ownerId
            ? {
                ...u,
                isPremium: grant.isPremium,
                premiumPlan: grant.premiumPlan,
                premiumExpiresAtMs: grant.premiumExpiresAtMs,
              }
            : u
        )
      );
      if (user && req.ownerId === user.uid) {
        onCurrentUserPremiumChanged(grant);
      }
    } catch (err) {
      console.error('Failed to update request:', err);
      setError('Failed to update payment status. Please try again.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteRequest = async (req: PremiumRequestRecord) => {
    setBusyId(req.id);
    setError(null);
    try {
      await adminDeletePremiumRequest(req.id);
      setRequests((prev) => prev.filter((item) => item.id !== req.id));
    } catch (err) {
      console.error('Failed to delete request:', err);
      setError('Could not delete request.');
    } finally {
      setBusyId(null);
    }
  };

  const handleSetUserPlan = async (
    profile: CloudUserProfile,
    mode: 'monthly' | 'lifetime' | 'free'
  ) => {
    setBusyId(profile.uid);
    setError(null);
    try {
      const grant = await adminSetUserPremium(profile.uid, mode);
      setUsers((prev) =>
        prev.map((u) =>
          u.uid === profile.uid
            ? {
                ...u,
                isPremium: grant.isPremium,
                premiumPlan: grant.premiumPlan,
                premiumExpiresAtMs: grant.premiumExpiresAtMs,
              }
            : u
        )
      );
      if (user && profile.uid === user.uid) {
        onCurrentUserPremiumChanged(grant);
      }
    } catch (err) {
      console.error('Failed to update user plan:', err);
      setError('Could not update user Premium access.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Admin Panel"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-5xl max-h-[92vh] flex flex-col glass-panel rounded-2xl border border-amber-500/35 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-black/10 dark:border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center shadow-lg">
              <ShieldCheck className="w-5 h-5 text-zinc-950" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#111318] dark:text-white tracking-tight font-[var(--font-display)]">
                Admin Panel
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                UPI: <span className="font-mono">{PREMIUM_CONFIG.upiId}</span> (₹20 / 1 Month &amp; ₹99 / Lifetime)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {authorized && passwordUnlocked && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setPasswordUnlocked(false);
                    setPasswordInput('');
                    setPasswordError(null);
                  }}
                  title="Lock admin panel"
                  className="inline-flex items-center gap-1.5 px-3 h-9 rounded-xl border border-black/10 dark:border-white/15 bg-black/[0.04] dark:bg-white/5 text-xs font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-black/10 dark:hover:bg-white/15 cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Lock</span>
                </button>
                <button
                  type="button"
                  onClick={loadData}
                  disabled={loading}
                  aria-label="Refresh admin data"
                  className="w-9 h-9 rounded-xl border border-black/10 dark:border-white/15 bg-black/[0.04] dark:bg-white/5 text-zinc-700 dark:text-zinc-200 hover:bg-black/10 dark:hover:bg-white/15 flex items-center justify-center cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close admin panel"
              className="w-9 h-9 rounded-xl bg-black/5 dark:bg-white/10 text-zinc-600 dark:text-zinc-300 hover:bg-black/10 dark:hover:bg-white/20 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {!user ? (
            <div className="py-10 text-center space-y-3">
              <ShieldAlert className="w-10 h-10 text-amber-500 mx-auto" />
              <div className="text-base font-bold text-[#111318] dark:text-white">
                Admin Sign-In Required
              </div>
              <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 max-w-md mx-auto">
                Sign in with an authorized owner Gmail account to view users and approve ₹20 (1 Month) or ₹99 (Lifetime) requests.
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
          ) : !authorized ? (
            <div className="py-10 text-center space-y-2">
              <ShieldAlert className="w-10 h-10 text-rose-500 mx-auto" />
              <div className="text-base font-bold text-[#111318] dark:text-white">
                Access Restricted
              </div>
              <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 max-w-md mx-auto">
                Signed in as <strong>{user.email}</strong>. Only authorized owner Gmail accounts can access this Admin Panel.
              </p>
            </div>
          ) : !passwordUnlocked ? (
            <div className="py-8 max-w-sm mx-auto space-y-5">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center mx-auto">
                  <KeyRound className="w-6 h-6 text-amber-500" />
                </div>
                <div className="text-lg font-bold text-[#111318] dark:text-white font-[var(--font-display)]">
                  {passwordConfigured === false ? 'Set Admin Password' : 'Admin Password Required'}
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {passwordConfigured === false
                    ? 'Set your Admin Panel password now to lock access (or configure ADMIN_PANEL_PASSWORD in Settings → Secrets).'
                    : 'Enter your Admin Panel password to view users and approve payments.'}
                </p>
              </div>

              {passwordStatusLoading ? (
                <div className="flex items-center justify-center gap-2 py-4 text-xs text-zinc-500">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Checking lock status…</span>
                </div>
              ) : (
                <form onSubmit={handlePasswordSubmit} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-200 mb-1">
                      {passwordConfigured === false ? 'New Admin Password' : 'Password'}
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        autoFocus
                        autoComplete={passwordConfigured === false ? 'new-password' : 'current-password'}
                        placeholder="Enter password"
                        className="w-full h-11 pl-3.5 pr-10 rounded-xl text-sm font-mono bg-white dark:bg-[#111114] border border-black/15 dark:border-white/15 text-[#111318] dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-500 hover:text-zinc-800 dark:hover:text-white cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {passwordConfigured === false && (
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-200 mb-1">
                        Confirm Password
                      </label>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={confirmPasswordInput}
                        onChange={(e) => setConfirmPasswordInput(e.target.value)}
                        autoComplete="new-password"
                        placeholder="Re-enter password"
                        className="w-full h-11 px-3.5 rounded-xl text-sm font-mono bg-white dark:bg-[#111114] border border-black/15 dark:border-white/15 text-[#111318] dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                    </div>
                  )}

                  {passwordError && (
                    <div className="rounded-xl px-3 py-2 text-xs font-medium bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300">
                      {passwordError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={passwordBusy}
                    className="btn-brand-gradient w-full h-11 rounded-xl text-sm font-bold text-zinc-950 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {passwordBusy ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Lock className="w-4 h-4" />
                    )}
                    <span>
                      {passwordBusy
                        ? 'Checking...'
                        : passwordConfigured === false
                          ? 'Save Password & Unlock'
                          : 'Unlock Admin Panel'}
                    </span>
                  </button>
                </form>
              )}
            </div>
          ) : (
            <>
              {/* KPI Summary */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="rounded-xl p-3.5 bg-black/[0.03] dark:bg-white/[0.04] border border-black/10 dark:border-white/10">
                  <div className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                    Total Users
                  </div>
                  <div className="text-2xl font-bold font-mono tabular-nums text-[#111318] dark:text-white mt-0.5">
                    {users.length}
                  </div>
                </div>
                <div className="rounded-xl p-3.5 bg-amber-500/10 border border-amber-500/35">
                  <div className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                    Pending Requests
                  </div>
                  <div className="text-2xl font-bold font-mono tabular-nums text-amber-700 dark:text-amber-200 mt-0.5">
                    {pendingCount}
                  </div>
                </div>
                <div className="rounded-xl p-3.5 bg-emerald-500/10 border border-emerald-500/35">
                  <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                    Active Premium
                  </div>
                  <div className="text-2xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-200 mt-0.5">
                    {activePremiumUsersCount}
                  </div>
                </div>
                <div className="rounded-xl p-3.5 bg-orange-500/10 border border-orange-500/35">
                  <div className="text-[11px] font-semibold text-orange-700 dark:text-orange-300">
                    Approved Revenue
                  </div>
                  <div className="text-2xl font-bold font-mono tabular-nums text-orange-700 dark:text-orange-200 mt-0.5">
                    ₹{approvedRevenue}
                  </div>
                </div>
              </div>

              {/* Tabs & Search */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setTab('requests')}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer transition-all ${
                      tab === 'requests'
                        ? 'btn-nav-gradient text-zinc-950'
                        : 'bg-black/5 dark:bg-white/5 text-zinc-700 dark:text-zinc-300 hover:bg-black/10 dark:hover:bg-white/10'
                    }`}
                  >
                    <Crown className="w-4 h-4" />
                    <span>Premium Requests ({requests.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('users')}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer transition-all ${
                      tab === 'users'
                        ? 'btn-nav-gradient text-zinc-950'
                        : 'bg-black/5 dark:bg-white/5 text-zinc-700 dark:text-zinc-300 hover:bg-black/10 dark:hover:bg-white/10'
                    }`}
                  >
                    <Users className="w-4 h-4" />
                    <span>All Users ({users.length})</span>
                  </button>
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search Gmail, name or UTR..."
                    className="w-full h-9 pl-9 pr-3 rounded-xl text-xs bg-white dark:bg-[#111114] border border-black/15 dark:border-white/15 text-[#111318] dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-xl px-4 py-2.5 text-xs font-medium bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300">
                  {error}
                </div>
              )}

              {loading && requests.length === 0 && users.length === 0 ? (
                <div className="py-12 flex items-center justify-center gap-2 text-sm text-zinc-500">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Loading admin records…</span>
                </div>
              ) : tab === 'requests' ? (
                filteredRequests.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-black/15 dark:border-white/15 p-8 text-center text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
                    No ₹20 or ₹99 Premium payment requests yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-black/10 dark:border-white/10">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-black/[0.04] dark:bg-white/[0.05] text-zinc-600 dark:text-zinc-300 uppercase tracking-wider text-[11px]">
                        <tr>
                          <th className="py-3 px-3.5">User / Gmail</th>
                          <th className="py-3 px-3.5">UTR / Ref ID</th>
                          <th className="py-3 px-3.5">Plan</th>
                          <th className="py-3 px-3.5">Status</th>
                          <th className="py-3 px-3.5">Date</th>
                          <th className="py-3 px-3.5 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-black/5 dark:divide-white/10">
                        {filteredRequests.map((req) => {
                          const isMonthly = req.plan === 'monthly';
                          return (
                            <tr key={req.id} className="hover:bg-black/[0.02] dark:hover:bg-white/[0.03]">
                              <td className="py-3 px-3.5">
                                <div className="font-semibold text-[#111318] dark:text-white">
                                  {req.displayName}
                                </div>
                                <div className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                                  {req.email}
                                </div>
                                {req.note && (
                                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400 italic mt-0.5">
                                    {req.note}
                                  </div>
                                )}
                              </td>
                              <td className="py-3 px-3.5 font-mono font-semibold text-zinc-800 dark:text-amber-300">
                                {req.utr}
                              </td>
                              <td className="py-3 px-3.5 whitespace-nowrap">
                                <span
                                  className={`inline-flex items-center px-2 py-0.5 rounded-md font-mono font-bold text-[11px] ${
                                    isMonthly
                                      ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                                      : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                                  }`}
                                >
                                  ₹{req.amount} · {isMonthly ? '1 Month' : 'Lifetime'}
                                </span>
                              </td>
                              <td className="py-3 px-3.5">
                                <span
                                  className={`inline-flex items-center px-2 py-0.5 rounded-md font-semibold text-[11px] capitalize ${
                                    req.status === 'approved'
                                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                      : req.status === 'rejected'
                                        ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                                        : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                  }`}
                                >
                                  {req.status}
                                </span>
                              </td>
                              <td className="py-3 px-3.5 font-mono text-[11px] text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
                                {formatDate(req.updatedAtMs)}
                              </td>
                              <td className="py-3 px-3.5">
                                <div className="flex items-center justify-end gap-1.5">
                                  {req.status !== 'approved' && (
                                    <button
                                      type="button"
                                      disabled={busyId === req.id}
                                      onClick={() => handleDecision(req, 'approved')}
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer disabled:opacity-50 whitespace-nowrap"
                                    >
                                      <Check className="w-3 h-3" />
                                      <span>{isMonthly ? 'Approve 30d' : 'Approve Life'}</span>
                                    </button>
                                  )}
                                  {req.status !== 'rejected' && (
                                    <button
                                      type="button"
                                      disabled={busyId === req.id}
                                      onClick={() => handleDecision(req, 'rejected')}
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-rose-500/15 hover:bg-rose-500/25 text-rose-700 dark:text-rose-300 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                                    >
                                      <XCircle className="w-3 h-3" />
                                      <span>{req.status === 'approved' ? 'Revoke' : 'Reject'}</span>
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    disabled={busyId === req.id}
                                    onClick={() => handleDeleteRequest(req)}
                                    title="Delete request"
                                    className="p-1.5 rounded-lg bg-black/5 dark:bg-white/10 text-zinc-500 hover:text-rose-500 cursor-pointer disabled:opacity-50"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )
              ) : filteredUsers.length === 0 ? (
                <div className="rounded-xl border border-dashed border-black/15 dark:border-white/15 p-8 text-center text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
                  No users found.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-black/10 dark:border-white/10">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-black/[0.04] dark:bg-white/[0.05] text-zinc-600 dark:text-zinc-300 uppercase tracking-wider text-[11px]">
                      <tr>
                        <th className="py-3 px-3.5">User Name</th>
                        <th className="py-3 px-3.5">Gmail ID</th>
                        <th className="py-3 px-3.5">Plan &amp; Expiry</th>
                        <th className="py-3 px-3.5">Last Active</th>
                        <th className="py-3 px-3.5 text-right">Premium Access</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/5 dark:divide-white/10">
                      {filteredUsers.map((u) => {
                        const active = isUserPremiumActive(
                          u.isPremium,
                          u.premiumPlan,
                          u.premiumExpiresAtMs
                        );
                        const expired = isUserPremiumExpired(
                          u.isPremium,
                          u.premiumPlan,
                          u.premiumExpiresAtMs
                        );
                        const daysLeft = getDaysRemaining(u.premiumExpiresAtMs);
                        const isMonthlyActive = active && u.premiumPlan === 'monthly';
                        const isLifetimeActive = active && u.premiumPlan !== 'monthly';

                        return (
                          <tr key={u.uid} className="hover:bg-black/[0.02] dark:hover:bg-white/[0.03]">
                            <td className="py-3 px-3.5 font-semibold text-[#111318] dark:text-white">
                              {u.displayName}
                            </td>
                            <td className="py-3 px-3.5 font-mono text-zinc-600 dark:text-amber-300/90">
                              {u.email}
                            </td>
                            <td className="py-3 px-3.5">
                              <div className="flex flex-col items-start gap-0.5">
                                <span
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-semibold text-[11px] whitespace-nowrap ${
                                    isLifetimeActive
                                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                      : isMonthlyActive
                                        ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                                        : expired
                                          ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                                          : 'bg-black/[0.06] dark:bg-white/10 text-zinc-600 dark:text-zinc-300'
                                  }`}
                                >
                                  {active && <Crown className="w-3 h-3" />}
                                  <span>
                                    {isLifetimeActive
                                      ? 'Lifetime (₹99)'
                                      : isMonthlyActive
                                        ? `1 Month (${daysLeft}d left)`
                                        : expired
                                          ? 'Expired (₹20)'
                                          : 'Free'}
                                  </span>
                                </span>
                                {u.premiumPlan === 'monthly' && u.premiumExpiresAtMs && (
                                  <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400">
                                    {expired ? 'Ended' : 'Ends'} {formatExpiryShort(u.premiumExpiresAtMs)}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="py-3 px-3.5 font-mono text-[11px] text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
                              {formatDate(u.updatedAtMs)}
                            </td>
                            <td className="py-3 px-3.5">
                              <div className="flex items-center justify-end gap-1.5">
                                {!isMonthlyActive && (
                                  <button
                                    type="button"
                                    disabled={busyId === u.uid}
                                    onClick={() => handleSetUserPlan(u, 'monthly')}
                                    className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-sky-600 hover:bg-sky-500 text-white cursor-pointer disabled:opacity-50 whitespace-nowrap"
                                  >
                                    Give 1M (₹20)
                                  </button>
                                )}
                                {!isLifetimeActive && (
                                  <button
                                    type="button"
                                    disabled={busyId === u.uid}
                                    onClick={() => handleSetUserPlan(u, 'lifetime')}
                                    className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer disabled:opacity-50 whitespace-nowrap"
                                  >
                                    Lifetime (₹99)
                                  </button>
                                )}
                                {(active || expired) && (
                                  <button
                                    type="button"
                                    disabled={busyId === u.uid}
                                    onClick={() => handleSetUserPlan(u, 'free')}
                                    className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-rose-500/15 hover:bg-rose-500/25 text-rose-700 dark:text-rose-300 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                                  >
                                    Remove
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
