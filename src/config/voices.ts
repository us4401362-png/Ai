export type VoiceGender = 'female' | 'male';
export type VoiceCategory =
  | 'female'
  | 'male'
  | 'kids'
  | 'elder'
  | 'teacher'
  | 'professional'
  | 'girlfriend'
  | 'angry'
  | 'funny'
  | 'emotional'
  | 'special';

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

// ---------------------------------------------------------------------------
// 1. Flagship 22 Handcrafted Personas (exact IDs preserved for saved projects)
// ---------------------------------------------------------------------------
const FLAGSHIP_VOICES: VoicePersona[] = [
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
    category: 'professional',
    badgeLabel: 'Professional',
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
    category: 'emotional',
    badgeLabel: 'Emotional',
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
    category: 'girlfriend',
    badgeLabel: 'GF Mode',
    baseVoice: 'Zephyr',
    role: 'Sweet Girlfriend',
    tone: 'Warm & Caring',
    stylePrompt:
      'Sweet, affectionate, caring, slightly playful Indian girlfriend speaking warmly and lovingly.',
    accentColor: '#f43f5e',
    sampleLine:
      'Hey jaan, khana khaya kya? Aaj pura din tumhari yaad aa rahi thi, jaldi free hokar baat karo na.',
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
    category: 'special',
    badgeLabel: 'Deep',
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
    category: 'angry',
    badgeLabel: 'Angry',
    baseVoice: 'Fenrir',
    role: 'Fierce Motivational',
    tone: 'Bold & Intense',
    stylePrompt:
      'Passionate, fierce, bold intense speaker delivering lines with roaring conviction, fiery energy, and commanding power.',
    accentColor: '#ef4444',
    sampleLine:
      'Rukna mat, thakna mat — kyunki jo dar gaya woh haar gaya! Utho aur apna haq cheen lo!',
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
    category: 'special',
    badgeLabel: 'Horror',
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
    category: 'professional',
    badgeLabel: 'Professional',
    baseVoice: 'Fenrir',
    role: 'Executive Explainer',
    tone: 'Clear & Authoritative',
    stylePrompt:
      'Confident, crisp, trustworthy male executive explainer voice for business, finance, and news.',
    accentColor: '#0ea5e9',
    sampleLine:
      'Aaiye aasaan bhasha mein samajhte hain ki yeh naya strategy aapke business par kya asar daalega.',
    isPremium: true,
  },

  // --- Kids Voices (3) ---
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
      'Speak like an adorable 7-year-old little Indian boy with a high-pitched, bright, innocent, excited child voice full of wonder.',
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
      'Speak like a sweet, innocent 6-year-old little girl with a soft, high-pitched, cheerful, giggly child voice full of joy.',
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
      'Speak like a funny, mischievous 9-year-old cartoon boy with bouncy energy, cheeky giggles, and playful kid attitude.',
    accentColor: '#eab308',
    sampleLine:
      'Oye guru, sach bataun? Homework toh maine kiya tha… bas woh meri neend ke sapne mein kho gaya! Hehe!',
  },

  // --- Elder Voices (2) ---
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
      'Speak like a loving 75-year-old Indian grandfather with a deep, slightly gravelly, slow, gentle elderly voice filled with wisdom.',
    accentColor: '#78716c',
    sampleLine:
      'Beta, zindagi ki daud mein itna tez mat bhago ki apno ki muskuraahat peeche chhoot jaye.',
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
      'Speak like an affectionate 72-year-old Indian grandmother with a warm, slightly trembling, slow, tender elderly voice.',
    accentColor: '#d97706',
    sampleLine:
      'Arre mera laal, aao idhar baitho… aaj Dadi tumhe apne zamane ka ek pyara sa kissa sunati hai.',
  },

  // --- Special Voices (5) ---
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
      'Speak with an extraordinarily deep, heavy booming bass baritone voice, slow chest resonance, epic cinema trailer gravitas.',
    accentColor: '#4f46e5',
    sampleLine:
      'Jab andhera sabse gehra hota hai… tab ek aisi awaaz goonjti hai jo poori duniya ka itihaas badal deti hai.',
  },
  {
    id: 'pappu',
    name: 'Pappu',
    gender: 'male',
    category: 'funny',
    badgeLabel: 'Funny',
    baseVoice: 'Puck',
    role: 'Comedy King',
    tone: 'Hilarious & Animated',
    stylePrompt:
      'Speak like a hilarious Indian stand-up comedian with lively pitch swings, sharp punchline timing, and bursts of laughter.',
    accentColor: '#22c55e',
    sampleLine:
      'Bhai, gym toh maine bhi join kiya tha… teen din baad trainer bola, sir wapas mat aana, machine dar jaati hai!',
  },
  {
    id: 'gudia',
    name: 'Gudia',
    gender: 'female',
    category: 'funny',
    badgeLabel: 'Funny',
    baseVoice: 'Zephyr',
    role: 'Comic & Quirky',
    tone: 'Bubbly & Hilarious',
    stylePrompt:
      'Speak like a bubbly, dramatic, hilarious young Indian female comedian with quirky animation and bright chuckles.',
    accentColor: '#06b6d4',
    sampleLine:
      'Mummy kehti hai shaadi ke baad sab theek ho jayega… maine poocha Mummy, Wi-Fi ki speed bhi? Chappal udti hui aayi!',
  },
  {
    id: 'zoya',
    name: 'Zoya',
    gender: 'female',
    category: 'emotional',
    badgeLabel: 'Emotional',
    baseVoice: 'Kore',
    role: 'Heartbreak & Shayari',
    tone: 'Deeply Emotional & Slow',
    stylePrompt:
      'Speak with raw, deeply heartfelt, tearful emotion, soft trembling breathiness, slow-motion poetic pacing.',
    accentColor: '#e11d48',
    sampleLine:
      'Shayad hum dono ne hi kuch kam kaha tha… aaj bhi jab us raaste se guzarti hoon, toh lagta hai tum yahin khade ho.',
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
      'Speak with a thunderous, heroic, ultra-deep action-movie trailer voice with slow intense build-up and fierce grit.',
    accentColor: '#9333ea',
    sampleLine:
      'Ek aakhiri jung… ek aakhiri umeed… ab waqt aa gaya hai apne darr se aamna-saamna karne ka!',
    isPremium: true,
  },
];

