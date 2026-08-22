# 📝 Marginalia — Document Summary Assistant

Upload a PDF or a scanned image and get back an instant, highlighted summary —
short, medium, or long — plus a key-points list and the full extracted text.

No external AI API key required: summarization runs on a self-contained
extractive algorithm (see [`APPROACH.md`](./APPROACH.md) for how it works).

## Features

- 📤 Drag-and-drop or click-to-browse upload (PDF, PNG, JPG, WEBP, BMP, TIFF)
- 📄 PDF text extraction (`pdf-parse`)
- 🔍 OCR for scanned images (`tesseract.js`, with the language model bundled
  locally — no CDN round-trip at request time)
- ✂️ Adjustable summary length: short / medium / long
- ⭐ Auto-extracted key points, in addition to the flowing summary
- ⏳ Loading and error states throughout
- 📱 Responsive, mobile-friendly UI

## Tech stack

| Layer     | Choice                                   |
| --------- | ----------------------------------------- |
| Frontend  | React 18 + Vite, plain CSS (no framework) |
| Backend   | Node.js + Express                         |
| Uploads   | Multer (in-memory, 15MB limit)            |
| PDF       | `pdf-parse`                               |
| OCR       | `tesseract.js` (local `eng.traineddata`)  |
| Summary   | Custom frequency-weighted extractive summarizer |

## Project structure

```
document-summary-assistant/
├── backend/
│   ├── server.js              # Express app + /api/summarize endpoint
│   ├── utils/
│   │   ├── textExtractor.js   # PDF + OCR text extraction
│   │   └── summarizer.js      # Extractive summarization logic
│   └── tessdata/eng.traineddata
├── frontend/
│   ├── index.html
│   └── src/
│       ├── App.jsx
│       ├── api.js
│       ├── index.css
│       └── components/
│           ├── FileUpload.jsx
│           └── ResultsView.jsx
├── APPROACH.md
└── README.md
```

## Running locally

Requires Node.js 18+.

### 1. Backend

```bash
cd backend
npm install
npm start        # runs on http://localhost:5000
```

Health check: `GET http://localhost:5000/api/health`

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev       # runs on http://localhost:5173
```

The Vite dev server proxies `/api/*` requests to `http://localhost:5000`
(see `frontend/vite.config.js`), so just open http://localhost:5173.

## API

### `POST /api/summarize`

Multipart form data:

| Field    | Type   | Required | Notes                                  |
| -------- | ------ | -------- | --------------------------------------- |
| `file`   | File   | yes      | PDF or image, up to 15MB                |
| `length` | string | no       | `short` \| `medium` \| `long` (default `medium`) |

Response:

```json
{
  "fileName": "report.pdf",
  "extractionMethod": "pdf-parse",
  "pageCount": 4,
  "length": "medium",
  "wordCount": 1820,
  "sentenceCount": 96,
  "summary": "...",
  "keyPoints": ["...", "..."],
  "fullText": "..."
}
```

## Deployment

- **Frontend**: build with `npm run build` (outputs `frontend/dist/`) and deploy
  to Netlify or Vercel as a static site. Set `VITE_API_BASE_URL` to the deployed
  backend's URL (e.g. `https://your-api.onrender.com/api`).
- **Backend**: deploy to Render, Railway, or Fly.io (a persistent Node process,
  rather than a serverless function, is recommended since OCR requests can run
  a few seconds and Tesseract needs its worker files available on disk).

## Known limitations

- OCR accuracy depends on scan quality; noisy or low-resolution scans will
  extract less cleanly.
- The summarizer is extractive (it selects existing sentences) rather than
  abstractive (it doesn't paraphrase), which keeps it fast, free, and
  dependency-free, at the cost of some fluency compared to an LLM-generated
  summary.
