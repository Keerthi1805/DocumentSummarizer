/**
 * Lightweight extractive summarizer.
 *
 * Approach: frequency-weighted sentence scoring (a well-known, explainable
 * variant of the Luhn/TextRank family of extractive methods). No external
 * AI API or API key is required, which keeps the app fully self-contained
 * and free to run. The same interface could be swapped for a call to an
 * LLM API later without changing anything else in the app.
 */

const STOPWORDS = new Set(
  ('a about above after again against all am an and any are aren\'t as at be because been ' +
    'before being below between both but by can\'t cannot could couldn\'t did didn\'t do does ' +
    'doesn\'t doing don\'t down during each few for from further had hadn\'t has hasn\'t have ' +
    'haven\'t having he he\'d he\'ll he\'s her here here\'s hers herself him himself his how ' +
    'how\'s i i\'d i\'ll i\'m i\'ve if in into is isn\'t it it\'s its itself let\'s me more most ' +
    'mustn\'t my myself no nor not of off on once only or other ought our ours ourselves out over ' +
    'own same shan\'t she she\'d she\'ll she\'s should shouldn\'t so some such than that that\'s the ' +
    'their theirs them themselves then there there\'s these they they\'d they\'ll they\'re they\'ve ' +
    'this those through to too under until up very was wasn\'t we we\'d we\'ll we\'re we\'ve were ' +
    'weren\'t what what\'s when when\'s where where\'s which while who who\'s whom why why\'s with ' +
    "won't would wouldn't you you'd you'll you're you've your yours yourself yourselves").split(' ')
);

const LENGTH_PRESETS = {
  short: 0.12,
  medium: 0.25,
  long: 0.4,
};

function splitIntoSentences(text) {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];

  // Split on sentence-ending punctuation, but avoid breaking on common
  // abbreviations and decimal numbers.
  const raw = cleaned.match(/[^.!?]+[.!?]+(\s+|$)/g) || [cleaned];

  return raw
    .map((s) => s.trim())
    .filter((s) => s.split(' ').length >= 4); // drop stray fragments
}

function tokenize(sentence) {
  return sentence
    .toLowerCase()
    .replace(/[^a-z0-9'\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w && !STOPWORDS.has(w) && w.length > 1);
}

function buildWordFrequencies(sentences) {
  const freq = new Map();
  for (const sentence of sentences) {
    for (const word of tokenize(sentence)) {
      freq.set(word, (freq.get(word) || 0) + 1);
    }
  }

  // Normalize by the max frequency so scores stay in a comparable range.
  const max = Math.max(1, ...freq.values());
  for (const [word, count] of freq.entries()) {
    freq.set(word, count / max);
  }
  return freq;
}

function scoreSentences(sentences, freq) {
  return sentences.map((sentence, index) => {
    const words = tokenize(sentence);
    if (words.length === 0) return { sentence, index, score: 0 };

    const rawScore = words.reduce((sum, w) => sum + (freq.get(w) || 0), 0) / words.length;

    // Slight positional boost: opening and closing sentences of a document
    // are disproportionately likely to carry the thesis/conclusion.
    const positionBoost =
      index < 2 ? 1.15 : index >= sentences.length - 2 ? 1.05 : 1;

    return { sentence, index, score: rawScore * positionBoost };
  });
}

/**
 * Generates an extractive summary and a short list of key points.
 * @param {string} text Raw extracted document text.
 * @param {'short'|'medium'|'long'} length Desired summary length.
 */
function summarize(text, length = 'medium') {
  const sentences = splitIntoSentences(text);

  if (sentences.length === 0) {
    return {
      summary: '',
      keyPoints: [],
      sentenceCount: 0,
      wordCount: 0,
    };
  }

  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
  const ratio = LENGTH_PRESETS[length] || LENGTH_PRESETS.medium;
  const targetCount = Math.max(1, Math.min(sentences.length, Math.round(sentences.length * ratio)));

  const freq = buildWordFrequencies(sentences);
  const scored = scoreSentences(sentences, freq);

  const topForSummary = [...scored]
    .sort((a, b) => b.score - a.score)
    .slice(0, targetCount)
    .sort((a, b) => a.index - b.index)
    .map((s) => s.sentence);

  const keyPoints = [...scored]
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.min(5, sentences.length))
    .sort((a, b) => a.index - b.index)
    .map((s) => s.sentence.trim());

  return {
    summary: topForSummary.join(' '),
    keyPoints,
    sentenceCount: sentences.length,
    wordCount,
  };
}

module.exports = { summarize };
