export type VoiceGender = 'female' | 'male';
export type VoiceCategory = 'female' | 'male' | 'kids' | 'elder' | 'special';
export type BaseGeminiVoice = 'Kore' | 'Zephyr' | 'Puck' | 'Charon' | 'Fenrir';

export interface VoicePersona {
  id: string;
  name: string;
  gender: VoiceGender;
  category: VoiceCategory;
  badgeLabel: string;
  baseVoice: BaseGeminiVoice;
  role: string;
  tone: string;
  stylePrompt: string;
  accentColor: string;
  sampleLine: string;
  isPremium?: boolean;
}

export const VOICE_PERSONAS: VoicePersona[] = [
  // --- Female Voices (6) ---
  {
    id: 'ananya',
    name: 'Ananya',
    gender: 'female',
    category: 'female',
    badgeLabel: 'Female',
    baseVoice: 'Kore',
    role: 'Warm Storyteller',
    tone: 'Soft & Emotional',
    stylePrompt:
      'Warm, gentle, emotionally expressive Indian female storyteller with natural soothing pauses.',
    accentColor: '#ec4899',
    sampleLine:
      'Namaste doston, aaj main aapko ek aisi kahani sunane ja rahi hoon jo seedha dil ko chhoo jayegi.',
  },
  {
    id: 'priya',
    name: 'Priya',
    gender: 'female',
    category: 'female',
    badgeLabel: 'Female',
    baseVoice: 'Zephyr',
    role: 'YouTube Creator',
    tone: 'Bright & Energetic',
    stylePrompt:
      'Upbeat, bright, confident young female YouTube creator speaking clearly and enthusiastically.',
    accentColor: '#a855f7',
    sampleLine:
      'Hello guys, welcome back to the channel! Aaj ka video bahut hi amazing hone wala hai.',
  },
  {
    id: 'meera',
    name: 'Meera',
    gender: 'female',
    category: 'female',
    badgeLabel: 'Female',
    baseVoice: 'Kore',
    role: 'News Anchor',
    tone: 'Crisp & Professional',
    stylePrompt:
      'Poised, articulate, clear television news anchor delivering script with authoritative precision.',
    accentColor: '#38bdf8',
    sampleLine:
      'Namaskar, aaj ki taaza khabron mein aapka swagat hai. Shuruat karte hain din ki sabse badi khabar se.',
  },
  {
    id: 'kavya',
    name: 'Kavya',
    gender: 'female',
    category: 'female',
    badgeLabel: 'Female',
    baseVoice: 'Zephyr',
    role: 'Commercial Ad',
    tone: 'Cheerful & Friendly',
    stylePrompt:
      'Friendly, cheerful, engaging commercial voiceover artist with sparkling clarity and smile in the voice.',
    accentColor: '#f59e0b',
    sampleLine:
      'Ab apni creativity ko dijiye nayi udaan — sirf ek click mein banaiye studio-quality voiceover!',
  },
  {
    id: 'diya',
    name: 'Diya',
    gender: 'female',
    category: 'female',
    badgeLabel: 'Female',
    baseVoice: 'Kore',
    role: 'Calm & Meditation',
    tone: 'Peaceful & Slow',
    stylePrompt:
      'Very calm, slow, serene, airy female voice ideal for relaxation, poetry, and late-night narration.',
    accentColor: '#10b981',
    sampleLine:
      'Gahri saans lijiye, apne aap ko shaant kijiye, aur is sukoon bhare pal ko mehsoos kijiye.',
    isPremium: true,
  },
  {
    id: 'neha',
    name: 'Neha',
    gender: 'female',
    category: 'female',
    badgeLabel: 'Female',
    baseVoice: 'Zephyr',
    role: 'Podcast Host',
    tone: 'Smart & Conversational',
    stylePrompt:
      'Smart, natural, engaging female podcast host with conversational rhythm and warm curiosity.',
    accentColor: '#f43f5e',
    sampleLine:
      'Aaj ke episode mein hum baat karenge ki kaise chhoti aadatein hamari zindagi badal sakti hain.',
    isPremium: true,
  },

  // --- Male Voices (6) ---
  {
    id: 'aarav',
    name: 'Aarav',
    gender: 'male',
    category: 'male',
    badgeLabel: 'Male',
    baseVoice: 'Puck',
    role: 'Tech & Reels Host',
    tone: 'Energetic & Youthful',
    stylePrompt:
      'Dynamic, energetic, friendly young male content creator speaking clearly with lively momentum.',
    accentColor: '#3b82f6',
    sampleLine:
      'Kya aapko pata hai yeh trick aapka ghanton ka kaam sirf seconds mein khatam kar sakti hai?',
  },
  {
    id: 'kabir',
    name: 'Kabir',
    gender: 'male',
    category: 'male',
    badgeLabel: 'Male',
    baseVoice: 'Charon',
    role: 'Deep Documentary',
    tone: 'Rich & Resonant',
    stylePrompt:
      'Deep, resonant, commanding male documentary narrator with cinematic pacing and gravitas.',
    accentColor: '#6366f1',
    sampleLine:
      'Itihaas ke pannon mein kayi aise raaz chhupe hain jo aaj tak duniya se anjaan rahe.',
  },
  {
    id: 'vikram',
    name: 'Vikram',
    gender: 'male',
    category: 'male',
    badgeLabel: 'Male',
    baseVoice: 'Fenrir',
    role: 'Motivational Speaker',
    tone: 'Bold & Powerful',
    stylePrompt:
      'Passionate, powerful, bold motivational speaker delivering lines with inspiring conviction and fire.',
    accentColor: '#ef4444',
    sampleLine:
      'Rukna mat, thakna mat — kyunki sapne woh nahi jo neend mein aayein, sapne woh hain jo sone na dein!',
  },
  {
    id: 'rohan',
    name: 'Rohan',
    gender: 'male',
    category: 'male',
    badgeLabel: 'Male',
    baseVoice: 'Puck',
    role: 'Casual Podcast',
    tone: 'Warm & Relatable',
    stylePrompt:
      'Friendly, relaxed, warm everyday male host speaking naturally like talking to a close friend.',
    accentColor: '#14b8a6',
    sampleLine:
      'Toh bhai, sach bataun? Shuruat mein har cheez mushkil lagti hai, par ek baar flow ban jaye toh maza aa jata hai.',
  },
  {
    id: 'arjun',
    name: 'Arjun',
    gender: 'male',
    category: 'male',
    badgeLabel: 'Male',
    baseVoice: 'Charon',
    role: 'Suspense & Thriller',
    tone: 'Dark & Dramatic',
    stylePrompt:
      'Intense, mysterious, slow-paced male thriller narrator with dramatic pauses and low brooding tone.',
    accentColor: '#8b5cf6',
    sampleLine:
      'Us raat haveli ki saari lightein bujh chuki thi… aur tabhi darwaze par kisi ne teen baar dastak di.',
    isPremium: true,
  },
  {
    id: 'dev',
    name: 'Dev',
    gender: 'male',
    category: 'male',
    badgeLabel: 'Male',
    baseVoice: 'Fenrir',
    role: 'News & Explainer',
    tone: 'Clear & Authoritative',
    stylePrompt:
      'Confident, crisp, trustworthy male explainer voice for educational videos, finance, and news.',
    accentColor: '#0ea5e9',
    sampleLine:
      'Aaiye aasaan bhasha mein samajhte hain ki yeh naya rule aapki pocket par kya asar daalega.',
    isPremium: true,
  },

  // --- Kids Voices / Bacche ki Awaaz (3) ---
  {
    id: 'chhotu',
    name: 'Chhotu',
    gender: 'male',
    category: 'kids',
    badgeLabel: 'Kid Boy',
    baseVoice: 'Puck',
    role: 'Cute Child Story',
    tone: 'High-Pitched & Innocent',
    stylePrompt:
      'Speak like an adorable 7-year-old little Indian boy with a high-pitched, bright, innocent, excited child voice full of wonder and cute energy.',
    accentColor: '#f97316',
    sampleLine:
      'Mummy mummy dekho! Aaj maine school mein ek bada sa paper rocket banaya, woh bilkul aasman tak ud gaya!',
  },
  {
    id: 'pari',
    name: 'Pari',
    gender: 'female',
    category: 'kids',
    badgeLabel: 'Kid Girl',
    baseVoice: 'Zephyr',
    role: 'Sweet Little Girl',
    tone: 'Cute & Cheerful',
    stylePrompt:
      'Speak like a sweet, innocent 6-year-old little girl with a soft, high-pitched, cheerful, giggly child voice full of curiosity and joy.',
    accentColor: '#f472b6',
    sampleLine:
      'Aree suno na! Kya aaj hum raat ko parion wali kahani sunenge? Mujhe woh jaadu wali pari bahut pasand hai!',
  },
  {
    id: 'bunty',
    name: 'Bunty',
    gender: 'male',
    category: 'kids',
    badgeLabel: 'Funny Kid',
    baseVoice: 'Puck',
    role: 'Naughty Cartoon Kid',
    tone: 'Playful & Mischievous',
    stylePrompt:
      'Speak like a funny, mischievous 9-year-old cartoon boy with bouncy energy, cheeky giggles, exaggerated expressions, and playful kid attitude.',
    accentColor: '#eab308',
    sampleLine:
      'Oye guru, sach bataun? Homework toh maine kiya tha… bas woh meri neend ke sapne mein kho gaya! Hehe!',
  },

  // --- Elder Voices / Budhe ki Awaaz (2) ---
  {
    id: 'dadaji',
    name: 'Dada Ji',
    gender: 'male',
    category: 'elder',
    badgeLabel: 'Elder',
    baseVoice: 'Charon',
    role: 'Wise Grandfather',
    tone: 'Old, Warm & Deep',
    stylePrompt:
      'Speak like a loving 75-year-old Indian grandfather with a deep, slightly gravelly, slow, gentle, experienced elderly voice filled with warmth and timeless wisdom.',
    accentColor: '#78716c',
    sampleLine:
      'Beta, zindagi ki daud mein itna tez mat bhago ki apno ki muskuraahat peeche chhoot jaye. Sabse bada dhan toh sukoon hota hai.',
  },
  {
    id: 'dadiji',
    name: 'Dadi Ji',
    gender: 'female',
    category: 'elder',
    badgeLabel: 'Elder',
    baseVoice: 'Kore',
    role: 'Loving Grandmother',
    tone: 'Soft, Elderly & Sweet',
    stylePrompt:
      'Speak like an affectionate 72-year-old Indian grandmother with a warm, slightly trembling, slow, tender, nostalgic elderly voice telling bedtime tales.',
    accentColor: '#d97706',
    sampleLine:
      'Arre mera laal, aao idhar baitho… aaj Dadi tumhe apne zamane ka ek pyara sa kissa sunati hai.',
  },

  // --- Special Voices: Ultra-Deep, Funny Comedy & Deep Emotional (5) ---
  {
    id: 'rudra',
    name: 'Rudra',
    gender: 'male',
    category: 'special',
    badgeLabel: 'Ultra-Deep',
    baseVoice: 'Charon',
    role: 'Heavy Bass Voice',
    tone: 'Very Deep & Cinematic',
    stylePrompt:
      'Speak with an extraordinarily deep, heavy booming bass baritone voice, slow chest resonance, epic cinema trailer gravitas, and powerful pauses.',
    accentColor: '#4f46e5',
    sampleLine:
      'Jab andhera sabse gehra hota hai… tab ek aisi awaaz goonjti hai jo poori duniya ka itihaas badal deti hai.',
  },
  {
    id: 'pappu',
    name: 'Pappu',
    gender: 'male',
    category: 'special',
    badgeLabel: 'Funny',
    baseVoice: 'Puck',
    role: 'Comedy King',
    tone: 'Hilarious & Animated',
    stylePrompt:
      'Speak like a hilarious Indian stand-up comedian with lively exaggerated pitch swings, playful punchline timing, cheeky smile, and light bursts of laughter.',
    accentColor: '#22c55e',
    sampleLine:
      'Bhai, gym toh maine bhi join kiya tha… bas teen din baad trainer ne mujhe dekh kar kaha, sir aap wapas mat aana, machine dar jaati hai!',
  },
  {
    id: 'gudia',
    name: 'Gudia',
    gender: 'female',
    category: 'special',
    badgeLabel: 'Funny',
    baseVoice: 'Zephyr',
    role: 'Comic & Quirky',
    tone: 'Bubbly & Hilarious',
    stylePrompt:
      'Speak like a bubbly, dramatic, hilarious young Indian female comedian with quirky animated intonation, playful sarcasm, and bright chuckles.',
    accentColor: '#06b6d4',
    sampleLine:
      'Mummy kehti hai shaadi ke baad sab theek ho jayega… maine poocha Mummy, Wi-Fi ki speed bhi? Chappal seedha udti hui aayi!',
  },
  {
    id: 'zoya',
    name: 'Zoya',
    gender: 'female',
    category: 'special',
    badgeLabel: 'Emotional',
    baseVoice: 'Kore',
    role: 'Heartbreak & Shayari',
    tone: 'Deeply Emotional & Slow',
    stylePrompt:
      'Speak with raw, deeply heartfelt, tearful emotion, soft trembling breathiness, slow-motion poetic pacing, and moving dramatic pauses as if telling a heartbreaking memory.',
    accentColor: '#e11d48',
    sampleLine:
      'Shayad hum dono ne hi kuch kam kaha tha… aaj bhi jab us raaste se guzarti hoon, toh lagta hai jaise tum yahin kahin khade ho.',
    isPremium: true,
  },
  {
    id: 'shaurya',
    name: 'Shaurya',
    gender: 'male',
    category: 'special',
    badgeLabel: 'Deep Hero',
    baseVoice: 'Fenrir',
    role: 'Epic Action & Trailer',
    tone: 'Booming & Intense',
    stylePrompt:
      'Speak with a thunderous, heroic, ultra-deep action-movie trailer voice with slow intense build-up, fierce grit, and dramatic echoing pauses.',
    accentColor: '#9333ea',
    sampleLine:
      'Ek aakhiri jung… ek aakhiri umeed… ab waqt aa gaya hai apne darr se aamna-saamna karne ka!',
    isPremium: true,
  },
];

