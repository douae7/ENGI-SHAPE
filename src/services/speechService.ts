export interface SpeakCallbacks {
  onStart?: () => void;
  onBoundary?: (charIndex: number) => void;
  onEnd?: () => void;
  onError?: (reason: string) => void;
}

export interface SpeakOptions extends SpeakCallbacks {
  lang?: string;
  rate?: number;
  pitch?: number;
  volume?: number;
}

let speechSeq = 0;
let activeUtterance: SpeechSynthesisUtterance | null = null;
let pendingTimerId: number | null = null;
let voicesListenerAttached = false;
let cachedVoices: SpeechSynthesisVoice[] = [];

export function isSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

export function preloadVoices(): SpeechSynthesisVoice[] {
  if (!isSpeechSupported()) return [];
  const synth = window.speechSynthesis;

  const refresh = () => {
    const list = synth.getVoices();
    if (list.length > 0) {
      cachedVoices = list;
    }
  };

  refresh();

  if (!voicesListenerAttached && typeof synth.addEventListener === 'function') {
    voicesListenerAttached = true;
    synth.addEventListener('voiceschanged', refresh);
  }

  return cachedVoices;
}

function pickPreferredVoice(langPrefix = 'en'): SpeechSynthesisVoice | null {
  const voices = cachedVoices.length > 0 ? cachedVoices : preloadVoices();
  if (!voices.length) return null;

  const normalizedPrefix = langPrefix.toLowerCase();
  const matchingLang = voices.filter((v) =>
    v.lang.toLowerCase().startsWith(normalizedPrefix)
  );
  const pool = matchingLang.length > 0 ? matchingLang : voices;

  const preferredKeywords = [
    'google uk english male',
    'microsoft guy',
    'microsoft andrew',
    'microsoft brian',
    'microsoft ryan',
    'daniel',
    'arthur',
    'oliver',
    'natural',
    'enhanced',
    'google us english',
    'alex',
    'aaron',
  ];

  for (const kw of preferredKeywords) {
    const found = pool.find((v) => v.name.toLowerCase().includes(kw));
    if (found) return found;
  }

  const gbOrUs = pool.find((v) => /en[-_](gb|us)/i.test(v.lang));
  if (gbOrUs) return gbOrUs;

  return pool.find((v) => v.default) || pool[0] || null;
}

function splitSpeechChunks(rawText: string, maxChunkLength = 210): string[] {
  const clean = rawText
    .replace(/\s+/g, ' ')
    .replace(/[*_`#]/g, '')
    .trim();
  if (!clean) return [];
  if (clean.length <= maxChunkLength) return [clean];

  const sentences = clean.match(/[^.!?]+[.!?]*\s*/g) || [clean];
  const chunks: string[] = [];
  let buffer = '';

  for (const sentence of sentences) {
    const part = sentence.trim();
    if (!part) continue;

    if (part.length > maxChunkLength) {
      if (buffer) {
        chunks.push(buffer.trim());
        buffer = '';
      }
      const words = part.split(/\s+/);
      let line = '';
      for (const word of words) {
        if ((line + ' ' + word).trim().length > maxChunkLength) {
          if (line) chunks.push(line.trim());
          line = word;
        } else {
          line = (line ? line + ' ' : '') + word;
        }
      }
      if (line) chunks.push(line.trim());
    } else if ((buffer + ' ' + part).trim().length > maxChunkLength) {
      if (buffer) chunks.push(buffer.trim());
      buffer = part;
    } else {
      buffer = (buffer ? buffer + ' ' : '') + part;
    }
  }

  if (buffer.trim()) {
    chunks.push(buffer.trim());
  }

  return chunks;
}

export function stopSpeaking(): void {
  speechSeq += 1;
  if (pendingTimerId !== null) {
    window.clearTimeout(pendingTimerId);
    pendingTimerId = null;
  }
  activeUtterance = null;
  if (!isSpeechSupported()) return;
  try {
    const synth = window.speechSynthesis;
    if (synth.speaking || synth.pending || synth.paused) {
      synth.cancel();
    }
  } catch {
    // Ignore browser speech synthesis cancel errors
  }
}

export function speakText(text: string, options: SpeakOptions = {}): boolean {
  const clean = text.trim();
  if (!clean || !isSpeechSupported()) {
    options.onError?.('Speech synthesis is unavailable in this browser.');
    return false;
  }

  const chunks = splitSpeechChunks(clean);
  if (chunks.length === 0) return false;

  const synth = window.speechSynthesis;
  const wasActive = synth.speaking || synth.pending;

  stopSpeaking();
  const currentSeq = speechSeq;
  preloadVoices();

  const lang = options.lang ?? 'en-US';
  const rate = options.rate ?? 0.98;
  const pitch = options.pitch ?? 0.96;
  const volume = options.volume ?? 1;

  let hasStarted = false;

  const speakChunkAt = (index: number) => {
    if (currentSeq !== speechSeq) return;

    if (index >= chunks.length) {
      activeUtterance = null;
      options.onEnd?.();
      return;
    }

    try {
      if (synth.paused) {
        synth.resume();
      }
    } catch {
      // Ignore resume errors
    }

    const utterance = new SpeechSynthesisUtterance(chunks[index]);
    utterance.lang = lang;
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = volume;

    const voice = pickPreferredVoice(lang.slice(0, 2));
    if (voice) {
      utterance.voice = voice;
    }

    utterance.onstart = () => {
      if (currentSeq !== speechSeq) return;
      if (!hasStarted) {
        hasStarted = true;
        options.onStart?.();
      }
    };

    utterance.onboundary = (event) => {
      if (currentSeq !== speechSeq) return;
      options.onBoundary?.(event.charIndex ?? 0);
    };

    utterance.onend = () => {
      if (currentSeq !== speechSeq) return;
      speakChunkAt(index + 1);
    };

    utterance.onerror = (event) => {
      if (currentSeq !== speechSeq) return;
      const errCode = event.error || 'unknown';
      if (errCode === 'interrupted' || errCode === 'canceled') {
        return;
      }
      activeUtterance = null;
      options.onError?.(`Voice playback error (${errCode}).`);
    };

    // Retain module reference so Chromium GC cannot drop mid-utterance callbacks
    activeUtterance = utterance;
    synth.speak(utterance);
  };

  if (wasActive) {
    pendingTimerId = window.setTimeout(() => {
      pendingTimerId = null;
      speakChunkAt(0);
    }, 45);
  } else {
    speakChunkAt(0);
  }

  return true;
}
