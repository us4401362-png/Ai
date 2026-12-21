import { Mail, Mic } from 'lucide-react';
import { VOICE_PERSONAS } from '../config/voices';
import type { StudioView } from '../types';

interface FooterProps {
  onNavigate: (view: StudioView) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="mt-14 border-t border-black/10 dark:border-white/10 bg-white/60 dark:bg-[#09090b]/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 text-sm">
          <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center text-zinc-950">
            <Mic className="w-3.5 h-3.5 stroke-[2.4]" />
          </span>
          <span className="font-semibold text-[#111318] dark:text-white">VoiceCraft Studio</span>
          <span aria-hidden="true" className="text-zinc-400 hidden sm:inline">
            ·
          </span>
          <span className="text-xs text-zinc-500 dark:text-zinc-400 hidden sm:inline">
            {VOICE_PERSONAS.length} AI Voices · 10 Languages
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-zinc-600 dark:text-zinc-400">
          <button
            type="button"
            onClick={() => onNavigate('studio')}
            className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors cursor-pointer"
          >
            Studio
          </button>
          <button
            type="button"
            onClick={() => onNavigate('voices')}
            className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors cursor-pointer"
          >
            Voices ({VOICE_PERSONAS.length})
          </button>
          <button
            type="button"
            onClick={() => onNavigate('dialogue')}
            className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors cursor-pointer"
          >
            Dialogue
          </button>
          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors cursor-pointer"
          >
            Saved
          </button>
          <a
            href="mailto:sudhanshuv135@gmail.com"
            className="inline-flex items-center gap-1.5 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>sudhanshuv135@gmail.com</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
