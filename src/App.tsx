import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { AdminPanel } from './components/AdminPanel';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { PremiumModal } from './components/PremiumModal';
import {
  isUserPremiumActive,
  isUserPremiumExpired,
  PREMIUM_CONFIG,
  type PremiumPlanId,
} from './config/premium';
import { getVoiceById, STYLE_PRESETS } from './config/voices';
import { auth, logOut, signInWithGoogle } from './lib/firebase';
import {
  deleteVoiceProjectFromCloud,
  ensureUserProfile,
  getMyPremiumRequest,
  listVoiceProjectsFromCloud,
  saveVoiceProjectToCloud,
  submitPremiumRequest,
  updateUserTheme,
  type AdminPremiumGrantResult,
  type PremiumRequestRecord,
} from './lib/firestoreSync';
import { DialogueStudioPage } from './pages/DialogueStudioPage';
import { HistoryPage } from './pages/HistoryPage';
import { VoiceLibraryPage } from './pages/VoiceLibraryPage';
import { VoiceStudioPage } from './pages/VoiceStudioPage';
import type { DialogueLine, StudioView, VoiceProject } from './types';

const THEME_STORAGE_KEY = 'voicecraft_theme_v1';
const LOCAL_PROJECTS_KEY = 'voicecraft_saved_projects_v1';
const ACTIVE_PROJECT_KEY = 'voicecraft_active_project_v1';

interface ToastMessage {
  type: 'success' | 'error';
  text: string;
}

const DEFAULT_PROJECT: VoiceProject = {
  id: 'default-voice-project',
  title: 'My First Voiceover',
  script:
    'Namaste doston! VoiceCraft Studio mein aapka swagat hai. Yahan apna koi bhi script likhein ya paste karein, apni pasand ki male ya female AI voice chuniye, aur seconds mein natural voiceover audio download kijiye.',
  mode: 'single',
  voiceId: 'ananya',
  speaker2VoiceId: 'aarav',
  languageCode: 'hi-IN',
  styleId: 'natural',
  speed: 'normal',
  dialogueLines: [
    { id: 'd1', speaker: 1, text: 'Namaste doston, aaj hum baat kar rahe hain AI voiceovers ke baare mein!' },
    { id: 'd2', speaker: 2, text: 'Bilkul sahi! Ab koi bhi sirf apna script daal kar studio quality awaaz bana sakta hai.' },
    { id: 'd3', speaker: 1, text: 'Aur sabse acchi baat — isme kai saari male aur female voices available hain.' },
  ],
  updatedAtMs: Date.now(),
  source: 'local',
};

