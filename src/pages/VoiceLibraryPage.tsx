import { useMemo, useState } from 'react';
import { ArrowRight, Crown, Loader2, Search, Volume2 } from 'lucide-react';
import waveArt from '../assets/images/voice_waveform_art_1797839411781.jpg';
import {
  VOICE_CATEGORY_TABS,
  VOICE_PERSONAS,
  type VoiceCategory,
} from '../config/voices';

interface VoiceLibraryPageProps {
  selectedVoiceId: string;
  isPremium: boolean;
  previewingVoiceId: string | null;
  onPreviewVoice: (voiceId: string) => Promise<void>;
  onSelectAndOpenStudio: (voiceId: string) => void;
  onOpenPremium: () => void;
}

export function VoiceLibraryPage({
  selectedVoiceId,
  isPremium,
  previewingVoiceId,
  onPreviewVoice,
  onSelectAndOpenStudio,
  onOpenPremium,
}: VoiceLibraryPageProps) {
  const [category, setCategory] = useState<'all' | VoiceCategory>('all');
  const [genderFilter, setGenderFilter] = useState<'all' | 'female' | 'male'>('all');
  const [search, setSearch] = useState('');
  const [visibleLimit, setVisibleLimit] = useState(24);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return VOICE_PERSONAS.filter((v) => {
      if (category !== 'all' && v.category !== category) return false;
      if (genderFilter !== 'all' && v.gender !== genderFilter) return false;
      if (!q) return true;
      return (
        v.name.toLowerCase().includes(q) ||
        v.role.toLowerCase().includes(q) ||
        v.tone.toLowerCase().includes(q) ||
        v.badgeLabel.toLowerCase().includes(q)
      );
    });
  }, [category, genderFilter, search]);

  const displayed = filtered.slice(0, visibleLimit);
  const remaining = Math.max(0, filtered.length - displayed.length);

  return (
    <div className="space-y-7 page-enter">
      {/* Editorial Header Banner */}
      <section className="relative rounded-2xl overflow-hidden bg-zinc-950 border border-black/10 dark:border-white/10">
        <img
          src={waveArt}
          alt="Sculpted brass acoustic waveform architecture"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#09090b]/95 via-[#09090b]/80 to-[#09090b]/40"
        />

        <div className="relative z-10 p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="text-xs font-medium text-amber-300 tracking-wide">
                Voice Talent Directory · {VOICE_PERSONAS.length} Artists
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
                Find the Exact Voice You Hear
              </h1>
              <p className="text-sm text-zinc-300 max-w-xl">
                Teacher, Professional, GF / Romantic, Angry, Funny, Emotional, Kids, Elder, Deep & Horror — preview before recording.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="relative w-full sm:w-56">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setVisibleLimit(24);
                  }}
                  placeholder="Search name or mode..."
                  className="w-full h-10 pl-10 pr-3.5 rounded-xl text-xs bg-black/55 border border-white/20 text-white placeholder:text-zinc-400 backdrop-blur-md focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div className="flex items-center bg-black/50 border border-white/20 p-0.5 rounded-xl shrink-0">
                {(['all', 'female', 'male'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => {
                      setGenderFilter(g);
                      setVisibleLimit(24);
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold capitalize cursor-pointer ${
                      genderFilter === g
                        ? 'bg-amber-500 text-zinc-950'
                        : 'text-zinc-200 hover:bg-white/10'
                    }`}
                  >
                    {g === 'all' ? 'All' : g === 'female' ? 'Female' : 'Male'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {VOICE_CATEGORY_TABS.map((tab) => {
              const count =
                tab.id === 'all'
                  ? VOICE_PERSONAS.length
                  : VOICE_PERSONAS.filter((v) => v.category === tab.id).length;
              const active = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setCategory(tab.id);
                    setVisibleLimit(24);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all whitespace-nowrap ${
                    active
                      ? 'bg-amber-500 text-zinc-950'
                      : 'bg-white/10 text-zinc-200 hover:bg-white/20 backdrop-blur-sm'
                  }`}
                >
                  {tab.label} <span className="font-mono tabular-nums opacity-75">{count}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Voice Talent Grid */}
      {filtered.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center space-y-2">
          <p className="text-base font-bold text-[#111318] dark:text-white">No voices match “{search}”</p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Try clearing your search or switching to All categories.
          </p>
        </div>
      ) : (
        <>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayed.map((voice) => {
            const isSelected = selectedVoiceId === voice.id;
            const locked = Boolean(voice.isPremium && !isPremium);
            const isPreviewing = previewingVoiceId === voice.id;
            return (
              <article
                key={voice.id}
                className={`glass-panel rounded-2xl p-5 flex flex-col justify-between gap-5 transition-all hover:-translate-y-0.5 ${
                  isSelected ? 'ring-2 ring-amber-500' : ''
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <div
                        className="w-12 h-12 rounded-full flex items-center justify-center text-white font-extrabold text-lg shrink-0 shadow-md"
                        style={{ backgroundColor: voice.accentColor }}
                      >
                        {voice.name[0]}
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-[#111318] dark:text-white leading-tight">
                          {voice.name}
                        </h3>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                          {voice.badgeLabel} · {voice.role}
                        </p>
                      </div>
                    </div>
                    {locked && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400 shrink-0">
                        <Crown className="w-3.5 h-3.5" />
                        <span>Pro</span>
                      </span>
                    )}
                  </div>

                  <p className="text-[13px] leading-relaxed italic text-zinc-600 dark:text-zinc-300">
                    “{voice.sampleLine}”
                  </p>
                </div>

                <div className="flex items-center gap-2.5 pt-3 border-t border-black/[0.07] dark:border-white/[0.08]">
                  <button
                    type="button"
                    onClick={() => void onPreviewVoice(voice.id)}
                    disabled={isPreviewing}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold border border-black/15 dark:border-white/15 text-[#111318] dark:text-white hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                  >
                    {isPreviewing ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )}
                    <span>{isPreviewing ? 'Playing…' : 'Preview'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (locked) onOpenPremium();
                      else onSelectAndOpenStudio(voice.id);
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold text-zinc-950 btn-brand-gradient cursor-pointer whitespace-nowrap"
                  >
                    <span>{locked ? 'Unlock ₹20+' : isSelected ? 'Selected' : 'Use Voice'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
        {remaining > 0 && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={() => setVisibleLimit((prev) => prev + 36)}
              className="px-6 py-3 rounded-xl text-sm font-bold border border-black/15 dark:border-white/15 bg-white dark:bg-[#121215] text-[#111318] dark:text-white hover:border-amber-500/60 hover:text-amber-600 dark:hover:text-amber-400 transition-colors cursor-pointer"
            >
              Load More Voices ({remaining} remaining)
            </button>
          </div>
        )}
        </>
      )}
    </div>
  );
}
