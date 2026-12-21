import { useRef, useState } from 'react';
import {
  Download,
  Loader2,
  Play,
  Plus,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';
import podcastBanner from '../assets/images/voice_podcast_banner_1797839412501.jpg';
import { getVoiceById, VOICE_CATEGORY_TABS, VOICE_PERSONAS } from '../config/voices';
import type { DialogueLine } from '../types';

interface DialogueStudioPageProps {
  lines: DialogueLine[];
  speaker1VoiceId: string;
  speaker2VoiceId: string;
  onChangeSpeaker1: (id: string) => void;
  onChangeSpeaker2: (id: string) => void;
  onChangeLines: (lines: DialogueLine[]) => void;
}

export function DialogueStudioPage({
  lines,
  speaker1VoiceId,
  speaker2VoiceId,
  onChangeSpeaker1,
  onChangeSpeaker2,
  onChangeLines,
}: DialogueStudioPageProps) {
  const [topic, setTopic] = useState('');
  const [writing, setWriting] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const s1 = getVoiceById(speaker1VoiceId);
  const s2 = getVoiceById(speaker2VoiceId);

  const handleAiPodcastScript = async (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.trim().length < 3) return;
    setWriting(true);
    setError(null);
    try {
      const res = await fetch('/api/write-script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topic.trim(),
          language: 'Hindi / Hinglish',
          tone: 'Natural conversational podcast',
          format: 'dialogue',
        }),
      });
      const json = (await res.json()) as {
        lines?: Array<{ speaker: 1 | 2; text: string }>;
        error?: string;
      };
      if (!res.ok || !json.lines?.length) {
        setError(json.error || 'Could not generate dialogue script.');
        return;
      }
      onChangeLines(
        json.lines.map((l, idx) => ({
          id: `dlg-${Date.now()}-${idx}`,
          speaker: l.speaker === 2 ? 2 : 1,
          text: l.text,
        }))
      );
      setTopic('');
    } catch {
      setError('Network error while generating podcast script.');
    } finally {
      setWriting(false);
    }
  };

  const handleGenerateDialogue = async () => {
    const valid = lines.filter((l) => l.text.trim().length > 0);
    if (!valid.length) {
      setError('Please add at least one dialogue line.');
      return;
    }
    setGenerating(true);
    setError(null);
    try {
      const res = await fetch('/api/tts-dialogue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          speaker1: { name: s1.name, voice: s1.baseVoice, style: s1.stylePrompt },
          speaker2: { name: s2.name, voice: s2.baseVoice, style: s2.stylePrompt },
          lines: valid.map((l) => ({ speaker: l.speaker, text: l.text })),
        }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        setError(err.error || 'Could not generate dialogue audio.');
        return;
      }
      const blob = await res.blob();
      setAudioBlob(blob);
      setAudioUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return URL.createObjectURL(blob);
      });
      setTimeout(() => {
        void audioRef.current?.play().catch(() => {});
      }, 150);
    } catch {
      setError('Network error while generating dialogue.');
    } finally {
      setGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!audioBlob) return;
    const url = URL.createObjectURL(audioBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${s1.name.toLowerCase()}-${s2.name.toLowerCase()}-dialogue.wav`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1200);
  };

  return (
    <div className="space-y-7 page-enter">
      {/* Moody Podcast Booth Banner */}
      <section className="relative rounded-2xl overflow-hidden bg-zinc-950 border border-black/10 dark:border-white/10 min-h-[190px] flex items-end">
        <img
          src={podcastBanner}
          alt="Two broadcast microphones on a warm walnut podcast studio desk"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-70"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#09090b]/95 via-[#09090b]/75 to-[#09090b]/30"
        />

        <div className="relative z-10 w-full p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-amber-300 tracking-wide">
              Multi-Speaker Booth · Two Distinct Voices
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
              Podcast & Dialogue Studio
            </h1>
            <p className="text-sm text-zinc-300 max-w-xl">
              Pair any two voices from {VOICE_PERSONAS.length} artists — Teacher, Professional, GF, Angry, Kids, Elder, Deep, or Funny!
            </p>
          </div>

          <button
            type="button"
            onClick={handleDownload}
            disabled={!audioBlob}
            className="btn-download-green inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white cursor-pointer disabled:opacity-45 whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>Export WAV</span>
          </button>
        </div>
      </section>

      <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-6">
        {/* Speaker Casting Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-600 dark:text-zinc-300 flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full inline-block"
                style={{ backgroundColor: s1.accentColor }}
                aria-hidden="true"
              />
              <span>Speaker 1</span>
            </label>
            <select
              value={speaker1VoiceId}
              onChange={(e) => onChangeSpeaker1(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl text-sm font-semibold bg-[#f6f5f2] dark:bg-zinc-950 border border-black/10 dark:border-white/10 text-[#111318] dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/70"
            >
              {VOICE_CATEGORY_TABS.filter((t) => t.id !== 'all').map((tab) => {
                const items = VOICE_PERSONAS.filter((v) => v.category === tab.id);
                if (!items.length) return null;
                return (
                  <optgroup key={tab.id} label={`${tab.label} (${items.length})`}>
                    {items.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name} ({v.gender}) — {v.role}
                      </option>
                    ))}
                  </optgroup>
                );
              })}
              <optgroup label="Classic Male & Female">
                {VOICE_PERSONAS.filter((v) => v.category === 'female' || v.category === 'male').map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} ({v.gender}) — {v.role}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-600 dark:text-zinc-300 flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full inline-block"
                style={{ backgroundColor: s2.accentColor }}
                aria-hidden="true"
              />
              <span>Speaker 2</span>
            </label>
            <select
              value={speaker2VoiceId}
              onChange={(e) => onChangeSpeaker2(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl text-sm font-semibold bg-[#f6f5f2] dark:bg-zinc-950 border border-black/10 dark:border-white/10 text-[#111318] dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/70"
            >
              {VOICE_CATEGORY_TABS.filter((t) => t.id !== 'all').map((tab) => {
                const items = VOICE_PERSONAS.filter((v) => v.category === tab.id);
                if (!items.length) return null;
                return (
                  <optgroup key={tab.id} label={`${tab.label} (${items.length})`}>
                    {items.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name} ({v.gender}) — {v.role}
                      </option>
                    ))}
                  </optgroup>
                );
              })}
              <optgroup label="Classic Male & Female">
                {VOICE_PERSONAS.filter((v) => v.category === 'female' || v.category === 'male').map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} ({v.gender}) — {v.role}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>
        </div>

        {/* AI Write Conversation */}
        <form
          onSubmit={handleAiPodcastScript}
          className="rounded-xl p-4 bg-amber-500/[0.07] border border-amber-500/25 flex flex-col sm:flex-row gap-2.5"
        >
          <input
            type="text"
            maxLength={260}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="AI se conversation likhwayein: e.g. Dada Ji aur Chhotu ki funny baat"
            className="flex-1 h-10 px-3.5 rounded-lg text-sm bg-white dark:bg-zinc-950 border border-black/15 dark:border-white/15 text-[#111318] dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
          <button
            type="submit"
            disabled={writing || topic.trim().length < 3}
            className="h-10 px-4 rounded-lg text-xs font-bold text-zinc-950 btn-brand-gradient inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-55 whitespace-nowrap"
          >
            {writing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            <span>{writing ? 'Writing...' : 'AI Write Script'}</span>
          </button>
        </form>

        {/* Dialogue Lines */}
        <div className="space-y-3">
          {lines.map((line, idx) => {
            const voice = line.speaker === 1 ? s1 : s2;
            return (
              <div key={line.id} className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    onChangeLines(
                      lines.map((l) =>
                        l.id === line.id ? { ...l, speaker: l.speaker === 1 ? 2 : 1 } : l
                      )
                    )
                  }
                  title="Click to switch speaker"
                  className="px-3 h-11 rounded-xl text-xs font-bold text-white shrink-0 w-24 text-center cursor-pointer transition-all hover:brightness-110 truncate"
                  style={{ backgroundColor: voice.accentColor }}
                >
                  {voice.name}
                </button>
                <input
                  type="text"
                  maxLength={500}
                  value={line.text}
                  onChange={(e) =>
                    onChangeLines(
                      lines.map((l) => (l.id === line.id ? { ...l, text: e.target.value } : l))
                    )
                  }
                  placeholder={`Line ${idx + 1} for ${voice.name}…`}
                  className="flex-1 h-11 px-3.5 rounded-xl text-sm bg-[#f6f5f2] dark:bg-zinc-950 border border-black/10 dark:border-white/10 text-[#111318] dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/70"
                />
                <button
                  type="button"
                  onClick={() => onChangeLines(lines.filter((l) => l.id !== line.id))}
                  aria-label="Remove line"
                  className="w-10 h-11 rounded-xl text-zinc-500 hover:bg-rose-500/10 hover:text-rose-500 flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-black/[0.07] dark:border-white/[0.08]">
          <button
            type="button"
            onClick={() =>
              onChangeLines([
                ...lines,
                {
                  id: `dlg-${Date.now()}`,
                  speaker: lines[lines.length - 1]?.speaker === 1 ? 2 : 1,
                  text: '',
                },
              ])
            }
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold border border-black/15 dark:border-white/15 text-[#111318] dark:text-white hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Line</span>
          </button>

          <button
            type="button"
            onClick={handleGenerateDialogue}
            disabled={generating}
            className="btn-brand-gradient px-6 h-11 rounded-xl text-sm font-bold text-zinc-950 inline-flex items-center gap-2 cursor-pointer disabled:opacity-55"
          >
            {generating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Wand2 className="w-4 h-4" />
            )}
            <span>{generating ? 'Recording Dialogue…' : 'Generate Dialogue Audio'}</span>
          </button>
        </div>

        {error && (
          <div className="rounded-xl px-4 py-2.5 text-xs font-medium bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        {audioUrl && (
          <div className="rounded-xl p-4 bg-emerald-500/10 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 dark:text-emerald-200 shrink-0">
              <Play className="w-4 h-4 fill-current" />
              <span>Dialogue Ready</span>
            </div>
            <audio ref={audioRef} src={audioUrl} controls className="flex-1 h-9 min-w-0" />
            <button
              type="button"
              onClick={handleDownload}
              disabled={!audioBlob}
              title="Download dialogue WAV"
              aria-label="Download dialogue WAV"
              className="btn-download-green h-9 px-3.5 rounded-lg text-xs font-bold text-white inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-45 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span>Download</span>
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