export const VOICE_CATEGORY_TABS: Array<{ id: 'all' | VoiceCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'female', label: 'Female' },
  { id: 'male', label: 'Male' },
  { id: 'kids', label: 'Kids' },
  { id: 'elder', label: 'Elder' },
  { id: 'special', label: 'Deep / Funny' },
];

export const LANGUAGE_OPTIONS = [
  { code: 'hi-IN', label: 'Hindi / Hinglish' },
  { code: 'en-IN', label: 'English (India)' },
  { code: 'en-US', label: 'English (US)' },
  { code: 'pa-IN', label: 'Punjabi' },
  { code: 'mr-IN', label: 'Marathi' },
  { code: 'bn-IN', label: 'Bengali' },
  { code: 'ta-IN', label: 'Tamil' },
  { code: 'te-IN', label: 'Telugu' },
  { code: 'gu-IN', label: 'Gujarati' },
  { code: 'ur-IN', label: 'Urdu' },
] as const;

export const STYLE_PRESETS = [
  { id: 'natural', label: 'Natural', instruction: 'Speak naturally with clear pronunciation.' },
  { id: 'energetic', label: 'Energetic / YouTube', instruction: 'Speak enthusiastically with high energy and lively rhythm.' },
  { id: 'emotional', label: 'Emotional / Story', instruction: 'Speak with heartfelt emotion and gentle expressive pauses.' },
  { id: 'crying_emotional', label: 'Heartbreak / Deep Emotion', instruction: 'Speak with deeply moving, vulnerable, tearful emotion, soft trembling breath, and lingering pauses.' },
  { id: 'slow_motion', label: 'Slow Motion / Cinematic', instruction: 'Deliver in a slow, dramatic, dreamy slow-motion cadence with drawn-out emphasis and deep pauses.' },
  { id: 'funny', label: 'Funny / Comedy', instruction: 'Speak in a hilarious, playful, animated comedic style with sharp comic timing and cheerful laughter in the voice.' },
  { id: 'kid', label: 'Kid / Baccha Style', instruction: 'Speak with a cute, bright, high-pitched, innocent childlike voice full of wonder and playful excitement.' },
  { id: 'elder', label: 'Elder / Dada-Dadi Style', instruction: 'Speak with a slow, warm, slightly gravelly wise elderly voice full of affection and lived experience.' },
  { id: 'deep', label: 'Ultra-Deep / Heavy Bass', instruction: 'Speak in an ultra-deep, booming heavy bass voice with powerful chest resonance and cinematic authority.' },
  { id: 'news', label: 'News Anchor', instruction: 'Speak with crisp, authoritative, broadcast-quality clarity.' },
  { id: 'calm', label: 'Calm & Soft', instruction: 'Speak slowly, peacefully, and softly like meditation narration.' },
  { id: 'dramatic', label: 'Dramatic / Suspense', instruction: 'Speak with cinematic intensity, low tone, and suspenseful pauses.' },
  { id: 'motivational', label: 'Motivational', instruction: 'Speak passionately with bold energy and inspiring conviction.' },
  { id: 'cheerful', label: 'Cheerful / Ad', instruction: 'Speak warmly and cheerfully like an engaging brand commercial.' },
] as const;

export function getVoiceById(id: string): VoicePersona {
  return VOICE_PERSONAS.find((v) => v.id === id) ?? VOICE_PERSONAS[0];
}
