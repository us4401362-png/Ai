import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import { GoogleGenAI } from '@google/genai';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '128kb' }));

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), geolocation=()');
  next();
});

// Simple per-IP in-memory rate limit
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 25;
const ipHits = new Map<string, number[]>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const timestamps = (ipHits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (timestamps.length >= RATE_MAX_REQUESTS) {
    ipHits.set(ip, timestamps);
    return false;
  }
  timestamps.push(now);
  ipHits.set(ip, timestamps);
  return true;
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

// Dedicated v1beta client required for Gemini 3.8 TTS models
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const ALLOWED_BASE_VOICES = new Set(['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr']);
const ALLOWED_LANG_CODES = new Set([
  'hi-IN',
  'en-IN',
  'en-US',
  'pa-IN',
  'mr-IN',
  'bn-IN',
  'ta-IN',
  'te-IN',
  'gu-IN',
  'ur-IN',
]);

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, voiceAiReady: Boolean(process.env.GEMINI_API_KEY?.trim()) });
});

// 1. Single-Speaker Script -> Real WAV Voice (gemini-3.8-flash-lite-tts)
app.post('/api/tts', async (req: Request, res: Response) => {
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  if (!checkRateLimit(clientIp)) {
    res.status(429).json({ error: 'Too many requests. Please wait a minute and try again.' });
    return;
  }

  if (!process.env.GEMINI_API_KEY?.trim()) {
    res.status(503).json({ error: 'Voice AI is not configured on this server.' });
    return;
  }

  const text = typeof req.body?.text === 'string' ? req.body.text.trim().slice(0, 4000) : '';
  const rawVoice = typeof req.body?.voice === 'string' ? req.body.voice.trim() : 'Kore';
  const rawLang = typeof req.body?.language === 'string' ? req.body.language.trim() : 'hi-IN';
  const rawStyle = typeof req.body?.style === 'string' ? req.body.style.trim().slice(0, 500) : '';
  const rawSpeed = typeof req.body?.speed === 'string' ? req.body.speed.trim() : 'normal';

  if (text.length < 2) {
    res.status(400).json({ error: 'Please write or paste a script before generating voice.' });
    return;
  }

  const voice = ALLOWED_BASE_VOICES.has(rawVoice) ? rawVoice : 'Kore';
  const language = ALLOWED_LANG_CODES.has(rawLang) ? rawLang : 'hi-IN';
  const speedNote =
    rawSpeed === 'slow'
      ? 'Read at a calm, unhurried, slower pace.'
      : rawSpeed === 'fast'
        ? 'Read at a crisp, lively, slightly faster pace.'
        : 'Read at a balanced, natural pace.';
  const styleInstruction = `${rawStyle || 'Speak naturally with clear pronunciation.'} ${speedNote}`.trim();

  try {
    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-lite-tts',
      input: [
        {
          type: 'text',
          text,
          annotations: [
            {
              type: 'speech_metadata',
              style: styleInstruction,
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language,
            voice,
          },
        ],
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      res.status(502).json({ error: 'Voice generator returned empty audio. Please try again.' });
      return;
    }

    const wavBuffer = Buffer.from(audio.data, 'base64');
    res.setHeader('Content-Type', audio.mime_type || 'audio/wav');
    res.setHeader('Content-Length', String(wavBuffer.length));
    res.setHeader('Cache-Control', 'no-store');
    res.send(wavBuffer);
  } catch (error) {
    console.error('TTS generation failed:', error);
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
      res.status(429).json({
        error: 'Voice API quota reached temporarily. Please wait a moment and try again.',
      });
      return;
    }
    res.status(502).json({ error: 'Could not generate voice right now. Please try again.' });
  }
});