// ---------------------------------------------------------------------------
// 2. +222 Unique Mode-Based Voice Artists (Total = 244 Voices!)
//    Real Indian & global names mapped cleanly across Teacher, Professional,
//    Girlfriend/GF, Angry, Funny, Emotional, Kids, Elder, and Deep/Horror modes
// ---------------------------------------------------------------------------

interface ModeTemplate {
  category: VoiceCategory;
  badgeLabel: string;
  accentColors: string[];
  femaleRoles: Array<{ role: string; tone: string; style: string; sample: string }>;
  maleRoles: Array<{ role: string; tone: string; style: string; sample: string }>;
  femaleBaseVoices: BaseGeminiVoice[];
  maleBaseVoices: BaseGeminiVoice[];
}

const MODE_TEMPLATES: Record<string, ModeTemplate> = {
  teacher: {
    category: 'teacher',
    badgeLabel: 'Teacher',
    accentColors: ['#0284c7', '#0d9488', '#2563eb', '#0891b2'],
    femaleBaseVoices: ['Kore', 'Zephyr'],
    maleBaseVoices: ['Fenrir', 'Charon', 'Puck'],
    femaleRoles: [
      {
        role: 'Hindi Teacher',
        tone: 'Patient & Clear',
        style: 'Speak like a warm, patient, clear Indian female school teacher explaining a lesson step by step with encouraging pauses.',
        sample: 'Bachon, dhyan se samjhiye — aaj ka chapter bahut aasaan hai, bas ek-ek shabd ko mere saath dohraaiye.',
      },
      {
        role: 'English Tutor',
        tone: 'Articulate & Encouraging',
        style: 'Speak like a friendly, articulate English language tutor pronouncing every word crisply with encouraging classroom warmth.',
        sample: 'Very good! Now let us practice how to speak this sentence with clear pronunciation and confidence.',
      },
      {
        role: 'Science Professor',
        tone: 'Smart & Structured',
        style: 'Speak like an intelligent, engaging college professor explaining complex science concepts simply with curiosity.',
        sample: 'Socho agar gravity ek second ke liye gayab ho jaaye toh kya hoga? Aaiye aaj isko formula se samajhte hain.',
      },
      {
        role: 'Strict Maam',
        tone: 'Firm & Disciplined',
        style: 'Speak like a disciplined, firm yet caring senior school teacher keeping the classroom focused and quiet.',
        sample: 'Class, silence please! Kitabein kholiye aur pichhle homework ka page number chhah saamne rakhiye.',
      },
    ],
    maleRoles: [
      {
        role: 'Math Sir',
        tone: 'Logical & Stepwise',
        style: 'Speak like a clear, methodical, reassuring Indian math teacher walking students through each calculation calmly.',
        sample: 'Dekho beta, ghabrane ki zaroorat nahi hai — jab formula yaad ho toh mushkil sawal bhi do minute mein solve hota hai.',
      },
      {
        role: 'UPSC Mentor',
        tone: 'Wise & Authoritative',
        style: 'Speak like a calm, deeply knowledgeable competitive-exam mentor giving structured guidance and motivation.',
        sample: 'Preparation sirf padhne se nahi, sahi direction aur daily revision se complete hoti hai. Is point ko note karo.',
      },
      {
        role: 'Physics Guru',
        tone: 'Energetic & Curious',
        style: 'Speak like an energetic, passionate coaching teacher bringing concepts alive with real-world examples.',
        sample: 'Arre bhai, physics ratna nahi hota — physics mehsoos karna hota hai! Chalo aaj ek zabardast example dekhte hain.',
      },
      {
        role: 'History Lecturer',
        tone: 'Deep & Narrative',
        style: 'Speak like an eloquent university lecturer narrating historical turning points with commanding clarity.',
        sample: 'Har badi kranti ki shuruat ek chhote se vichaar se hoti hai. Aaj hum usi itihaas ke maidaan mein chalte hain.',
      },
    ],
  },
  professional: {
    category: 'professional',
    badgeLabel: 'Professional',
    accentColors: ['#334155', '#0f766e', '#1d4ed8', '#475569'],
    femaleBaseVoices: ['Kore', 'Zephyr'],
    maleBaseVoices: ['Fenrir', 'Charon'],
    femaleRoles: [
      {
        role: 'Corporate Executive',
        tone: 'Polished & Confident',
        style: 'Speak like a polished senior corporate executive delivering a boardroom presentation with poised clarity.',
        sample: 'Thank you everyone for joining today. Let us review our key quarterly growth numbers and next milestones.',
      },
      {
        role: 'HR Interviewer',
        tone: 'Calm & Formal',
        style: 'Speak like a respectful, calm, professional HR leader conducting a formal business conversation.',
        sample: 'Welcome to the interview. Could you briefly walk me through your recent project and your key strengths?',
      },
      {
        role: 'Business Presenter',
        tone: 'Sharp & Persuasive',
        style: 'Speak like a sharp, persuasive startup founder pitching professionally with calm confidence.',
        sample: 'Our platform cuts manual workflow time in half while keeping complete accuracy for every team member.',
      },
      {
        role: 'Finance Analyst',
        tone: 'Crisp & Trustworthy',
        style: 'Speak like a trustworthy financial advisor explaining market insights cleanly and objectively.',
        sample: 'Long-term wealth grows steadily when you focus on disciplined savings, diversification, and patience.',
      },
    ],
    maleRoles: [
      {
        role: 'CEO Keynote',
        tone: 'Commanding & Polished',
        style: 'Speak like a visionary CEO addressing a global keynote audience with measured gravitas and poise.',
        sample: 'Innovation is not about moving faster — it is about building solutions that genuinely make lives simpler.',
      },
      {
        role: 'Corporate Trainer',
        tone: 'Clear & Assertive',
        style: 'Speak like an experienced corporate coach delivering crisp, professional workplace training.',
        sample: 'Clear communication builds trust faster than anything else. Always lead with the key outcome first.',
      },
      {
        role: 'Legal & Compliance',
        tone: 'Measured & Formal',
        style: 'Speak with formal, careful, authoritative legal clarity and balanced steady cadence.',
        sample: 'Please review every clause carefully before signing the agreement so all obligations remain transparent.',
      },
      {
        role: 'Client Support Pro',
        tone: 'Polite & Reassuring',
        style: 'Speak like a highly polite, reassuring, professional customer relations specialist.',
        sample: 'Thank you for reaching out. I completely understand your concern and I will resolve this for you right away.',
      },
    ],
  },
  girlfriend: {
    category: 'girlfriend',
    badgeLabel: 'GF Mode',
    accentColors: ['#e11d48', '#ec4899', '#f43f5e', '#db2777'],
    femaleBaseVoices: ['Zephyr', 'Kore'],
    maleBaseVoices: ['Puck', 'Charon'],
    femaleRoles: [
      {
        role: 'Cute Girlfriend',
        tone: 'Sweet & Playful',
        style: 'Speak in a sweet, cute, affectionate, slightly playful girlfriend voice with a soft warm smile.',
        sample: 'Oye suno na, aaj call kyun nahi kiya? Tumhe pata hai na main subah se tumhare message ka wait kar rahi thi!',
      },
      {
        role: 'Caring GF',
        tone: 'Soft & Loving',
        style: 'Speak like a deeply caring, loving, gentle girlfriend checking on her partner with tenderness and warmth.',
        sample: 'Thak gaye hoge na aaj? Aaram se baitho, paani piyo, aur mujhe batao tumhara din kaisa gaya.',
      },
      {
        role: 'Romantic GF',
        tone: 'Dreamy & Intimate',
        style: 'Speak in a soft, dreamy, romantic, heartfelt affectionate tone full of warmth and slow tender pauses.',
        sample: 'Jab tum saath hote ho na, toh lagta hai jaise duniya ki saari pareshaniyan ek pal mein gayab ho gayi hon.',
      },
      {
        role: 'Jealous Cute GF',
        tone: 'Playful & Sassy',
        style: 'Speak like a cute, playfully pouty, teasing girlfriend acting dramatically jealous with lighthearted charm.',
        sample: 'Achha ji! Toh aajkal sabse zyada smile us phone ki screen par aa rahi hai? Sach batao, kis se baat ho rahi hai!',
      },
    ],
    maleRoles: [
      {
        role: 'Romantic Boyfriend',
        tone: 'Warm & Charming',
        style: 'Speak in a warm, tender, charming, deeply affectionate romantic boyfriend tone with soft soothing warmth.',
        sample: 'Pata hai sabse khoobsurat cheez kya hai? Tumhari hassi… jab tum khush hoti ho na, mera poora din ban jata hai.',
      },
      {
        role: 'Caring Partner',
        tone: 'Gentle & Reassuring',
        style: 'Speak like a sweet, protective, deeply caring boyfriend comforting his partner calmly and lovingly.',
        sample: 'Tension mat lo jaan, main hamesha tumhare saath hoon. Jo bhi hoga hum dono milkar sambhal lenge.',
      },
      {
        role: 'Shayari Lover',
        tone: 'Poetic & Soulful',
        style: 'Speak like a soulful romantic poet whispering heartfelt lines with gentle longing and musical rhythm.',
        sample: 'Chand bhi sharma jaata hai jab tum muskuraati ho, aur meri har dua mein sirf tumhara hi naam aata hai.',
      },
      {
        role: 'Deep Voice BF',
        tone: 'Low & Affectionate',
        style: 'Speak with a soft, low, velvet-deep warm male voice conveying closeness, care, and calm romance.',
        sample: 'Bas itna yaad rakhna, chahe kitni bhi doori ho, mera dil hamesha tumhare paas hi rehta hai.',
      },
    ],
  },
  angry: {
    category: 'angry',
    badgeLabel: 'Angry',
    accentColors: ['#dc2626', '#b91c1c', '#ea580c', '#991b1b'],
    femaleBaseVoices: ['Kore', 'Zephyr'],
    maleBaseVoices: ['Fenrir', 'Charon'],
    femaleRoles: [
      {
        role: 'Furious GF / Wife',
        tone: 'Sharp & Fiery',
        style: 'Speak with fiery, frustrated, sharp emotional anger, rapid punchy emphasis, and dramatic exasperation.',
        sample: 'Bas bahut ho gaya! Har baar ek hi bahana mat banao — jab galti ki hai toh saaf maano na!',
      },
      {
        role: 'Angry Strict Boss',
        tone: 'Stern & Intense',
        style: 'Speak like a stern, furious corporate boss scolding a careless team with cold, razor-sharp authority.',
        sample: 'Yeh kya mazaak chal raha hai? Maine teen din pehle deadline di thi aur abhi tak kaam shuru bhi nahi hua!',
      },
      {
        role: 'Scolding Indian Mom',
        tone: 'Dramatic & Loud',
        style: 'Speak like a classic fiery Indian mother scolding playfully-angrily with dramatic rises and fast tempo.',
        sample: 'Ek ghante se awaz laga rahi hoon! Yeh phone haath se neeche nahi utrega kya? Abhi aake band karti hoon!',
      },
      {
        role: 'Fierce Rebel',
        tone: 'Bold & Roaring',
        style: 'Speak like a fearless revolutionary woman shouting defiant anger and blazing righteous conviction.',
        sample: 'Ab chup rehne ka waqt khatam hua! Sach ki aawaz ko koi taakat kabhi daba nahi sakti!',
      },
    ],
    maleRoles: [
      {
        role: 'Furious Action Hero',
        tone: 'Roaring & Intense',
        style: 'Speak with booming cinematic fury, clenched-jaw intensity, thunderous emphasis, and blazing anger.',
        sample: 'Bahut sah liya maine! Ab agar dobara mere parivaar ki taraf aankh uthai, toh anjaam bahut bura hoga!',
      },
      {
        role: 'Angry Boss',
        tone: 'Harsh & Stern',
        style: 'Speak like an enraged manager delivering a harsh, sharp, impatient scolding with firm authority.',
        sample: 'Mujhe excuses nahi, results chahiye! Kal subah das baje tak yeh report mere table par honi chahiye!',
      },
      {
        role: 'Heated Debate',
        tone: 'Sharp & Agitated',
        style: 'Speak like a fiery television debater arguing passionately and angrily with brisk emphatic cadence.',
        sample: 'Aap sach ko tod-marod kar pesh mat kijiye! Janta sab dekh rahi hai aur jawab zaroor maangegi!',
      },
      {
        role: 'Strict Angry Dad',
        tone: 'Heavy & Scolding',
        style: 'Speak like a stern, angry father expressing loud disappointment and demanding immediate discipline.',
        sample: 'Yeh kya halat bana rakhi hai kamre ki? Na padhai ka hosh, na samay ki qadar — seedha baith kar suno!',
      },
    ],
  },
  funny: {
    category: 'funny',
    badgeLabel: 'Funny',
    accentColors: ['#16a34a', '#22c55e', '#10b981', '#84cc16'],
    femaleBaseVoices: ['Zephyr', 'Kore'],
    maleBaseVoices: ['Puck', 'Fenrir'],
    femaleRoles: [
      {
        role: 'Stand-up Comedian',
        tone: 'Witty & Chuckling',
        style: 'Speak like a witty, hilarious female stand-up comedian delivering punchlines with upbeat grin and laughter.',
        sample: 'Maine diet shuru ki thi Monday se… par Tuesday ko biryani dekh kar mera imaan Monday par hi atak gaya!',
      },
      {
        role: 'Sarcastic Bestie',
        tone: 'Cheeky & Dramatic',
        style: 'Speak with playful exaggerated sarcasm, raised eyebrows in tone, and giggling friendly energy.',
        sample: 'Wah bhai wah, Oscar milna chahiye tumhari acting ko! Itna masoom chehra bana kar jhooth kaise bol lete ho?',
      },
      {
        role: 'Cartoon Comedy',
        tone: 'Bouncy & Goofy',
        style: 'Speak in a goofy, animated, bouncy cartoon comedy voice full of funny squeaks and joyful mischief.',
        sample: 'Arre baap re! Yeh button maine sirf dekhne ke liye dabaya tha… ab poora room kyun hila raha hai?',
      },
    ],
    maleRoles: [
      {
        role: 'Desi Stand-up',
        tone: 'Hilarious & Expressive',
        style: 'Speak like a hilarious desi stand-up comedian with lively pitch jumps, comic pauses, and warm chuckles.',
        sample: 'Dost ne kaha bhai paise double honge… aaj mera dost Dubai mein hai aur main bank ki line mein!',
      },
      {
        role: 'Roast Host',
        tone: 'Cheeky & Sharp',
        style: 'Speak like a cheeky, witty comedy roast host teasing affectionately with sharp punchline timing.',
        sample: 'Itni der se plan bana rahe ho Goa jaane ka… beta tumhari age tak pahunchte pahunchte Goa retirement home ban jayega!',
      },
      {
        role: 'Meme Narrator',
        tone: 'Exaggerated & Silly',
        style: 'Speak in a dramatically exaggerated, goofy meme-reel narrator voice switching between mock-serious and laughter.',
        sample: 'Aur yahan dekhiye ek aise insaan ko jo exam se ek raat pehle poora syllabus khatam karne ka sapna dekh raha hai!',
      },
    ],
  },
  emotional: {
    category: 'emotional',
    badgeLabel: 'Emotional',
    accentColors: ['#be123c', '#9f1239', '#e11d48', '#f43f5e'],
    femaleBaseVoices: ['Kore', 'Zephyr'],
    maleBaseVoices: ['Charon', 'Fenrir'],
    femaleRoles: [
      {
        role: 'Tearful Storyteller',
        tone: 'Deeply Emotional',
        style: 'Speak with raw, vulnerable, tearful emotional depth, gentle trembling breath, and heartfelt slow pauses.',
        sample: 'Kuch yaadein waqt ke saath dhundhli nahi hoti… bas aankhon ke kinaare chupchaap thehar jaati hain.',
      },
      {
        role: 'Painful Shayari',
        tone: 'Slow & Poetic',
        style: 'Speak softly and soulfully with heartbreak emotion, slow poetic pacing, and lingering sighs.',
        sample: 'Humne toh chaaha tha sirf ek chhota sa saath… par shayad qismat ko humari khushi manzoor nahi thi.',
      },
      {
        role: 'Touching Tribute',
        tone: 'Tender & Moving',
        style: 'Speak with warm, deeply grateful, choked-up emotional sincerity honoring someone beloved.',
        sample: 'Maa ki duaon mein woh taakat hoti hai jo har toofan ke saamne deewar ban kar khadi ho jaati hai.',
      },
    ],
    maleRoles: [
      {
        role: 'Heartbroken Narrator',
        tone: 'Heavy & Sad',
        style: 'Speak with heavy, aching, deeply emotional male sorrow, quiet vulnerable pace, and long reflective pauses.',
        sample: 'Aaj bhi phone mein tera number save hai… bas call lagane ki himmat ab baaki nahi rahi.',
      },
      {
        role: 'Soulful Shayari',
        tone: 'Velvet & Emotional',
        style: 'Speak with velvet, bittersweet Urdu-Hindi shayari emotion, resonant warmth, and poetic cadence.',
        sample: 'Bheed mein bhi bilkul akela lagta hoon aajkal, kyunki jo samajhta tha woh ab saath nahi hai.',
      },
      {
        role: 'Emotional Father',
        tone: 'Tender & Choked',
        style: 'Speak like a deeply loving, emotional father sharing heartfelt blessings with trembling warmth.',
        sample: 'Beti, tu hamesha khush rehna… is ghar ki har deewar ko teri muskuraahat ki aadat pad chuki hai.',
      },
    ],
  },
  kids: {
    category: 'kids',
    badgeLabel: 'Kids',
    accentColors: ['#f97316', '#fb923c', '#eab308', '#f59e0b'],
    femaleBaseVoices: ['Zephyr', 'Kore'],
    maleBaseVoices: ['Puck'],
    femaleRoles: [
      {
        role: 'Little Fairy Girl',
        tone: 'High-Pitched & Cute',
        style: 'Speak like a bubbly, innocent 6-year-old little girl with high-pitched wonder and sweet playful giggles.',
        sample: 'Dekho na! Aaj aasman mein indradhanush nikla hai — bilkul mere crayons jaisa pyara!',
      },
      {
        role: 'Curious Kid Sister',
        tone: 'Excited & Sweet',
        style: 'Speak like a lively 8-year-old Indian schoolgirl asking excited questions with cute innocent charm.',
        sample: 'Bhaiya, taare din mein kahan chhup jaate hain? Kya woh bhi so jaate hain hamari tarah?',
      },
    ],
    maleRoles: [
      {
        role: 'Cute Schoolboy',
        tone: 'Innocent & Bright',
        style: 'Speak like a bright, adorable 7-year-old boy speaking with cute innocence, wide-eyed excitement, and smile.',
        sample: 'Papa aaj mujhe drawing mein star mila! Maam ne kaha main bahut achha baccha hoon!',
      },
      {
        role: 'Playful Toddler',
        tone: 'Tiny & Giggly',
        style: 'Speak like a tiny, super cute, giggly 5-year-old child with cheerful bouncy rhythm and innocence.',
        sample: 'Mujhe ice cream chahiye! Badi wali chocolate ice cream, pleeease!',
      },
    ],
  },
  elder: {
    category: 'elder',
    badgeLabel: 'Elder',
    accentColors: ['#78716c', '#a16207', '#92400e', '#57534e'],
    femaleBaseVoices: ['Kore'],
    maleBaseVoices: ['Charon'],
    femaleRoles: [
      {
        role: 'Wise Nani',
        tone: 'Tender & Elderly',
        style: 'Speak like an affectionate 74-year-old Indian grandmother with a slow, warm, softly raspy nostalgic voice.',
        sample: 'Beta, jitna pyaar baantoge utna hi sukoon paoge. Yeh baat apne dil mein hamesha sambhal kar rakhna.',
      },
      {
        role: 'Folk Story Elder',
        tone: 'Warm & Aged',
        style: 'Speak like a gentle elderly woman narrating timeless village folk stories with comforting slow pauses.',
        sample: 'Bahut saal pehle is gao mein ek aisa banyan ka ped tha jiske neeche poori duniya ki baatein hoti thi.',
      },
    ],
    maleRoles: [
      {
        role: 'Village Elder',
        tone: 'Gravelly & Wise',
        style: 'Speak like an experienced 78-year-old Indian grandfather with a gravelly, slow, calm wise tone.',
        sample: 'Waqt sabko sikhata hai beta… bas sabar rakhne wala hi asli jeet haasil karta hai.',
      },
      {
        role: 'Old Sage Narrator',
        tone: 'Deep & Ancient',
        style: 'Speak like a revered ancient sage delivering timeless spiritual wisdom slowly with calm deep warmth.',
        sample: 'Shanti bahar nahi, tumhare apne bheetar hai — bas ek pal ke liye ruk kar khud ko suno.',
      },
    ],
  },
  special: {
    category: 'special',
    badgeLabel: 'Deep / Horror',
    accentColors: ['#4f46e5', '#6d28d9', '#7c3aed', '#3730a3'],
    femaleBaseVoices: ['Kore', 'Zephyr'],
    maleBaseVoices: ['Charon', 'Fenrir'],
    femaleRoles: [
      {
        role: 'Ghost Horror Story',
        tone: 'Eerie & Whispering',
        style: 'Speak in a chilling, eerie, hushed horror narrator tone with slow suspenseful pauses and trembling dread.',
        sample: 'Raat ke teen baje jab aaine mein dekha… toh mere peeche khadi parchaai muskura rahi thi.',
      },
      {
        role: 'Epic Fantasy Queen',
        tone: 'Regal & Deep',
        style: 'Speak like a commanding fantasy queen with low regal gravitas, cinematic echo, and majestic power.',
        sample: 'Is rajya ki raksha ke liye har talwar ab uthegi — andhera jitna bhi bada ho, ujala jeetega!',
      },
    ],
    maleRoles: [
      {
        role: 'Ultra-Deep Trailer',
        tone: 'Heavy Bass & Epic',
        style: 'Speak with an ultra-deep booming bass trailer voice, colossal chest resonance, slow intense dramatic pauses.',
        sample: 'Ek kahani jo waqt se purani hai… ek raaz jo maut se gehra hai… taiyaar ho jaiye!',
      },
      {
        role: 'Midnight Horror',
        tone: 'Chilling & Low',
        style: 'Speak in a dark, low, bone-chilling midnight horror voice with creeping dread and hushed pauses.',
        sample: 'Us kamre ka taala saalon se band tha… phir bhi har raat andar se kisi ke rone ki aawaz aati thi.',
      },
      {
        role: 'Gaming Hype Caster',
        tone: 'Explosive & Fast',
        style: 'Speak like an ultra-hyped esports gaming commentator shouting thrilling rapid action excitement.',
        sample: 'OH WHAT A CLUTCH! Aakhiri HP par teen enemies finish — kya zabardast comeback kiya hai bhai!',
      },
    ],
  },
};

