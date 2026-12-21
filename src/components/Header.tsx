import { useRef, useState } from 'react';
import {
  Crown,
  LogIn,
  LogOut,
  Menu,
  Mic,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { VOICE_PERSONAS } from '../config/voices';
import type { StudioView } from '../types';

interface HeaderProps {
  activeView: StudioView;
  onNavigate: (view: StudioView) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  user: User | null;
  authLoading: boolean;
  isPremium: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onOpenPremium: () => void;
  onOpenAdmin: () => void;
  savedCount: number;
}

export function Header({
  activeView,
  onNavigate,
  theme,
  onToggleTheme,
  user,
  authLoading,
  isPremium,
  onSignIn,
  onSignOut,
  onOpenPremium,
  onOpenAdmin,
  savedCount,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const logoClicksRef = useRef<number[]>([]);

  const handleNavClick = (view: StudioView) => {
    onNavigate(view);
    setMobileOpen(false);
  };

  // Hidden Admin Panel trigger: 5 rapid clicks on header logo within 3 seconds
  const handleLogoClick = () => {
    const now = Date.now();
    const recent = logoClicksRef.current.filter((t) => now - t < 3000);
    recent.push(now);
    logoClicksRef.current = recent;

    if (recent.length >= 5) {
      logoClicksRef.current = [];
      onOpenAdmin();
      return;
    }
    handleNavClick('studio');
  };

  const navItems: Array<{ id: StudioView; label: string }> = [
    { id: 'studio', label: 'Studio' },
    { id: 'voices', label: `Voices (${VOICE_PERSONAS.length})` },
    { id: 'dialogue', label: 'Dialogue' },
    { id: 'history', label: savedCount > 0 ? `Saved (${savedCount})` : 'Saved' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-black/10 dark:border-white/10 bg-[#f6f5f2]/90 dark:bg-[#09090b]/88 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Clean single-line wordmark (5 rapid clicks opens Admin Panel) */}
        <button
          type="button"
          onClick={handleLogoClick}
          className="flex items-center gap-2.5 shrink-0 group focus:outline-none cursor-pointer select-none"
        >
          <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center text-zinc-950 shadow-sm group-hover:scale-105 transition-transform">
            <Mic className="w-4 h-4 stroke-[2.4]" />
          </span>
          <span className="font-bold text-lg tracking-tight text-[#111318] dark:text-white whitespace-nowrap font-[var(--font-display)]">
            VoiceCraft <span className="text-amber-600 dark:text-amber-400">Studio</span>
          </span>
        </button>

        {/* Zone 2: Clean typographic navigation links with underline active state */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Main navigation">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative py-5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#111318] dark:text-white font-semibold'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-[#111318] dark:hover:text-white'
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 bottom-0 h-[2px] bg-amber-500 rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenPremium}
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
              isPremium
                ? 'bg-emerald-500/15 border border-emerald-500/35 text-emerald-700 dark:text-emerald-300'
                : 'border border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300 hover:bg-amber-500/20'
            }`}
          >
            <Crown className="w-3.5 h-3.5 shrink-0" />
            <span>{isPremium ? 'Premium' : '₹20+ Pro'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="w-9 h-9 rounded-lg border border-black/10 dark:border-white/10 bg-white/70 dark:bg-white/5 text-zinc-700 dark:text-amber-300 hover:bg-white dark:hover:bg-white/10 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {!authLoading && (
            <div className="hidden sm:flex items-center">
              {user ? (
                <div className="flex items-center gap-2 pl-1.5 pr-2 py-1 rounded-lg border border-black/10 dark:border-white/10 bg-white/70 dark:bg-white/5">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || 'User'}
                      className="w-6 h-6 rounded-md object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-md bg-amber-500 text-zinc-950 text-xs font-bold flex items-center justify-center">
                      {(user.displayName || user.email || 'U')[0].toUpperCase()}
                    </div>
                  )}
                  <span className="text-xs font-medium text-zinc-800 dark:text-zinc-200 max-w-[96px] truncate">
                    {user.displayName || user.email?.split('@')[0]}
                  </span>
                  <button
                    type="button"
                    onClick={onSignOut}
                    title="Sign out"
                    className="p-1 rounded text-zinc-500 hover:text-rose-500 dark:text-zinc-400 dark:hover:text-rose-400 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="bg-[#111318] dark:bg-white text-white dark:text-[#09090b] px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </button>
              )}
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="md:hidden w-9 h-9 rounded-lg border border-black/10 dark:border-white/10 bg-white/70 dark:bg-white/5 text-zinc-700 dark:text-zinc-200 flex items-center justify-center shrink-0 cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-black/10 dark:border-white/10 bg-[#f6f5f2] dark:bg-[#0e0e11] px-4 py-3 space-y-1">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 font-semibold'
                    : 'text-zinc-700 dark:text-zinc-300 hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
                {item.label}
              </button>
            );
          })}

          <div className="pt-2 mt-2 border-t border-black/10 dark:border-white/10 space-y-2">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenPremium();
              }}
              className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-sm font-semibold border border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300"
            >
              <Crown className="w-4 h-4" />
              <span>{isPremium ? 'Premium Active' : 'Upgrade (₹20 / ₹99)'}</span>
            </button>

            {!authLoading &&
              (user ? (
                <div className="flex items-center justify-between px-2 py-1">
                  <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300 truncate">
                    {user.email}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onSignOut();
                    }}
                    className="text-xs font-semibold text-rose-600 dark:text-rose-400 px-2 py-1"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onSignIn();
                  }}
                  className="w-full bg-[#111318] dark:bg-white text-white dark:text-[#09090b] py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign in with Google</span>
                </button>
              ))}
          </div>
        </div>
      )}
    </header>
  );
}