// 2. Dual-Speaker Dialogue / Podcast Mode (gemini-3.8-flash-tts)
app.post('/api/tts-dialogue', async (req: Request, res: Response) => {
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  if (!checkRateLimit(clientIp)) {
    res.status(429).json({ error: 'Too many requests. Please wait a minute and try again.' });
    return;
  }

  if (!process.env.GEMINI_API_KEY?.trim()) {
    res.status(503).json({ error: 'Voice AI is not configured on this server.' });
    return;
  }

  const rawLines = Array.isArray(req.body?.lines) ? req.body.lines : [];
  const speaker1 = req.body?.speaker1 ?? {};
  const speaker2 = req.body?.speaker2 ?? {};

  const s1Name = (typeof speaker1.name === 'string' ? speaker1.name.trim() : 'Speaker 1').slice(0, 30) || 'Speaker 1';
  const s2Name = (typeof speaker2.name === 'string' ? speaker2.name.trim() : 'Speaker 2').slice(0, 30) || 'Speaker 2';
  const s1Voice = ALLOWED_BASE_VOICES.has(speaker1.voice) ? speaker1.voice : 'Puck';
  const s2Voice = ALLOWED_BASE_VOICES.has(speaker2.voice) ? speaker2.voice : 'Kore';
  const s1Style = (typeof speaker1.style === 'string' ? speaker1.style.trim() : 'Warm, natural host').slice(0, 180);
  const s2Style = (typeof speaker2.style === 'string' ? speaker2.style.trim() : 'Friendly, curious co-host').slice(0, 180);

  const safeLines = rawLines
    .slice(0, 20)
    .map((line: { speaker?: unknown; text?: unknown }) => {
      const slot = line?.speaker === 2 ? 2 : 1;
      const text = typeof line?.text === 'string' ? line.text.trim().slice(0, 500) : '';
      return { slot, text };
    })
    .filter((l: { slot: number; text: string }) => l.text.length > 0);

  if (safeLines.length === 0) {
    res.status(400).json({ error: 'Please add at least one dialogue line.' });
    return;
  }

  const distinctName2 = s2Name === s1Name ? `${s2Name} 2` : s2Name;

  try {
    const inputBlocks = safeLines.map((line: { slot: number; text: string }) => {
      const speakerLabel = line.slot === 1 ? s1Name : distinctName2;
      const style = line.slot === 1 ? s1Style : s2Style;
      return {
        type: 'text' as const,
        text: `${speakerLabel}: ${line.text}`,
        annotations: [
          {
            type: 'speech_metadata' as const,
            speaker: speakerLabel,
            style,
          },
        ],
      };
    });

    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-tts',
      input: inputBlocks,
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: {
          speakers: [
            { speaker: s1Name, voice: s1Voice },
            { speaker: distinctName2, voice: s2Voice },
          ],
        },
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      res.status(502).json({ error: 'Dialogue generator returned empty audio. Please try again.' });
      return;
    }

    const wavBuffer = Buffer.from(audio.data, 'base64');
    res.setHeader('Content-Type', audio.mime_type || 'audio/wav');
    res.setHeader('Content-Length', String(wavBuffer.length));
    res.setHeader('Cache-Control', 'no-store');
    res.send(wavBuffer);
  } catch (error) {
    console.error('Dialogue TTS failed:', error);
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
      res.status(429).json({
        error: 'Dialogue API quota reached temporarily. Please try again shortly.',
      });
      return;
    }
    res.status(502).json({ error: 'Could not generate dialogue audio right now. Please try again.' });
  }
});

// 3. AI Script Writer (gemini-helium) — write ready-to-speak scripts or 2-speaker podcast scripts
app.post('/api/write-script', async (req: Request, res: Response) => {
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  if (!checkRateLimit(clientIp)) {
    res.status(429).json({ error: 'Too many requests. Please wait a minute and try again.' });
    return;
  }

  if (!process.env.GEMINI_API_KEY?.trim()) {
    res.status(503).json({ error: 'AI script writer is not configured on this server.' });
    return;
  }

  const topic = typeof req.body?.topic === 'string' ? req.body.topic.trim().slice(0, 260) : '';
  const language = typeof req.body?.language === 'string' ? req.body.language.trim().slice(0, 40) : 'Hindi / Hinglish';
  const format = typeof req.body?.format === 'string' ? req.body.format.trim() : 'single';
  const tone = typeof req.body?.tone === 'string' ? req.body.tone.trim().slice(0, 50) : 'Natural';

  if (topic.length < 3) {
    res.status(400).json({ error: 'Please write a short topic for your script.' });
    return;
  }

  try {
    if (format === 'dialogue') {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction:
          'You write crisp, natural, engaging 2-speaker podcast/dialogue scripts meant to be read aloud by TTS voices. Return valid JSON matching the schema with 6 to 10 short alternating lines.',
        input: `Write a ${tone} 2-speaker conversation script in ${language} about: "${topic}".`,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              lines: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    speaker: { type: 'integer', description: '1 or 2' },
                    text: { type: 'string' },
                  },
                  required: ['speaker', 'text'],
                },
              },
            },
            required: ['title', 'lines'],
          },
        },
      });

      const rawJson = interaction.output_text?.trim();
      if (!rawJson) {
        res.status(502).json({ error: 'Empty script response. Please try again.' });
        return;
      }
      const parsed = JSON.parse(rawJson) as {
        title?: string;
        lines?: Array<{ speaker?: number; text?: string }>;
      };
      const lines = Array.isArray(parsed.lines)
        ? parsed.lines.slice(0, 12).map((l, idx) => ({
            speaker: l.speaker === 2 ? 2 : l.speaker === 1 ? 1 : idx % 2 === 0 ? 1 : 2,
            text: String(l.text || '').trim().slice(0, 400),
          })).filter((l) => l.text.length > 0)
        : [];
      res.json({ title: (parsed.title || 'Podcast Script').slice(0, 80), lines });
      return;
    }

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You are a skilled voiceover scriptwriter for YouTube, Instagram Reels, ads, audiobooks, and podcasts. Write clean, natural, punchy spoken text with NO stage directions, NO brackets, NO markdown, and NO speaker labels — only the exact words to be read aloud by a voice artist. Return valid JSON.',
      input: `Write a ${tone} voiceover script (around 80-140 words) in ${language} about: "${topic}".`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            script: { type: 'string' },
          },
          required: ['title', 'script'],
        },
      },
    });

    const rawJson = interaction.output_text?.trim();
    if (!rawJson) {
      res.status(502).json({ error: 'Empty script response. Please try again.' });
      return;
    }
    const parsed = JSON.parse(rawJson) as { title?: string; script?: string };
    res.json({
      title: (parsed.title || 'Voiceover Script').slice(0, 80),
      script: (parsed.script || '').trim().slice(0, 4000),
    });
  } catch (error) {
    console.error('Script generation failed:', error);
    res.status(502).json({ error: 'Could not write script right now. Please try again.' });
  }
});

