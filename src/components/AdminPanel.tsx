import { useCallback, useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Check,
  Crown,
  Loader2,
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
import { isAdminEmail, PREMIUM_CONFIG } from '../config/premium';
import {
  adminDeletePremiumRequest,
  adminListAllUsers,
  adminListPremiumRequests,
  adminSetUserPremium,
  adminUpdatePremiumRequestStatus,
  type CloudUserProfile,
  type PremiumRequestRecord,
} from '../lib/firestoreSync';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  onSignIn: () => void;
  onCurrentUserPremiumChanged: (isPremium: boolean) => void;
}

function formatDate(ms?: number): string {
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

  const authorized = Boolean(user && isAdminEmail(user.email));

  const loadData = useCallback(async () => {
    if (!authorized) return;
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
  }, [authorized]);

  useEffect(() => {
    if (isOpen && authorized) {
      void loadData();
    }
  }, [isOpen, authorized, loadData]);

  const queryText = search.trim().toLowerCase();

  const filteredRequests = useMemo(
    () =>
      requests.filter(
        (r) =>
          !queryText ||
          r.email.toLowerCase().includes(queryText) ||
          r.displayName.toLowerCase().includes(queryText) ||
          r.utr.toLowerCase().includes(queryText)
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
  const approvedCount = requests.filter((r) => r.status === 'approved').length;
  const premiumUsersCount = users.filter((u) => u.isPremium).length;

  const handleDecision = async (
    req: PremiumRequestRecord,
    status: 'approved' | 'rejected'
  ) => {
    setBusyId(req.id);
    setError(null);
    try {
      await adminUpdatePremiumRequestStatus(req.id, status);
      setRequests((prev) =>
        prev.map((item) => (item.id === req.id ? { ...item, status, updatedAtMs: Date.now() } : item))
      );
      setUsers((prev) =>
        prev.map((u) => (u.uid === req.ownerId ? { ...u, isPremium: status === 'approved' } : u))
      );
      if (user && req.ownerId === user.uid) {
        onCurrentUserPremiumChanged(status === 'approved');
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

  const handleToggleUserPremium = async (profile: CloudUserProfile) => {
    const nextValue = !profile.isPremium;
    setBusyId(profile.uid);
    setError(null);
    try {
      await adminSetUserPremium(profile.uid, nextValue);
      setUsers((prev) =>
        prev.map((u) => (u.uid === profile.uid ? { ...u, isPremium: nextValue } : u))
      );
      if (user && profile.uid === user.uid) {
        onCurrentUserPremiumChanged(nextValue);
      }
    } catch (err) {
      console.error('Failed to toggle user premium:', err);
      setError('Could not update user Premium access.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Admin Panel"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-5xl max-h-[92vh] flex flex-col glass-panel rounded-2xl border border-indigo-400/35 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-200/80 dark:border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-sky-500 flex items-center justify-center shadow-lg">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
                Admin Panel
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                UPI: <span className="font-mono">{PREMIUM_CONFIG.upiId}</span> (₹{PREMIUM_CONFIG.amountInr})
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {authorized && (
              <button
                type="button"
                onClick={loadData}
                disabled={loading}
                aria-label="Refresh admin data"
                className="w-9 h-9 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-100/80 dark:bg-white/5 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-white/15 flex items-center justify-center cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close admin panel"
              className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/20 flex items-center justify-center cursor-pointer"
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
              <div className="text-base font-bold text-slate-900 dark:text-white">
                Admin Sign-In Required
              </div>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                Sign in with an authorized owner Gmail account to view users and approve ₹99 Premium requests.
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
              <div className="text-base font-bold text-slate-900 dark:text-white">
                Access Restricted
              </div>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                Signed in as <strong>{user.email}</strong>. Only authorized owner Gmail accounts can access this Admin Panel.
              </p>
            </div>
          ) : (
            <>
              {/* KPI Summary */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="rounded-xl p-3.5 bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Total Users
                  </div>
                  <div className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
                    {users.length}
                  </div>
                </div>
                <div className="rounded-xl p-3.5 bg-amber-500/10 border border-amber-400/35">
                  <div className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                    Pending Requests
                  </div>
                  <div className="text-2xl font-extrabold font-mono tabular-nums text-amber-700 dark:text-amber-200 mt-0.5">
                    {pendingCount}
                  </div>
                </div>
                <div className="rounded-xl p-3.5 bg-emerald-500/10 border border-emerald-400/35">
                  <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                    Active Premium
                  </div>
                  <div className="text-2xl font-extrabold font-mono tabular-nums text-emerald-700 dark:text-emerald-200 mt-0.5">
                    {premiumUsersCount}
                  </div>
                </div>
                <div className="rounded-xl p-3.5 bg-violet-500/10 border border-violet-400/35">
                  <div className="text-[11px] font-semibold text-violet-700 dark:text-violet-300">
                    Approved Revenue
                  </div>
                  <div className="text-2xl font-extrabold font-mono tabular-nums text-violet-700 dark:text-violet-200 mt-0.5">
                    ₹{approvedCount * PREMIUM_CONFIG.amountInr}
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
                        ? 'btn-nav-gradient text-white'
                        : 'bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10'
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
                        ? 'btn-nav-gradient text-white'
                        : 'bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10'
                    }`}
                  >
                    <Users className="w-4 h-4" />
                    <span>All Users ({users.length})</span>
                  </button>
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search Gmail, name or UTR..."
                    className="w-full h-9 pl-9 pr-3 rounded-xl text-xs bg-white dark:bg-[#0d1433] border border-slate-200 dark:border-indigo-400/25 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-xl px-4 py-2.5 text-xs font-medium bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300">
                  {error}
                </div>
              )}

              {loading && requests.length === 0 && users.length === 0 ? (
                <div className="py-12 flex items-center justify-center gap-2 text-sm text-slate-500">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Loading admin records…</span>
                </div>
              ) : tab === 'requests' ? (
                filteredRequests.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-300 dark:border-white/15 p-8 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                    No ₹99 Premium payment requests yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/10">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-100 dark:bg-white/[0.05] text-slate-600 dark:text-slate-300 uppercase tracking-wider text-[11px]">
                        <tr>
                          <th className="py-3 px-3.5">User / Gmail</th>
                          <th className="py-3 px-3.5">UTR / Ref ID</th>
                          <th className="py-3 px-3.5">Amount</th>
                          <th className="py-3 px-3.5">Status</th>
                          <th className="py-3 px-3.5">Date</th>
                          <th className="py-3 px-3.5 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/70 dark:divide-white/10">
                        {filteredRequests.map((req) => (
                          <tr key={req.id} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.03]">
                            <td className="py-3 px-3.5">
                              <div className="font-semibold text-slate-900 dark:text-white">
                                {req.displayName}
                              </div>
                              <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                                {req.email}
                              </div>
                              {req.note && (
                                <div className="text-[11px] text-slate-500 dark:text-slate-400 italic mt-0.5">
                                  {req.note}
                                </div>
                              )}
                            </td>
                            <td className="py-3 px-3.5 font-mono font-semibold text-slate-800 dark:text-sky-300">
                              {req.utr}
                            </td>
                            <td className="py-3 px-3.5 font-mono font-bold text-slate-900 dark:text-white">
                              ₹{req.amount}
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
                            <td className="py-3 px-3.5 font-mono text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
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
                                    <span>Yes / Approve</span>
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
                                  className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/10 text-slate-500 hover:text-rose-500 cursor-pointer disabled:opacity-50"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )
              ) : filteredUsers.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 dark:border-white/15 p-8 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  No users found.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/10">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-100 dark:bg-white/[0.05] text-slate-600 dark:text-slate-300 uppercase tracking-wider text-[11px]">
                      <tr>
                        <th className="py-3 px-3.5">User Name</th>
                        <th className="py-3 px-3.5">Gmail ID</th>
                        <th className="py-3 px-3.5">Plan</th>
                        <th className="py-3 px-3.5">Last Active</th>
                        <th className="py-3 px-3.5 text-right">Premium Access</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/70 dark:divide-white/10">
                      {filteredUsers.map((u) => (
                        <tr key={u.uid} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.03]">
                          <td className="py-3 px-3.5 font-semibold text-slate-900 dark:text-white">
                            {u.displayName}
                          </td>
                          <td className="py-3 px-3.5 font-mono text-slate-600 dark:text-sky-300">
                            {u.email}
                          </td>
                          <td className="py-3 px-3.5">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-semibold text-[11px] ${
                                u.isPremium
                                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-slate-200/80 dark:bg-white/10 text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              {u.isPremium && <Crown className="w-3 h-3" />}
                              <span>{u.isPremium ? 'Premium' : 'Free'}</span>
                            </span>
                          </td>
                          <td className="py-3 px-3.5 font-mono text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                            {formatDate(u.updatedAtMs)}
                          </td>
                          <td className="py-3 px-3.5 text-right">
                            <button
                              type="button"
                              disabled={busyId === u.uid}
                              onClick={() => handleToggleUserPremium(u)}
                              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer disabled:opacity-50 transition-colors whitespace-nowrap ${
                                u.isPremium
                                  ? 'bg-rose-500/15 hover:bg-rose-500/25 text-rose-700 dark:text-rose-300'
                                  : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                              }`}
                            >
                              {u.isPremium ? 'Remove Premium' : 'Yes / Give Premium'}
                            </button>
                          </td>
                        </tr>
                      ))}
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