function readLocalProjects(): VoiceProject[] {
  try {
    const raw = localStorage.getItem(LOCAL_PROJECTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as VoiceProject[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalProjects(items: VoiceProject[]): void {
  try {
    localStorage.setItem(LOCAL_PROJECTS_KEY, JSON.stringify(items.slice(0, 30)));
  } catch {
    // ignore storage quota errors
  }
}

function readInitialProject(): VoiceProject {
  try {
    const raw = localStorage.getItem(ACTIVE_PROJECT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as VoiceProject;
      if (parsed && typeof parsed.script === 'string' && typeof parsed.voiceId === 'string') {
        return {
          ...DEFAULT_PROJECT,
          ...parsed,
          dialogueLines:
            Array.isArray(parsed.dialogueLines) && parsed.dialogueLines.length > 0
              ? parsed.dialogueLines
              : DEFAULT_PROJECT.dialogueLines,
        };
      }
    }
  } catch {
    // fall back
  }
  return DEFAULT_PROJECT;
}

function readInitialTheme(): 'dark' | 'light' {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore
  }
  return 'dark';
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function App() {
  const [activeView, setActiveView] = useState<StudioView>('studio');
  const [theme, setTheme] = useState<'dark' | 'light'>(readInitialTheme);
  const [project, setProject] = useState<VoiceProject>(readInitialProject);
  const [savedProjects, setSavedProjects] = useState<VoiceProject[]>(readLocalProjects);

  // Voice synthesis state
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioDurationSec, setAudioDurationSec] = useState(0);
  const [previewingVoiceId, setPreviewingVoiceId] = useState<string | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const previewUrlRef = useRef<string | null>(null);

  const [toast, setToast] = useState<ToastMessage | null>(null);

  // Auth & Firestore sync state (profileReadyUid guard avoids permission race)
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [profileReadyUid, setProfileReadyUid] = useState<string | null>(null);
  const lastSyncedThemeRef = useRef<'dark' | 'light' | null>(null);

  // Premium & hidden 5-click Admin Panel state
  const [rawIsPremium, setRawIsPremium] = useState(false);
  const [premiumPlan, setPremiumPlan] = useState<PremiumPlanId | null>(null);
  const [premiumExpiresAtMs, setPremiumExpiresAtMs] = useState<number | null>(null);
  const [expiryTickMs, setExpiryTickMs] = useState<number>(() => Date.now());
  const expiryNotifiedRef = useRef(false);
  const [myPremiumRequest, setMyPremiumRequest] = useState<PremiumRequestRecord | null>(null);
  const [premiumModalOpen, setPremiumModalOpen] = useState(false);
  const [adminPanelOpen, setAdminPanelOpen] = useState(false);

  const isPremium = isUserPremiumActive(
    rawIsPremium,
    premiumPlan,
    premiumExpiresAtMs,
    expiryTickMs
  );
  const premiumExpired = isUserPremiumExpired(
    rawIsPremium,
    premiumPlan,
    premiumExpiresAtMs,
    expiryTickMs
  );

  const showToast = useCallback((type: 'success' | 'error', text: string) => {
    setToast({ type, text });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    try {
      localStorage.setItem(ACTIVE_PROJECT_KEY, JSON.stringify(project));
    } catch {
      // ignore
    }
  }, [project]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
      previewAudioRef.current?.pause();
    };
  }, [audioUrl]);

  // Firebase Auth hydration
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setProfileReadyUid(null);
      lastSyncedThemeRef.current = null;

      if (!nextUser) {
        setSavedProjects(readLocalProjects());
        setRawIsPremium(false);
        setPremiumPlan(null);
        setPremiumExpiresAtMs(null);
        expiryNotifiedRef.current = false;
        setMyPremiumRequest(null);
        setAuthLoading(false);
        return;
      }

      try {
        const profile = await ensureUserProfile(nextUser, readInitialTheme());
        lastSyncedThemeRef.current = profile.theme;
        setTheme(profile.theme);
        setRawIsPremium(profile.isPremium);
        setPremiumPlan(profile.premiumPlan ?? null);
        setPremiumExpiresAtMs(profile.premiumExpiresAtMs ?? null);
        setExpiryTickMs(Date.now());
        expiryNotifiedRef.current = false;
        setProfileReadyUid(nextUser.uid);

        const [cloudItems, myReq] = await Promise.all([
          listVoiceProjectsFromCloud(nextUser.uid),
          getMyPremiumRequest(nextUser.uid).catch(() => null),
        ]);
        setMyPremiumRequest(myReq);
        const localItems = readLocalProjects();
        const cloudIds = new Set(cloudItems.map((i) => i.id));
        const merged = [
          ...cloudItems,
          ...localItems
            .filter((li) => !cloudIds.has(li.id))
            .map((li) => ({ ...li, source: 'local' as const })),
        ].sort((a, b) => b.updatedAtMs - a.updatedAtMs);
        setSavedProjects(merged);
      } catch (err) {
        console.error('Failed to hydrate profile:', err);
        setSavedProjects(readLocalProjects());
      } finally {
        setAuthLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user || profileReadyUid !== user.uid) return;
    if (lastSyncedThemeRef.current === theme) return;
    lastSyncedThemeRef.current = theme;
    void updateUserTheme(user.uid, theme).catch((err) => {
      console.error('Theme sync skipped:', err);
    });
  }, [theme, user, profileReadyUid]);

  // Automatic 1-month expiry watcher (checks every 60s without extra Firestore reads)
  useEffect(() => {
    if (!rawIsPremium || premiumPlan !== 'monthly' || !premiumExpiresAtMs) return;
    const now = Date.now();
    if (premiumExpiresAtMs <= now) {
      setExpiryTickMs(now);
      if (!expiryNotifiedRef.current) {
        expiryNotifiedRef.current = true;
        showToast('error', 'Your ₹20 1-Month Pass has expired. Renew anytime to unlock Pro voices!');
      }
      return;
    }

    const interval = window.setInterval(() => {
      const tick = Date.now();
      setExpiryTickMs(tick);
      if (tick >= premiumExpiresAtMs && !expiryNotifiedRef.current) {
        expiryNotifiedRef.current = true;
        showToast('error', 'Your ₹20 1-Month Pass has expired. Renew anytime to unlock Pro voices!');
      }
    }, 60_000);

    return () => window.clearInterval(interval);
  }, [rawIsPremium, premiumPlan, premiumExpiresAtMs, showToast]);

  const handleUpdateProject = useCallback((patch: Partial<VoiceProject>) => {
    setProject((prev) => ({
      ...prev,
      ...patch,
      updatedAtMs: Date.now(),
    }));
  }, []);

  // Generate main script-to-voice audio
  const handleGenerateVoice = useCallback(async () => {
    const voice = getVoiceById(project.voiceId);
    if (voice.isPremium && !isPremium) {
      setPremiumModalOpen(true);
      return;
    }

    const cleanedText = project.script.trim();
    if (cleanedText.length < 2) {
      setError('Please write or paste a script first.');
      return;
    }

    setIsGenerating(true);
    setError(null);
    try {
      const stylePreset =
        STYLE_PRESETS.find((s) => s.id === project.styleId)?.instruction ||
        'Speak naturally with clear pronunciation.';
      const combinedStyle = `${voice.stylePrompt} ${stylePreset}`.trim();

      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: cleanedText,
          voice: voice.baseVoice,
          language: project.languageCode,
          style: combinedStyle,
          speed: project.speed,
        }),
      });

      if (!res.ok) {
        const errJson = (await res.json().catch(() => ({}))) as { error?: string };
        setError(errJson.error || 'Could not generate voice audio.');
        return;
      }

      const blob = await res.blob();
      const nextUrl = URL.createObjectURL(blob);
      setAudioBlob(blob);
      setAudioDurationSec(0);
      setAudioUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return nextUrl;
      });

      const temp = new Audio(nextUrl);
      temp.addEventListener('loadedmetadata', () => {
        if (Number.isFinite(temp.duration)) setAudioDurationSec(temp.duration);
      });

      showToast('success', `Generated audio in ${voice.name}'s voice!`);
    } catch {
      setError('Network error while generating voice audio.');
    } finally {
      setIsGenerating(false);
    }
  }, [project, isPremium, showToast]);

  // Quick real sample preview for any named voice persona
  const handlePreviewVoice = useCallback(
    async (voiceId: string) => {
      const voice = getVoiceById(voiceId);
      setPreviewingVoiceId(voiceId);
      try {
        previewAudioRef.current?.pause();
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: voice.sampleLine,
            voice: voice.baseVoice,
            language: 'hi-IN',
            style: voice.stylePrompt,
            speed: 'normal',
          }),
        });
        if (!res.ok) {
          showToast('error', `Could not preview ${voice.name} right now.`);
          return;
        }
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = url;
        const audio = new Audio(url);
        previewAudioRef.current = audio;
        await audio.play();
      } catch {
        showToast('error', `Could not preview ${voice.name}.`);
      } finally {
        setPreviewingVoiceId(null);
      }
    },
    [showToast]
  );

  const handleDownloadAudio = useCallback(() => {
    if (!audioBlob) return;
    const voice = getVoiceById(project.voiceId);
    const safeTitle = (project.title.trim() || 'voiceover')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    downloadBlob(audioBlob, `${safeTitle}-${voice.id}.wav`);
    showToast('success', `Downloaded "${safeTitle}-${voice.id}.wav"`);
  }, [audioBlob, project.title, project.voiceId, showToast]);

  const handleSaveProject = useCallback(async () => {
    setIsSaving(true);
    try {
      let record: VoiceProject = {
        ...project,
        id:
          project.id === 'default-voice-project'
            ? `voice-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
            : project.id,
        updatedAtMs: Date.now(),
        source: user ? 'cloud' : 'local',
      };

      if (user && profileReadyUid === user.uid) {
        const cloudCount = savedProjects.filter((i) => i.source === 'cloud').length;
        const exists = savedProjects.some((i) => i.id === record.id && i.source === 'cloud');
        if (!isPremium && !exists && cloudCount >= PREMIUM_CONFIG.freeMaxCloudSongs) {
          setPremiumModalOpen(true);
          showToast('error', `Free plan allows ${PREMIUM_CONFIG.freeMaxCloudSongs} cloud scripts. Upgrade (₹20/month or ₹99 lifetime) for unlimited!`);
          return;
        }
        record = await saveVoiceProjectToCloud(user.uid, record);
        setProject(record);
        setSavedProjects((prev) => [record, ...prev.filter((i) => i.id !== record.id)]);
        showToast('success', `"${record.title}" saved to your cloud library`);
      } else {
        setProject(record);
        const nextList = [record, ...readLocalProjects().filter((i) => i.id !== record.id)].slice(0, 30);
        writeLocalProjects(nextList);
        setSavedProjects(nextList);
        showToast('success', `"${record.title}" saved locally`);
      }
    } catch (err) {
      console.error('Failed to save project:', err);
      showToast('error', 'Could not save script right now.');
    } finally {
      setIsSaving(false);
    }
  }, [project, user, profileReadyUid, savedProjects, isPremium, showToast]);

  const handleDeleteProject = useCallback(
    async (target: VoiceProject) => {
      try {
        if (target.source === 'cloud' && user && profileReadyUid === user.uid) {
          await deleteVoiceProjectFromCloud(user.uid, target.id);
        }
        const nextLocal = readLocalProjects().filter((i) => i.id !== target.id);
        writeLocalProjects(nextLocal);
        setSavedProjects((prev) => prev.filter((i) => i.id !== target.id));
        showToast('success', `Deleted "${target.title}"`);
      } catch {
        showToast('error', 'Could not delete script.');
      }
    },
    [user, profileReadyUid, showToast]
  );

  const handleDuplicateProject = useCallback(
    (target: VoiceProject) => {
      const copy: VoiceProject = {
        ...(JSON.parse(JSON.stringify(target)) as VoiceProject),
        id: `voice-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: `${target.title} (Copy)`.slice(0, 80),
        updatedAtMs: Date.now(),
        source: 'local',
      };
      setProject(copy);
      setActiveView('studio');
      showToast('success', `Duplicated "${target.title}"`);
    },
    [showToast]
  );

  const handleSubmitPremiumRequest = useCallback(
    async (utr: string, note: string, planId: PremiumPlanId) => {
      if (!user) throw new Error('Please sign in first.');
      const record = await submitPremiumRequest(user, utr, note, planId);
      setMyPremiumRequest(record);
      showToast(
        'success',
        `${planId === 'monthly' ? '₹20 (1 Month)' : '₹99 (Lifetime)'} payment request submitted! Waiting for admin approval.`
      );
    },
    [user, showToast]
  );

  const handleRefreshPremiumStatus = useCallback(async () => {
    if (!user) return;
    try {
      const [profile, req] = await Promise.all([
        ensureUserProfile(user, theme),
        getMyPremiumRequest(user.uid).catch(() => null),
      ]);
      const now = Date.now();
      setRawIsPremium(profile.isPremium);
      setPremiumPlan(profile.premiumPlan ?? null);
      setPremiumExpiresAtMs(profile.premiumExpiresAtMs ?? null);
      setExpiryTickMs(now);
      setMyPremiumRequest(req);
      const active = isUserPremiumActive(
        profile.isPremium,
        profile.premiumPlan,
        profile.premiumExpiresAtMs,
        now
      );
      if (active) {
        expiryNotifiedRef.current = false;
        showToast('success', 'Premium is now active on your account!');
      } else if (
        isUserPremiumExpired(
          profile.isPremium,
          profile.premiumPlan,
          profile.premiumExpiresAtMs,
          now
        )
      ) {
        showToast('error', 'Your ₹20 1-Month Pass has expired.');
      } else {
        showToast('success', 'Status refreshed — still awaiting admin approval.');
      }
    } catch {
      showToast('error', 'Could not refresh status.');
    }
  }, [user, theme, showToast]);

  const handleSignIn = useCallback(async () => {
    try {
      await signInWithGoogle();
      showToast('success', 'Signed in — cloud sync enabled');
    } catch {
      showToast('error', 'Sign-in was cancelled or blocked.');
    }
  }, [showToast]);

  const handleSignOut = useCallback(async () => {
    try {
      await logOut();
      showToast('success', 'Signed out');
    } catch {
      showToast('error', 'Could not sign out.');
    }
  }, [showToast]);

  return (
    <div className="min-h-screen app-ambient-bg flex flex-col">
      <Header
        activeView={activeView}
        onNavigate={setActiveView}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        user={user}
        authLoading={authLoading}
        isPremium={isPremium}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        onOpenPremium={() => setPremiumModalOpen(true)}
        onOpenAdmin={() => setAdminPanelOpen(true)}
        savedCount={savedProjects.length}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeView === 'studio' && (
          <VoiceStudioPage
            project={project}
            isPremium={isPremium}
            isGenerating={isGenerating}
            isSaving={isSaving}
            error={error}
            audioUrl={audioUrl}
            audioDurationSec={audioDurationSec}
            previewingVoiceId={previewingVoiceId}
            onUpdateProject={handleUpdateProject}
            onGenerateVoice={handleGenerateVoice}
            onPreviewVoice={handlePreviewVoice}
            onSaveProject={handleSaveProject}
            onDownloadAudio={handleDownloadAudio}
            onOpenPremium={() => setPremiumModalOpen(true)}
            onOpenVoices={() => setActiveView('voices')}
          />
        )}

        {activeView === 'voices' && (
          <VoiceLibraryPage
            selectedVoiceId={project.voiceId}
            isPremium={isPremium}
            previewingVoiceId={previewingVoiceId}
            onPreviewVoice={handlePreviewVoice}
            onSelectAndOpenStudio={(voiceId) => {
              handleUpdateProject({ voiceId });
              setActiveView('studio');
            }}
            onOpenPremium={() => setPremiumModalOpen(true)}
          />
        )}

        {activeView === 'dialogue' && (
          <DialogueStudioPage
            lines={project.dialogueLines ?? []}
            speaker1VoiceId={project.voiceId}
            speaker2VoiceId={project.speaker2VoiceId || 'aarav'}
            onChangeSpeaker1={(id) => handleUpdateProject({ voiceId: id })}
            onChangeSpeaker2={(id) => handleUpdateProject({ speaker2VoiceId: id })}
            onChangeLines={(lines: DialogueLine[]) => handleUpdateProject({ dialogueLines: lines })}
          />
        )}

        {activeView === 'history' && (
          <HistoryPage
            projects={savedProjects}
            activeProjectId={project.id}
            isSignedIn={Boolean(user)}
            onSignIn={handleSignIn}
            onLoadProject={(target) => {
              setProject(target);
              setActiveView('studio');
              showToast('success', `Loaded "${target.title}"`);
            }}
            onDuplicateProject={handleDuplicateProject}
            onDeleteProject={handleDeleteProject}
          />
        )}
      </main>

      <Footer onNavigate={setActiveView} />

      <PremiumModal
        isOpen={premiumModalOpen}
        onClose={() => setPremiumModalOpen(false)}
        user={user}
        isPremium={isPremium}
        premiumPlan={premiumPlan}
        premiumExpiresAtMs={premiumExpiresAtMs}
        premiumExpired={premiumExpired}
        request={myPremiumRequest}
        onSignIn={handleSignIn}
        onSubmitPayment={handleSubmitPremiumRequest}
        onRefreshStatus={handleRefreshPremiumStatus}
      />

      <AdminPanel
        isOpen={adminPanelOpen}
        onClose={() => setAdminPanelOpen(false)}
        user={user}
        onSignIn={handleSignIn}
        onCurrentUserPremiumChanged={(grant: AdminPremiumGrantResult) => {
          setRawIsPremium(grant.isPremium);
          setPremiumPlan(grant.premiumPlan);
          setPremiumExpiresAtMs(grant.premiumExpiresAtMs);
          setExpiryTickMs(Date.now());
          expiryNotifiedRef.current = false;
        }}
      />

      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-2xl border backdrop-blur-xl text-sm font-medium max-w-sm page-enter ${
            toast.type === 'success'
              ? 'bg-emerald-950/90 border-emerald-500/40 text-emerald-100'
              : 'bg-rose-950/90 border-rose-500/40 text-rose-100'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          )}
          <span className="flex-1">{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