// 4. Admin Panel Password Gate (server-side only; never exposed in client bundle)
const ADMIN_AUTH_WINDOW_MS = 5 * 60_000;
const ADMIN_AUTH_MAX_ATTEMPTS = 8;
const adminAuthHits = new Map<string, number[]>();

let claimedAdminSalt: string | null = null;
let claimedAdminHashHex: string | null = null;

function checkAdminAuthRateLimit(ip: string): boolean {
  const now = Date.now();
  const recent = (adminAuthHits.get(ip) ?? []).filter((t) => now - t < ADMIN_AUTH_WINDOW_MS);
  if (recent.length >= ADMIN_AUTH_MAX_ATTEMPTS) {
    adminAuthHits.set(ip, recent);
    return false;
  }
  recent.push(now);
  adminAuthHits.set(ip, recent);
  return true;
}

function getEnvAdminPassword(): string {
  return (process.env.ADMIN_PANEL_PASSWORD || '').trim();
}

function constantTimeEqualsString(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const digestB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

app.get('/api/admin/status', (_req: Request, res: Response) => {
  const envConfigured = getEnvAdminPassword().length > 0;
  const claimedConfigured = Boolean(claimedAdminSalt && claimedAdminHashHex);
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    configured: envConfigured || claimedConfigured,
    source: envConfigured ? 'env' : claimedConfigured ? 'claimed' : 'none',
  });
});

app.post('/api/admin/setup-password', (req: Request, res: Response) => {
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  if (!checkAdminAuthRateLimit(clientIp)) {
    res.status(429).json({ error: 'Too many attempts. Please wait 5 minutes and try again.' });
    return;
  }

  if (getEnvAdminPassword().length > 0 || (claimedAdminSalt && claimedAdminHashHex)) {
    res.status(409).json({ error: 'Admin password is already set.' });
    return;
  }

  const candidate = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
  if (candidate.length < 4 || candidate.length > 128) {
    res.status(400).json({ error: 'Password must be between 4 and 128 characters.' });
    return;
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(candidate, salt, 64).toString('hex');
  claimedAdminSalt = salt;
  claimedAdminHashHex = hash;
  adminAuthHits.delete(clientIp);

  res.setHeader('Cache-Control', 'no-store');
  res.json({ ok: true, configured: true });
});

app.post('/api/admin/verify-password', (req: Request, res: Response) => {
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  if (!checkAdminAuthRateLimit(clientIp)) {
    res.status(429).json({ error: 'Too many wrong attempts. Please wait 5 minutes and try again.' });
    return;
  }

  const candidate = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
  if (!candidate) {
    res.status(400).json({ error: 'Please enter the admin password.' });
    return;
  }

  const envPassword = getEnvAdminPassword();
  let valid = false;

  if (envPassword.length > 0) {
    valid = constantTimeEqualsString(candidate, envPassword);
  } else if (claimedAdminSalt && claimedAdminHashHex) {
    const derived = crypto.scryptSync(candidate, claimedAdminSalt, 64);
    const expected = Buffer.from(claimedAdminHashHex, 'hex');
    if (derived.length === expected.length) {
      valid = crypto.timingSafeEqual(derived, expected);
    }
  } else {
    res.status(409).json({ error: 'Admin password is not configured yet.', needsSetup: true });
    return;
  }

  res.setHeader('Cache-Control', 'no-store');
  if (!valid) {
    res.status(401).json({ ok: false, error: 'Incorrect admin password.' });
    return;
  }

  adminAuthHits.delete(clientIp);
  res.json({ ok: true });
});

app.use('/api/*', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath, { maxAge: '1h' }));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`VoiceCraft Studio server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
