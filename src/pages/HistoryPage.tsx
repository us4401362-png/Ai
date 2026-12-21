import {
  Cloud,
  Copy,
  FolderOpen,
  HardDrive,
  LogIn,
  Mic,
  Trash2,
} from 'lucide-react';
import { getVoiceById } from '../config/voices';
import type { VoiceProject } from '../types';

interface HistoryPageProps {
  projects: VoiceProject[];
  activeProjectId: string;
  isSignedIn: boolean;
  onSignIn: () => void;
  onLoadProject: (project: VoiceProject) => void;
  onDuplicateProject: (project: VoiceProject) => void;
  onDeleteProject: (project: VoiceProject) => void;
}

export function HistoryPage({
  projects,
  activeProjectId,
  isSignedIn,
  onSignIn,
  onLoadProject,
  onDuplicateProject,
  onDeleteProject,
}: HistoryPageProps) {
  return (
    <div className="space-y-6 page-enter">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-medium text-amber-700 dark:text-amber-400">
            Script Archive · {projects.length} Saved
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111318] dark:text-white">
            Saved Scripts & Voices
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {isSignedIn
              ? 'Synced with your Google account across devices.'
              : 'Stored locally in this browser. Sign in to sync scripts to the cloud.'}
          </p>
        </div>

        {!isSignedIn && (
          <button
            type="button"
            onClick={onSignIn}
            className="btn-brand-gradient inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-zinc-950 cursor-pointer whitespace-nowrap shrink-0"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign in for Cloud Sync</span>
          </button>
        )}
      </div>

      {projects.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center space-y-2.5">
          <Mic className="w-8 h-8 text-zinc-400 mx-auto" />
          <p className="text-base font-bold text-[#111318] dark:text-white">No saved scripts yet</p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Click “Save Script” in the Studio to keep your voiceover projects here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.map((p) => {
            const voice = getVoiceById(p.voiceId);
            const isCurrent = p.id === activeProjectId;
            return (
              <article
                key={p.id}
                className={`glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4 transition-all hover:-translate-y-0.5 ${
                  isCurrent ? 'ring-2 ring-amber-500' : ''
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-base text-[#111318] dark:text-white truncate">
                      {p.title}
                    </h3>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-500 dark:text-zinc-400 shrink-0">
                      {p.source === 'cloud' ? (
                        <>
                          <Cloud className="w-3.5 h-3.5 text-amber-500" />
                          <span>Cloud</span>
                        </>
                      ) : (
                        <>
                          <HardDrive className="w-3.5 h-3.5" />
                          <span>Local</span>
                        </>
                      )}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: voice.accentColor }}
                      aria-hidden="true"
                    />
                    <span className="font-semibold text-[#111318] dark:text-zinc-200">
                      {voice.name}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{p.languageCode}</span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">{p.speed}</span>
                  </div>

                  <p className="text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-300 line-clamp-3">
                    {p.script || '(Empty script)'}
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-black/[0.07] dark:border-white/[0.08]">
                  <button
                    type="button"
                    onClick={() => onLoadProject(p)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold text-white btn-nav-gradient cursor-pointer"
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    <span>Open in Studio</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicateProject(p)}
                    title="Duplicate script"
                    aria-label="Duplicate script"
                    className="w-9 h-9 rounded-xl bg-black/[0.05] dark:bg-white/[0.08] text-zinc-600 dark:text-zinc-300 hover:text-amber-500 flex items-center justify-center cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteProject(p)}
                    title="Delete script"
                    aria-label="Delete script"
                    className="w-9 h-9 rounded-xl bg-black/[0.05] dark:bg-white/[0.08] text-zinc-600 dark:text-zinc-300 hover:text-rose-500 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