// Distinct Female Names (111 unique names — zero overlap with Flagship 22)
const EXTRA_FEMALE_NAMES = [
  'Aadhya', 'Aanya', 'Aarna', 'Aashna', 'Aditi', 'Advika', 'Ahana', 'Aishwarya', 'Akanksha', 'Alisha',
  'Amaya', 'Amrita', 'Anamika', 'Anjali', 'Ankita', 'Anushka', 'Aparna', 'Aradhya', 'Archana', 'Arohi',
  'Ashwini', 'Avani', 'Ayesha', 'Barkha', 'Bhavna', 'Bhumika', 'Chahat', 'Charu', 'Chitra', 'Damini',
  'Deepika', 'Deeksha', 'Devika', 'Disha', 'Divya', 'Drishti', 'Ekta', 'Esha', 'Fatima', 'Garima',
  'Gauri', 'Gayatri', 'Geeta', 'Gitanjali', 'Harshita', 'Heena', 'Himani', 'Ira', 'Isha', 'Ishani',
  'Ishita', 'Janhvi', 'Jaya', 'JiYa', 'Juhi', 'Jyoti', 'Kajal', 'Kalyani', 'Kamya', 'Kanika',
  'Karishma', 'Kashish', 'Kirti', 'Komal', 'Kritika', 'Khushi', 'Lakshmi', 'Lavanya', 'Mahak', 'Mahi',
  'Malvika', 'Manisha', 'Mansi', 'Maya', 'Mehak', 'Mitali', 'Mona', 'Monika', 'Muskaan', 'Myra',
  'Naina', 'Namrata', 'Nandini', 'Navya', 'Neelam', 'Nidhi', 'Nikita', 'Nisha', 'Nitya', 'Pallavi',
  'Palak', 'Payal', 'Pooja', 'Prachi', 'Pragati', 'Pragya', 'Prerna', 'Preeti', 'Purnima', 'Rachna',
  'Radha', 'Ragini', 'Rashi', 'Rashmi', 'Reema', 'Rhea', 'Richa', 'Riddhi', 'Rina', 'Ritu',
  'Roshni',
].map((n) => (n === 'JiYa' ? 'Jiya' : n)); // 111 unique female names

