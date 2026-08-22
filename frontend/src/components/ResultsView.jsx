import { useState } from 'react';

function splitSentences(text) {
  return (text.match(/[^.!?]+[.!?]+(\s+|$)/g) || [text]).filter(Boolean);
}

export default function ResultsView({ result }) {
  const [tab, setTab] = useState('summary');

  const summarySentences = splitSentences(result.summary);

  return (
    <div className="results">
      <div className="results__header">
        <span className="results__filename">{result.fileName}</span>
        <div className="results__stats">
          <span>{result.wordCount} words</span>
          <span>{result.sentenceCount} sentences</span>
          <span>{result.extractionMethod === 'tesseract-ocr' ? 'OCR' : 'PDF text'}</span>
        </div>
      </div>

      <div className="results__tabs">
        <button
          type="button"
          className={`results__tab${tab === 'summary' ? ' active' : ''}`}
          onClick={() => setTab('summary')}
        >
          Summary
        </button>
        <button
          type="button"
          className={`results__tab${tab === 'keypoints' ? ' active' : ''}`}
          onClick={() => setTab('keypoints')}
        >
          Key points
        </button>
        <button
          type="button"
          className={`results__tab${tab === 'fulltext' ? ' active' : ''}`}
          onClick={() => setTab('fulltext')}
        >
          Full text
        </button>
      </div>

      {tab === 'summary' && (
        <div className="results__body">
          {summarySentences.map((sentence, i) => (
            <span key={i} className="mark-sentence" style={{ '--i': i }}>
              {sentence}
            </span>
          ))}
        </div>
      )}

      {tab === 'keypoints' && (
        <div className="results__body">
          <ul className="key-points">
            {result.keyPoints.map((point, i) => (
              <li key={i}>
                <span className="key-points__dash">{String(i + 1).padStart(2, '0')}</span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {tab === 'fulltext' && <div className="results__body mono">{result.fullText}</div>}
    </div>
  );
}
