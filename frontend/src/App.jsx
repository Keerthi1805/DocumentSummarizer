import { useState } from 'react';
import FileUpload from './components/FileUpload.jsx';
import ResultsView from './components/ResultsView.jsx';
import { summarizeDocument } from './api.js';

const LENGTHS = [
  { id: 'short', label: 'Short' },
  { id: 'medium', label: 'Medium' },
  { id: 'long', label: 'Long' },
];

export default function App() {
  const [file, setFile] = useState(null);
  const [length, setLength] = useState('medium');
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const handleFileSelect = (picked, message) => {
    setResult(null);
    setError(message);
    setFile(picked);
  };

  const handleFileClear = () => {
    setFile(null);
    setResult(null);
    setError(null);
    setStatus('idle');
  };

  const handleSummarize = async () => {
    if (!file) return;
    setStatus('loading');
    setError(null);

    try {
      const data = await summarizeDocument(file, length);
      setResult(data);
      setStatus('success');
    } catch (err) {
      setError(err.message);
      setStatus('error');
    }
  };

  return (
    <div className="app">
      <header className="hero">
        <div>
          <p className="hero__eyebrow">Document Summary Assistant</p>
          <h1 className="hero__title">
            Read less.
            <br />
            Understand <em>more</em>.
          </h1>
          <p className="hero__subtitle">
            Drop in a PDF or a scanned page. Marginalia pulls out the text, finds the
            sentences carrying the most weight, and hands you back a summary you can
            actually skim.
          </p>
        </div>
        <div className="hero__page" aria-hidden="true">
          <div className="hero__page-line" />
          <div className="hero__page-line marked" />
          <div className="hero__page-line short" />
          <div className="hero__page-line" />
          <div className="hero__page-line marked" style={{ animationDelay: '0.6s' }} />
          <div className="hero__page-line short" />
        </div>
      </header>

      <section className="card">
        <FileUpload file={file} onFileSelect={handleFileSelect} onFileClear={handleFileClear} />

        <div className="controls-row">
          <div className="length-picker" role="radiogroup" aria-label="Summary length">
            {LENGTHS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={length === opt.id}
                className={`length-picker__option${length === opt.id ? ' active' : ''}`}
                onClick={() => setLength(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="btn-primary"
            disabled={!file || status === 'loading'}
            onClick={handleSummarize}
          >
            {status === 'loading' ? 'Summarizing…' : 'Summarize document'}
          </button>
        </div>

        {status === 'loading' && (
          <div className="loading">
            <span className="loading__pen" />
            <span>Extracting text and finding the key sentences…</span>
          </div>
        )}

        {error && <div className="error-banner">{error}</div>}
      </section>

      {result && status === 'success' && <ResultsView result={result} />}

      <p className="footer-note">runs entirely on a lightweight local summarizer — no external AI API key required</p>
    </div>
  );
}
