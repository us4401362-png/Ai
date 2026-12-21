import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Crown,
  Download,
  Loader2,
  Mic,
  Pause,
  Play,
  Save,
  Search,
  Sparkles,
  Trash2,
  Volume2,
  Wand2,
} from 'lucide-react';
import studioHeroMic from '../assets/images/studio_hero_mic_1797839412550.jpg';
import { AudioVisualizer } from '../components/AudioVisualizer';
import {
  getVoiceById,
  LANGUAGE_OPTIONS,
  STYLE_PRESETS,
  VOICE_CATEGORY_TABS,
  VOICE_PERSONAS,
  type VoiceCategory,
} from '../config/voices';
import type { SpeechSpeed, VoiceProject } from '../types';

interface VoiceStudioPageProps {
  project: VoiceProject;
  isPremium: boolean;
  isGenerating: boolean;
  isSaving: boolean;
  error: string | null;
  audioUrl: string | null;
  audioDurationSec: number;
  previewingVoiceId: string | null;
  onUpdateProject: (patch: Partial<VoiceProject>) => void;
  onGenerateVoice: () => Promise<void>;
  onPreviewVoice: (voiceId: string) => Promise<void>;
  onSaveProject: () => void;
  onDownloadAudio: () => void;
  onOpenPremium: () => void;
  onOpenVoices: () => void;
}