// Distinct Male Names (111 unique names — zero overlap with Flagship 22)
const EXTRA_MALE_NAMES = [
  'Aakash', 'Aayush', 'Abhay', 'Abhinav', 'Abhishek', 'Aditya', 'Advait', 'Ajay', 'Akhil', 'Akshay',
  'Alok', 'Aman', 'Amar', 'Amit', 'Anand', 'Aniket', 'Anil', 'Ankit', 'Anmol', 'Ansh',
  'Anshul', 'Anuj', 'Arnav', 'Arpit', 'Ashish', 'Ashok', 'Atharv', 'Atul', 'Avinash', 'Ayush',
  'Bharat', 'Bhavesh', 'Chandan', 'Chetan', 'Chirag', 'Darshan', 'Deepak', 'Devansh', 'Dheeraj', 'Dhruv',
  'Dinesh', 'Divyansh', 'Eshaan', 'Gaurav', 'Girish', 'Gopal', 'Govind', 'Gulshan', 'Harsh', 'Harshit',
  'Hemant', 'Himanshu', 'Hitesh', 'Hrithik', 'Ishan', 'Jatin', 'Jay', 'Jitendra', 'Karan', 'Kartik',
  'Keshav', 'Kishan', 'Krishna', 'Kunal', 'Lakshay', 'Lalit', 'Lokesh', 'Madhav', 'Mahesh', 'Manav',
  'Manish', 'Manoj', 'Mayank', 'Mihir', 'Mohan', 'Mohit', 'Mukesh', 'Nakul', 'Naman', 'Narendra',
  'Naveen', 'Neeraj', 'Nikhil', 'Nilesh', 'Nitin', 'Om', 'Pankaj', 'Paras', 'Parth', 'Piyush',
  'Prabhat', 'Pradeep', 'Pranav', 'Prashant', 'Prateek', 'Prem', 'Prince', 'Puneet', 'Raghav', 'Rahul',
  'Raj', 'Rajat', 'Rajesh', 'Rakesh', 'Raman', 'Ramesh', 'Ranbir', 'Rishabh', 'Ritesh', 'Rohit',
  'Sachin',
]; // 111 unique male names

