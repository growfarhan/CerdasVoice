import { VoiceOption } from './types';

// Gemini Base Voices: Puck, Charon, Kore, Fenrir, Zephyr
// We create variations by combining base voices with style prompts.

export const AVAILABLE_VOICES: VoiceOption[] = [
  // --- MALE VOICES (Standard) ---
  
  // PUCK VARIATIONS
  { id: 'puck_story', name: 'Storyteller Classic', gender: 'Male', description: 'Soft, engaging, perfect for audiobooks', baseVoice: 'Puck' },
  { id: 'puck_whisper', name: 'Midnight Whisper', gender: 'Male', description: 'Quiet, mysterious, ASMR-style', baseVoice: 'Puck', stylePrompt: 'Whisper this softly and mysteriously.' },
  { id: 'puck_happy', name: 'Cheerful Buddy', gender: 'Male', description: 'Upbeat, friendly, casual conversation', baseVoice: 'Puck', stylePrompt: 'Speak in a very happy, upbeat, and friendly tone.' },
  { id: 'puck_sad', name: 'Melancholy', gender: 'Male', description: 'Sad, slow, emotional', baseVoice: 'Puck', stylePrompt: 'Speak in a sad, slow, and emotional tone.' },
  { id: 'puck_poet', name: 'The Poet', gender: 'Male', description: 'Rhythmic, expressive, lyrical', baseVoice: 'Puck', stylePrompt: 'Read this like a poem, with rhythm and expression.' },

  // CHARON VARIATIONS
  { id: 'charon_news', name: 'News Anchor', gender: 'Male', description: 'Deep, authoritative, standard broadcast', baseVoice: 'Charon' },
  { id: 'charon_movie', name: 'Movie Trailer', gender: 'Male', description: 'Epic, gravelly, dramatic', baseVoice: 'Charon', stylePrompt: 'Speak in a deep, epic, movie trailer voice.' },
  { id: 'charon_corp', name: 'Corporate CEO', gender: 'Male', description: 'Professional, serious, boardroom style', baseVoice: 'Charon', stylePrompt: 'Speak in a professional, serious, corporate tone.' },
  { id: 'charon_angry', name: 'Aggressive Commander', gender: 'Male', description: 'Loud, commanding, intense', baseVoice: 'Charon', stylePrompt: 'Speak in an angry, commanding, and intense voice.' },
  { id: 'charon_old', name: 'Wise Elder', gender: 'Male', description: 'Slow, raspier, wisdom-filled', baseVoice: 'Charon', stylePrompt: 'Speak like an old, wise man, slowly and thoughtfully.' },

  // FENRIR VARIATIONS
  { id: 'fenrir_gamer', name: 'Pro Gamer', gender: 'Male', description: 'Fast, energetic, hype', baseVoice: 'Fenrir' },
  { id: 'fenrir_sales', name: 'Radio Sales', gender: 'Male', description: 'Punchy, persuasive, high energy', baseVoice: 'Fenrir', stylePrompt: 'Speak like a fast-talking radio salesman.' },
  { id: 'fenrir_scifi', name: 'Sci-Fi Hero', gender: 'Male', description: 'Bold, futuristic, action-oriented', baseVoice: 'Fenrir', stylePrompt: 'Speak like an action hero in a sci-fi movie.' },
  { id: 'fenrir_chill', name: 'Laid Back', gender: 'Male', description: 'Relaxed, cool, effortless', baseVoice: 'Fenrir', stylePrompt: 'Speak in a very relaxed, chill, and cool tone.' },
  { id: 'fenrir_villain', name: 'The Villain', gender: 'Male', description: 'Cunning, sharp, slightly evil', baseVoice: 'Fenrir', stylePrompt: 'Speak like a cunning, intelligent villain.' },


  // --- FEMALE VOICES (Standard) ---

  // KORE VARIATIONS
  { id: 'kore_meditate', name: 'Mindfulness Guide', gender: 'Female', description: 'Calm, soothing, very slow', baseVoice: 'Kore' },
  { id: 'kore_mom', name: 'Gentle Mother', gender: 'Female', description: 'Warm, caring, nurturing', baseVoice: 'Kore', stylePrompt: 'Speak in a warm, nurturing, motherly tone.' },
  { id: 'kore_nature', name: 'Nature Documentary', gender: 'Female', description: 'Observational, soft, educational', baseVoice: 'Kore', stylePrompt: 'Speak like a narrator for a nature documentary.' },
  { id: 'kore_sad', name: 'Heartbroken', gender: 'Female', description: 'Emotional, tearful, quiet', baseVoice: 'Kore', stylePrompt: 'Speak in a very sad, almost tearful voice.' },
  { id: 'kore_dream', name: 'Dream State', gender: 'Female', description: 'Ethereal, airy, echoey feel', baseVoice: 'Kore', stylePrompt: 'Speak in an airy, ethereal, dream-like voice.' },

  // ZEPHYR VARIATIONS
  { id: 'zephyr_assistant', name: 'AI Assistant', gender: 'Female', description: 'Clear, helpful, neutral', baseVoice: 'Zephyr' },
  { id: 'zephyr_happy', name: 'Pop Star', gender: 'Female', description: 'Bubbly, energetic, youthful', baseVoice: 'Zephyr', stylePrompt: 'Speak in a bubbly, energetic, pop-star tone.' },
  { id: 'zephyr_teacher', name: 'Strict Teacher', gender: 'Female', description: 'Articulate, firm, educational', baseVoice: 'Zephyr', stylePrompt: 'Speak in a strict but articulate teacher\'s voice.' },
  { id: 'zephyr_news', name: 'Daily Briefing', gender: 'Female', description: 'Fast, informative, crisp', baseVoice: 'Zephyr', stylePrompt: 'Speak like a fast-paced news reporter.' },
  { id: 'zephyr_fear', name: 'Scared Victim', gender: 'Female', description: 'Trembling, fast, nervous', baseVoice: 'Zephyr', stylePrompt: 'Speak in a scared, nervous, trembling voice.' },

  // --- PODCAST SERIES ---
  { id: 'podcast_host_energetic', name: 'Podcast Host (Hype)', gender: 'Male', description: 'High energy, welcoming, engaging host', baseVoice: 'Fenrir', stylePrompt: 'Speak like an energetic and engaging podcast host welcoming listeners.' },
  { id: 'podcast_host_deep', name: 'Podcast Host (Deep)', gender: 'Female', description: 'Journalistic, clear, storytelling vibe', baseVoice: 'Zephyr', stylePrompt: 'Speak like a professional investigative journalist hosting a serious podcast.' },
  { id: 'podcast_interview', name: 'Interviewer', gender: 'Male', description: 'Conversational, inquisitive, relaxed', baseVoice: 'Charon', stylePrompt: 'Speak in a conversational, inquisitive interview tone.' },
  { id: 'podcast_casual', name: 'Casual Chat', gender: 'Male', description: 'Friendly, unscripted feel, natural', baseVoice: 'Puck', stylePrompt: 'Speak in a very casual, unscripted, and conversational way.' },

  // --- LAGU / SINGING STYLES (Experimental) ---
  { id: 'song_lullaby', name: 'Lullaby (Lagu Tidur)', gender: 'Female', description: 'Soft singing, slow tempo, humming', baseVoice: 'Kore', stylePrompt: 'Sing this softly and slowly like a lullaby song.' },
  { id: 'song_rap', name: 'Rapper (Lagu Rap)', gender: 'Male', description: 'Rhythmic, fast, punchy flow', baseVoice: 'Fenrir', stylePrompt: 'Rap these words with a strong beat and rhythmic flow.' },
  { id: 'song_ballad', name: 'Ballad (Lagu Sedih)', gender: 'Male', description: 'Melodic, poetic, emotional reading', baseVoice: 'Puck', stylePrompt: 'Recite this like a slow, emotional song lyric or ballad.' },
  { id: 'song_pop', name: 'Pop Idol (Lagu Pop)', gender: 'Female', description: 'Upbeat, musical, high pitch energy', baseVoice: 'Zephyr', stylePrompt: 'Sing this in an upbeat, happy pop song style.' },
  { id: 'song_musical', name: 'Musical Theater', gender: 'Female', description: 'Expressive singing, storytelling style', baseVoice: 'Zephyr', stylePrompt: 'Sing this like a musical theater performance, expressing the emotion of the lyrics through melody.' },
  { id: 'song_impro_female', name: 'Singer (Female)', gender: 'Female', description: 'Sings text with improvised melody', baseVoice: 'Kore', stylePrompt: 'Sing the following text with a clear, improvised melody.' },
  { id: 'song_impro_male', name: 'Singer (Male)', gender: 'Male', description: 'Sings text with improvised melody', baseVoice: 'Fenrir', stylePrompt: 'Sing the following text with a clear, improvised melody.' },
];

export const SAMPLE_RATE = 24000;