const SAMPLE_SCRIPTS = [
  {
    label: 'Teacher Mode',
    text: 'Bachon, dhyan se samjhiye — aaj hum ek bahut hi zaroori topic seekhenge. Apni notebook kholiye aur mere saath ek-ek step note kijiye.',
  },
  {
    label: 'GF Mode',
    text: 'Hey jaan, aaj itni der se baat kyun nahi ki? Tumhe pata hai na main subah se tumhare call ka wait kar rahi thi… ab jaldi se pyar se hello bolo!',
  },
  {
    label: 'Angry Mode',
    text: 'Bas bahut ho gaya! Har baar ek hi bahana mat banao — maine teen din pehle kaam diya tha aur abhi tak kuch nahi hua!',
  },
  {
    label: 'Professional',
    text: 'Thank you everyone for joining today. In this brief review, we will cover our growth milestones, operational wins, and key priorities for next quarter.',
  },
  {
    label: 'Funny',
    text: 'Bhai, subah paanch baje ka alarm maine bade josh mein lagaya tha… par jaise hi alarm baja, mera dimag bola — bhai tu so ja, duniya kal bhi yahin rahegi!',
  },
  {
    label: 'Kids Story',
    text: 'Mummy mummy dekho! Aaj school ke garden mein ek chhoti si rang-birangi titli mere haath par aakar baith gayi. Woh bilkul jaadu wali pari jaisi lag rahi thi!',
  },
  {
    label: 'Deep Trailer',
    text: 'Jab saare raaste band ho jaate hain… aur andhera har taraf chha jata hai… tab ek aisi awaaz uthti hai jo itihaas badal deti hai.',
  },
];

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function VoiceStudioPage({
  project,
  isPremium,
  isGenerating,
  isSaving,
  error,
  audioUrl,
  audioDurationSec,
  previewingVoiceId,
  onUpdateProject,
  onGenerateVoice,
  onPreviewVoice,
  onSaveProject,
  onDownloadAudio,
  onOpenPremium,
  onOpenVoices,
}: VoiceStudioPageProps) {
  const [categoryFilter, setCategoryFilter] = useState<'all' | VoiceCategory>('all');
  const [genderFilter, setGenderFilter] = useState<'all' | 'female' | 'male'>('all');
  const [voiceSearch, setVoiceSearch] = useState('');
  const [visibleLimit, setVisibleLimit] = useState(28);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [copied, setCopied] = useState(false);

  // Inline AI Script Writer
  const [showWriter, setShowWriter] = useState(false);
  const [writerTopic, setWriterTopic] = useState('');
  const [writingScript, setWritingScript] = useState(false);
  const [writerError, setWriterError] = useState<string | null>(null);

  // Real HTML5 audio + AnalyserNode visualizer
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const srcNodeRef = useRef<MediaElementAudioSourceNode | null>(null);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  const selectedVoice = getVoiceById(project.voiceId);

  const visibleVoices = useMemo(() => {
    const q = voiceSearch.trim().toLowerCase();
    return VOICE_PERSONAS.filter((v) => {
      if (categoryFilter !== 'all' && v.category !== categoryFilter) return false;
      if (genderFilter !== 'all' && v.gender !== genderFilter) return false;
      if (!q) return true;
      return (
        v.name.toLowerCase().includes(q) ||
        v.role.toLowerCase().includes(q) ||
        v.tone.toLowerCase().includes(q) ||
        v.badgeLabel.toLowerCase().includes(q)
      );
    });
  }, [categoryFilter, genderFilter, voiceSearch]);

  const displayedVoices = visibleVoices.slice(0, visibleLimit);
  const remainingVoices = Math.max(0, visibleVoices.length - displayedVoices.length);

  const wordCount = useMemo(
    () => project.script.trim().split(/\s+/).filter(Boolean).length,
    [project.script]
  );
  const estSeconds = Math.round(wordCount / 2.3);

  useEffect(() => {
    const el = audioElRef.current;
    if (!el) return;
    el.playbackRate = playbackRate;
  }, [playbackRate]);

  useEffect(() => {
    const el = audioElRef.current;
    if (!el || !audioUrl) {
      setIsPlaying(false);
      setCurrentTime(0);
      return;
    }
    el.load();
    el.playbackRate = playbackRate;
    void el
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  }, [audioUrl]);

  const ensureAnalyser = () => {
    const el = audioElRef.current;
    if (!el) return;
    if (!ctxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const node = ctx.createAnalyser();
      node.fftSize = 256;
      node.smoothingTimeConstant = 0.8;
      const src = ctx.createMediaElementSource(el);
      src.connect(node);
      node.connect(ctx.destination);
      ctxRef.current = ctx;
      srcNodeRef.current = src;
      setAnalyser(node);
    }
    if (ctxRef.current.state === 'suspended') {
      void ctxRef.current.resume();
    }
  };

  useEffect(() => {
    return () => {
      try {
        srcNodeRef.current?.disconnect();
      } catch {
        // ignore
      }
      ctxRef.current?.close().catch(() => {});
    };
  }, []);

  const togglePlay = () => {
    const el = audioElRef.current;
    if (!el || !audioUrl) return;
    ensureAnalyser();
    if (el.paused) {
      void el.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  const handleAiWriteScript = async (e: React.FormEvent) => {
    e.preventDefault();
    if (writerTopic.trim().length < 3) return;
    setWritingScript(true);
    setWriterError(null);
    try {
      const langLabel =
        LANGUAGE_OPTIONS.find((l) => l.code === project.languageCode)?.label || 'Hindi / Hinglish';
      const styleLabel =
        STYLE_PRESETS.find((s) => s.id === project.styleId)?.label || 'Natural';
      const res = await fetch('/api/write-script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: writerTopic.trim(),
          language: langLabel,
          tone: styleLabel,
          format: 'single',
        }),
      });
      const json = (await res.json()) as { title?: string; script?: string; error?: string };
      if (!res.ok || !json.script) {
        setWriterError(json.error || 'Could not write script right now.');
        return;
      }
      onUpdateProject({
        title: json.title || project.title,
        script: json.script,
      });
      setShowWriter(false);
      setWriterTopic('');
    } catch {
      setWriterError('Network error while writing script.');
    } finally {
      setWritingScript(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(project.script);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const effectiveDuration = Math.max(audioDurationSec, audioElRef.current?.duration || 0);

  return (
    <div className="space-y-7 page-enter">
      {/* Editorial Studio Photographic Hero */}
      <section className="relative rounded-2xl overflow-hidden bg-zinc-950 border border-black/10 dark:border-white/10 min-h-[210px] sm:min-h-[240px] flex items-end">
        <img
          src={studioHeroMic}
          alt="Condenser microphone inside a warm acoustic recording studio"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-75"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#09090b]/95 via-[#09090b]/75 to-[#09090b]/25"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#09090b]/90 via-transparent to-transparent"
        />

        <div className="relative z-10 w-full p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-amber-300/95 tracking-wide">
              <span>{VOICE_PERSONAS.length} Voice Artists</span>
              <span aria-hidden="true">·</span>
              <span>10 Languages</span>
              <span aria-hidden="true">·</span>
              <span>{STYLE_PRESETS.length} Modes</span>
              <span aria-hidden="true">·</span>
              <span>24kHz WAV</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight text-white leading-[1.08]">
              Turn Any Script Into <span className="hero-gradient-text">Studio-Grade Voice.</span>
            </h1>
            <p className="text-sm text-zinc-300 max-w-xl leading-relaxed">
              Teacher, Professional, GF / Romantic, Angry, Funny, Emotional, Kids, Elder, Deep & Horror — ready to play and download in seconds.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onSaveProject}
              disabled={isSaving}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border border-white/20 bg-white/10 text-white hover:bg-white/20 backdrop-blur-md transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>{isSaving ? 'Saving...' : 'Save Script'}</span>
            </button>
            <button
              type="button"
              onClick={onDownloadAudio}
              disabled={!audioUrl}
              className="btn-download-green inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white cursor-pointer disabled:opacity-45 whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>Export WAV</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Studio Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Script Composer & Playback Deck */}
        <div className="lg:col-span-7 space-y-6">
          <section className="glass-panel rounded-2xl overflow-hidden">
            {/* Top Bar of Script Sheet */}
            <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-black/[0.07] dark:border-white/[0.08] flex flex-wrap items-end justify-between gap-3">
              <div className="flex-1 min-w-[180px]">
                <label className="block text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                  Script title
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={project.title}
                  onChange={(e) => onUpdateProject({ title: e.target.value })}
                  placeholder="Untitled Voiceover"
                  className="w-full text-xl font-bold tracking-tight bg-transparent text-[#111318] dark:text-white focus:outline-none placeholder:text-zinc-400"
                />
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowWriter((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-amber-500/15 text-amber-800 dark:text-amber-300 hover:bg-amber-500/25 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI Write</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  title="Copy script"
                  aria-label="Copy script"
                  className="w-9 h-9 rounded-lg text-zinc-500 dark:text-zinc-400 hover:bg-black/5 dark:hover:bg-white/10 hover:text-[#111318] dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateProject({ script: '' })}
                  title="Clear script"
                  aria-label="Clear script"
                  className="w-9 h-9 rounded-lg text-zinc-500 dark:text-zinc-400 hover:bg-rose-500/10 hover:text-rose-500 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              {/* Inline AI Script Writer */}
              {showWriter && (
                <form
                  onSubmit={handleAiWriteScript}
                  className="rounded-xl p-4 bg-amber-500/[0.07] border border-amber-500/25 space-y-2.5"
                >
                  <p className="text-xs font-semibold text-amber-900 dark:text-amber-200">
                    Topic likhein — AI turant bolne layak clean script bana dega
                  </p>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      maxLength={260}
                      value={writerTopic}
                      onChange={(e) => setWriterTopic(e.target.value)}
                      placeholder="e.g. Funny morning routine in Hinglish"
                      className="flex-1 h-10 px-3 rounded-lg text-sm bg-white dark:bg-zinc-950 border border-black/15 dark:border-white/15 text-[#111318] dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                    <button
                      type="submit"
                      disabled={writingScript || writerTopic.trim().length < 3}
                      className="h-10 px-4 rounded-lg text-xs font-bold text-zinc-950 btn-brand-gradient inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-55 whitespace-nowrap"
                    >
                      {writingScript ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Wand2 className="w-3.5 h-3.5" />
                      )}
                      <span>{writingScript ? 'Writing...' : 'Write Script'}</span>
                    </button>
                  </div>
                  {writerError && (
                    <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{writerError}</p>
                  )}
                </form>
              )}

              {/* Script Input */}
              <textarea
                rows={8}
                maxLength={4000}
                value={project.script}
                onChange={(e) => onUpdateProject({ script: e.target.value })}
                placeholder="Apna script yahan likhein ya paste karein… (Hindi, Hinglish, English, Punjabi, Marathi, Bengali, Tamil, etc.)"
                className="w-full rounded-xl p-4 text-[15px] leading-[1.65] font-normal bg-[#f6f5f2] dark:bg-[#09090b] border border-black/[0.08] dark:border-white/[0.09] text-[#111318] dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-amber-500/70 resize-y"
              />

              {/* Quick Sample Tabs + Tabular Word Metrics */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {SAMPLE_SCRIPTS.map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => onUpdateProject({ script: s.text })}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-zinc-600 dark:text-zinc-300 bg-black/[0.04] dark:bg-white/[0.05] hover:bg-amber-500/15 hover:text-amber-800 dark:hover:text-amber-300 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
                <span className="font-mono tabular-nums text-[11px] text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
                  {wordCount} words · ~{estSeconds}s · {project.script.length}/4000
                </span>
              </div>

              {/* Studio Parameter Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t border-black/[0.07] dark:border-white/[0.08]">
                <div>
                  <label className="block text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">
                    Language
                  </label>
                  <select
                    value={project.languageCode}
                    onChange={(e) => onUpdateProject({ languageCode: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg text-xs font-semibold bg-[#f6f5f2] dark:bg-zinc-950 border border-black/10 dark:border-white/10 text-[#111318] dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/70"
                  >
                    {LANGUAGE_OPTIONS.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">
                    Emotion / Delivery
                  </label>
                  <select
                    value={project.styleId}
                    onChange={(e) => onUpdateProject({ styleId: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg text-xs font-semibold bg-[#f6f5f2] dark:bg-zinc-950 border border-black/10 dark:border-white/10 text-[#111318] dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/70"
                  >
                    {STYLE_PRESETS.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">
                    Speaking Pace
                  </label>
                  <div className="grid grid-cols-3 gap-1 bg-[#f6f5f2] dark:bg-zinc-950 p-1 rounded-lg border border-black/10 dark:border-white/10">
                    {(['slow', 'normal', 'fast'] as SpeechSpeed[]).map((spd) => (
                      <button
                        key={spd}
                        type="button"
                        onClick={() => onUpdateProject({ speed: spd })}
                        className={`py-1.5 rounded-md text-xs font-semibold capitalize transition-all cursor-pointer ${
                          project.speed === spd
                            ? 'bg-[#111318] text-white dark:bg-amber-500 dark:text-zinc-950 shadow-sm'
                            : 'text-zinc-600 dark:text-zinc-400 hover:text-[#111318] dark:hover:text-white'
                        }`}
                      >
                        {spd}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {error && (
                <div className="rounded-lg px-4 py-2.5 text-xs font-medium bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300">
                  {error}
                </div>
              )}

              {/* Primary Generate Trigger */}
              <button
                type="button"
                onClick={onGenerateVoice}
                disabled={isGenerating || project.script.trim().length < 2}
                className="w-full h-12 btn-brand-gradient rounded-xl text-sm sm:text-[15px] font-bold text-zinc-950 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55"
              >
                {isGenerating ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Mic className="w-5 h-5 stroke-[2.2]" />
                )}
                <span>
                  {isGenerating
                    ? `Recording ${selectedVoice.name}'s Voice…`
                    : `Generate Voice as ${selectedVoice.name}`}
                </span>
              </button>
            </div>
          </section>

          {/* Studio Playback Deck (with compact Download right next to Play) */}
          <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0 ring-2 ring-white/15"
                  style={{ backgroundColor: selectedVoice.accentColor }}
                >
                  {selectedVoice.name[0]}
                </div>
                <div>
                  <div className="text-sm font-bold text-[#111318] dark:text-white">
                    {selectedVoice.name}
                  </div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">
                    {audioUrl
                      ? `${selectedVoice.badgeLabel} · ${selectedVoice.role} · Ready`
                      : `${selectedVoice.badgeLabel} · ${selectedVoice.role}`}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 bg-[#f6f5f2] dark:bg-zinc-950 p-1 rounded-lg border border-black/10 dark:border-white/10">
                {[0.85, 1, 1.15, 1.25].map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => setPlaybackRate(rate)}
                    className={`px-2 py-1 rounded-md font-mono tabular-nums text-[11px] font-semibold transition-colors cursor-pointer ${
                      playbackRate === rate
                        ? 'bg-[#111318] text-white dark:bg-amber-500 dark:text-zinc-950'
                        : 'text-zinc-500 dark:text-zinc-400 hover:text-[#111318] dark:hover:text-white'
                    }`}
                  >
                    {rate}x
                  </button>
                ))}
              </div>
            </div>

            <AudioVisualizer analyser={analyser} isPlaying={isPlaying} bpm={100} />

            <audio
              ref={audioElRef}
              src={audioUrl || undefined}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setIsPlaying(false)}
              onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
              className="hidden"
            />

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={togglePlay}
                disabled={!audioUrl}
                aria-label={isPlaying ? 'Pause voice audio' : 'Play voice audio'}
                className="w-11 h-11 rounded-xl btn-nav-gradient text-white flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-40"
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4 fill-current" />
                ) : (
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                )}
              </button>

              <div className="flex-1 space-y-1 min-w-0">
                <input
                  type="range"
                  min={0}
                  max={effectiveDuration > 0 ? effectiveDuration : 1}
                  step={0.1}
                  value={Math.min(currentTime, effectiveDuration || 1)}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (audioElRef.current) audioElRef.current.currentTime = v;
                    setCurrentTime(v);
                  }}
                  disabled={!audioUrl}
                  className="w-full accent-amber-500 cursor-pointer disabled:opacity-40"
                />
                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(effectiveDuration)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={onDownloadAudio}
                disabled={!audioUrl}
                title="Download WAV audio"
                aria-label="Download WAV audio"
                className="btn-download-green h-11 px-3.5 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-40 whitespace-nowrap"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">Download</span>
              </button>
            </div>
          </section>
        </div>

        {/* Right: Talent Booth Voice Rack */}
        <section className="glass-panel rounded-2xl overflow-hidden lg:col-span-5">
          <div className="px-5 pt-5 pb-4 border-b border-black/[0.07] dark:border-white/[0.08] space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-[#111318] dark:text-white tracking-tight">
                  Voice Booth
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {VOICE_PERSONAS.length} artists · Teacher, Pro, GF, Angry, Kids & more
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenVoices}
                className="text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer whitespace-nowrap"
              >
                Browse All
              </button>
            </div>

            {/* Quick Search + Gender Filter */}
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={voiceSearch}
                  onChange={(e) => {
                    setVoiceSearch(e.target.value);
                    setVisibleLimit(28);
                  }}
                  placeholder="Search name, teacher, GF, angry..."
                  className="w-full h-9 pl-8 pr-2.5 rounded-lg text-xs bg-[#f6f5f2] dark:bg-zinc-950 border border-black/10 dark:border-white/10 text-[#111318] dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/60"
                />
              </div>
              <div className="flex items-center bg-[#f6f5f2] dark:bg-zinc-950 p-0.5 rounded-lg border border-black/10 dark:border-white/10 shrink-0">
                {(['all', 'female', 'male'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => {
                      setGenderFilter(g);
                      setVisibleLimit(28);
                    }}
                    className={`px-2 py-1 rounded-md text-[11px] font-semibold capitalize cursor-pointer ${
                      genderFilter === g
                        ? 'bg-[#111318] text-white dark:bg-amber-500 dark:text-zinc-950'
                        : 'text-zinc-500 dark:text-zinc-400'
                    }`}
                  >
                    {g === 'all' ? 'All' : g === 'female' ? 'F' : 'M'}
                  </button>
                ))}
              </div>
            </div>

            {/* Category Mode Filter Tabs */}
            <div className="flex flex-wrap gap-1">
              {VOICE_CATEGORY_TABS.map((tab) => {
                const count =
                  tab.id === 'all'
                    ? VOICE_PERSONAS.length
                    : VOICE_PERSONAS.filter((v) => v.category === tab.id).length;
                const active = categoryFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setCategoryFilter(tab.id);
                      setVisibleLimit(28);
                    }}
                    className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#111318] text-white dark:bg-amber-500 dark:text-zinc-950'
                        : 'text-zinc-600 dark:text-zinc-400 hover:bg-black/[0.05] dark:hover:bg-white/[0.06] hover:text-[#111318] dark:hover:text-white'
                    }`}
                  >
                    {tab.label} <span className="opacity-70 font-mono tabular-nums">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Crisp Hairline-Separated Artist Rows */}
          <div className="divide-y divide-black/[0.06] dark:divide-white/[0.06] max-h-[580px] overflow-y-auto studio-scroll">
            {displayedVoices.map((voice) => {
              const active = project.voiceId === voice.id;
              const locked = Boolean(voice.isPremium && !isPremium);
              const isPreviewing = previewingVoiceId === voice.id;
              return (
                <div
                  key={voice.id}
                  onClick={() => {
                    if (locked) onOpenPremium();
                    else onUpdateProject({ voiceId: voice.id });
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      if (locked) onOpenPremium();
                      else onUpdateProject({ voiceId: voice.id });
                    }
                  }}
                  className={`px-5 py-3.5 transition-colors flex items-center gap-3.5 cursor-pointer ${
                    active
                      ? 'bg-amber-500/[0.11] dark:bg-amber-500/[0.12]'
                      : 'hover:bg-black/[0.025] dark:hover:bg-white/[0.035]'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0 transition-transform ${
                      active ? 'ring-2 ring-amber-500 ring-offset-2 ring-offset-white dark:ring-offset-[#121215]' : ''
                    }`}
                    style={{ backgroundColor: voice.accentColor }}
                  >
                    {voice.name[0]}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[#111318] dark:text-white truncate">
                        {voice.name}
                      </span>
                      <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
                        {voice.badgeLabel}
                      </span>
                      {locked && (
                        <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" aria-label="Pro voice" />
                      )}
                    </div>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                      {voice.role} · {voice.tone}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      void onPreviewVoice(voice.id);
                    }}
                    disabled={isPreviewing}
                    title={`Preview ${voice.name}`}
                    aria-label={`Preview ${voice.name}`}
                    className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:opacity-50 ${
                      isPreviewing
                        ? 'bg-amber-500 text-zinc-950'
                        : 'bg-black/[0.05] dark:bg-white/[0.08] text-zinc-700 dark:text-zinc-200 hover:bg-amber-500 hover:text-zinc-950'
                    }`}
                  >
                    {isPreviewing ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              );
            })}
            {displayedVoices.length === 0 && (
              <div className="px-5 py-10 text-center text-xs text-zinc-500 dark:text-zinc-400">
                No voices found. Try another name or mode.
              </div>
            )}
          </div>

          {remainingVoices > 0 && (
            <div className="p-3 border-t border-black/[0.07] dark:border-white/[0.08]">
              <button
                type="button"
                onClick={() => setVisibleLimit((prev) => prev + 36)}
                className="w-full py-2 rounded-lg text-xs font-semibold bg-black/[0.04] dark:bg-white/[0.06] text-[#111318] dark:text-zinc-200 hover:bg-amber-500/15 hover:text-amber-700 dark:hover:text-amber-300 transition-colors cursor-pointer"
              >
                Show More Voices ({remainingVoices} left)
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
