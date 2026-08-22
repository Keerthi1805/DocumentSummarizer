const express = require('express');
const cors = require('cors');
const multer = require('multer');

const { extractText, IMAGE_MIME_TYPES } = require('./utils/textExtractor');
const { summarize } = require('./utils/summarizer');

const app = express();
const PORT = process.env.PORT || 5000;

const ALLOWED_MIME_TYPES = new Set(['application/pdf', ...IMAGE_MIME_TYPES]);
const MAX_FILE_SIZE_MB = 15;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE_MB * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`Unsupported file type: ${file.mimetype}. Please upload a PDF or image.`));
    }
  },
});

app.use(cors());
app.use(express.json());

// Guard against unexpected async failures (e.g. OCR worker issues) so a
// single bad file can never take the whole server down.
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled rejection:', reason);
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'document-summary-assistant-backend' });
});

app.post('/api/summarize', (req, res) => {
  upload.single('file')(req, res, async (err) => {
    if (err) {
      const status = err instanceof multer.MulterError ? 400 : 400;
      return res.status(status).json({ error: err.message });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No file was uploaded.' });
    }

    const length = ['short', 'medium', 'long'].includes(req.body.length)
      ? req.body.length
      : 'medium';

    try {
      const extraction = await extractText(req.file);

      if (!extraction.text || extraction.text.trim().length < 20) {
        return res.status(422).json({
          error:
            'Could not extract readable text from this file. If it is a scanned image, try a clearer, higher-resolution scan.',
        });
      }

      const result = summarize(extraction.text, length);

      return res.json({
        fileName: req.file.originalname,
        extractionMethod: extraction.method,
        pageCount: extraction.pageCount,
        length,
        wordCount: result.wordCount,
        sentenceCount: result.sentenceCount,
        summary: result.summary,
        keyPoints: result.keyPoints,
        fullText: extraction.text,
      });
    } catch (error) {
      console.error('Summarization error:', error);
      return res.status(500).json({
        error: 'Something went wrong while processing this document. Please try again.',
      });
    }
  });
});

// Fallback for unknown routes.
app.use((req, res) => {
  res.status(404).json({ error: 'Not found.' });
});

app.listen(PORT, () => {
  console.log(`Document Summary Assistant API running on http://localhost:${PORT}`);
});