const MODE_ORDER: Array<keyof typeof MODE_TEMPLATES> = [
  'teacher',
  'professional',
  'girlfriend',
  'angry',
  'funny',
  'emotional',
  'kids',
  'elder',
  'special',
];

function buildExtraPersonas(): VoicePersona[] {
  const extras: VoicePersona[] = [];
  const usedIds = new Set(FLAGSHIP_VOICES.map((v) => v.id));

  // Weighted cycle giving strong coverage to requested modes (Teacher, Professional, GF, Angry, Funny, Emotional)
  const weightedModes: Array<keyof typeof MODE_TEMPLATES> = [
    'teacher',
    'professional',
    'girlfriend',
    'angry',
    'funny',
    'emotional',
    'teacher',
    'professional',
    'girlfriend',
    'angry',
    'kids',
    'elder',
    'special',
  ];

  // 111 Female + 111 Male = 222 NEW named personas
  for (let i = 0; i < EXTRA_FEMALE_NAMES.length; i++) {
    const rawName = EXTRA_FEMALE_NAMES[i];
    const modeKey = weightedModes[i % weightedModes.length];
    const tpl = MODE_TEMPLATES[modeKey];
    const roleInfo = tpl.femaleRoles[i % tpl.femaleRoles.length];
    const baseVoice = tpl.femaleBaseVoices[i % tpl.femaleBaseVoices.length];
    const accentColor = tpl.accentColors[i % tpl.accentColors.length];
    let id = rawName.toLowerCase().replace(/[^a-z0-9]+/g, '');
    if (usedIds.has(id)) id = `${id}f${i}`;
    usedIds.add(id);

    extras.push({
      id,
      name: rawName,
      gender: 'female',
      category: tpl.category,
      badgeLabel: tpl.badgeLabel,
      baseVoice,
      role: roleInfo.role,
      tone: roleInfo.tone,
      stylePrompt: roleInfo.style,
      accentColor,
      sampleLine: roleInfo.sample,
    });
  }

  for (let i = 0; i < EXTRA_MALE_NAMES.length; i++) {
    const rawName = EXTRA_MALE_NAMES[i];
    const modeKey = weightedModes[i % weightedModes.length];
    const tpl = MODE_TEMPLATES[modeKey];
    const roleInfo = tpl.maleRoles[i % tpl.maleRoles.length];
    const baseVoice = tpl.maleBaseVoices[i % tpl.maleBaseVoices.length];
    const accentColor = tpl.accentColors[i % tpl.accentColors.length];
    let id = rawName.toLowerCase().replace(/[^a-z0-9]+/g, '');
    if (usedIds.has(id)) id = `${id}m${i}`;
    usedIds.add(id);

    extras.push({
      id,
      name: rawName,
      gender: 'male',
      category: tpl.category,
      badgeLabel: modeKey === 'girlfriend' ? 'Romantic BF' : tpl.badgeLabel,
      baseVoice,
      role: roleInfo.role,
      tone: roleInfo.tone,
      stylePrompt: roleInfo.style,
      accentColor,
      sampleLine: roleInfo.sample,
    });
  }

  // Verify order interleaves nicely across modes so browsing All shows variety immediately
  const interleaved: VoicePersona[] = [];
  const females = extras.filter((v) => v.gender === 'female');
  const males = extras.filter((v) => v.gender === 'male');
  for (let i = 0; i < Math.max(females.length, males.length); i++) {
    if (females[i]) interleaved.push(females[i]);
    if (males[i]) interleaved.push(males[i]);
  }
  return interleaved;
}

