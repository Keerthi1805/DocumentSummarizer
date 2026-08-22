# Approach

Marginalia is a full-stack Document Summary Assistant: a React (Vite) frontend and a
Node/Express backend, talking over a single `/api/summarize` endpoint.

**Extraction.** PDFs go through `pdf-parse` for native text extraction. Images (scanned
documents) go through Tesseract.js for OCR, using a locally bundled English language
model so the app doesn't depend on fetching data from a CDN at request time — it works
offline and in restricted network environments.

**Summarization.** Rather than depending on a paid or rate-limited external AI API, I
built a small extractive summarizer: sentences are tokenized, stopwords removed, and
each word scored by normalized frequency across the document. Sentence scores are the
average word score, with a slight boost for opening/closing sentences (where theses and
conclusions usually live). The top-scoring sentences — chosen by the requested length
(short/medium/long) — are re-ordered to match the original document and returned as the
summary, plus a separate top-5 "key points" list. This keeps the app free, fast, and
fully self-contained, while the same interface could later be swapped for a call to an
LLM API without touching the rest of the app.

**Frontend.** A drag-and-drop uploader, a length picker, loading and error states, and a
tabbed results view (Summary / Key Points / Full Text) with a highlighter-style reveal
animation over the extracted key sentences.