export const VOICE_PERSONAS: VoicePersona[] = [...FLAGSHIP_VOICES, ...buildExtraPersonas()];

export const VOICE_CATEGORY_TABS: Array<{ id: 'all' | VoiceCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'teacher', label: 'Teacher' },
  { id: 'professional', label: 'Professional' },
  { id: 'girlfriend', label: 'GF / Romantic' },
  { id: 'angry', label: 'Angry' },
  { id: 'funny', label: 'Funny' },
  { id: 'emotional', label: 'Emotional' },
  { id: 'kids', label: 'Kids' },
  { id: 'elder', label: 'Elder' },
  { id: 'special', label: 'Deep / Horror' },
];

// Helper exported for checking mode count ordering
export const VOICE_MODE_ORDER = MODE_ORDER;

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
  { id: 'teacher', label: 'Teacher Mode', instruction: 'Speak like a clear, patient, encouraging school teacher explaining step by step with calm classroom pauses.' },
  { id: 'professional', label: 'Professional Mode', instruction: 'Speak with polished, confident, articulate executive professionalism and crisp broadcast clarity.' },
  { id: 'girlfriend', label: 'Girlfriend (GF) Mode', instruction: 'Speak in a sweet, warm, affectionate, caring, slightly playful girlfriend tone with a gentle smile in the voice.' },
  { id: 'romantic', label: 'Boyfriend / Romantic Mode', instruction: 'Speak in a tender, warm, loving, charming romantic partner tone with soft soothing intimacy.' },
  { id: 'angry', label: 'Angry / Furious Mode', instruction: 'Speak with intense anger, fiery raised energy, sharp clipped emphasis, and dramatic emotional heat.' },
  { id: 'strict_boss', label: 'Strict Boss / Scolding', instruction: 'Speak in a stern, impatient, sharp scolding authority tone with crisp firmness.' },
  { id: 'energetic', label: 'Energetic / YouTube', instruction: 'Speak enthusiastically with high energy and lively rhythm.' },
  { id: 'emotional', label: 'Emotional / Story', instruction: 'Speak with heartfelt emotion and gentle expressive pauses.' },
  { id: 'crying_emotional', label: 'Heartbreak / Deep Emotion', instruction: 'Speak with deeply moving, vulnerable, tearful emotion, soft trembling breath, and lingering pauses.' },
  { id: 'slow_motion', label: 'Slow Motion / Cinematic', instruction: 'Deliver in a slow, dramatic, dreamy slow-motion cadence with drawn-out emphasis and deep pauses.' },
  { id: 'funny', label: 'Funny / Comedy', instruction: 'Speak in a hilarious, playful, animated comedic style with sharp comic timing and cheerful laughter.' },
  { id: 'kid', label: 'Kid / Baccha Mode', instruction: 'Speak with a cute, bright, high-pitched, innocent childlike voice full of wonder and playful excitement.' },
  { id: 'elder', label: 'Elder / Dada-Dadi Mode', instruction: 'Speak with a slow, warm, slightly gravelly wise elderly voice full of affection and lived experience.' },
  { id: 'deep', label: 'Ultra-Deep / Heavy Bass', instruction: 'Speak in an ultra-deep, booming heavy bass voice with powerful chest resonance and cinematic authority.' },
  { id: 'horror', label: 'Horror / Ghost Story', instruction: 'Speak in an eerie, chilling, hushed suspenseful horror narrator tone with slow dread-filled pauses.' },
  { id: 'gaming', label: 'Gaming / Hype Caster', instruction: 'Speak like an ultra-hyped esports gaming commentator shouting thrilling fast-paced excitement.' },
  { id: 'shayari', label: 'Shayari / Poetic', instruction: 'Speak like a soulful Urdu/Hindi poet reciting heartfelt shayari with gentle musical pauses.' },
  { id: 'news', label: 'News Anchor', instruction: 'Speak with crisp, authoritative, broadcast-quality clarity.' },
  { id: 'calm', label: 'Calm & Soft', instruction: 'Speak slowly, peacefully, and softly like meditation narration.' },
  { id: 'dramatic', label: 'Dramatic / Suspense', instruction: 'Speak with cinematic intensity, low tone, and suspenseful pauses.' },
  { id: 'motivational', label: 'Motivational', instruction: 'Speak passionately with bold energy and inspiring conviction.' },
  { id: 'cheerful', label: 'Cheerful / Ad', instruction: 'Speak warmly and cheerfully like an engaging brand commercial.' },
] as const;

export function getVoiceById(id: string): VoicePersona {
  return VOICE_PERSONAS.find((v) => v.id === id) ?? VOICE_PERSONAS[0];
}
