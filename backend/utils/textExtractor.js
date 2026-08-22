const path = require('path');
const pdfParse = require('pdf-parse');
const Tesseract = require('tesseract.js');

// Bundle the English language data locally instead of fetching it from a
// CDN at request time. This keeps OCR fast, reliable, and working even in
// network-restricted or offline environments.
const TESSDATA_PATH = path.join(__dirname, '..', 'tessdata');

/**
 * Extracts raw text from a PDF buffer.
 * pdf-parse preserves paragraph breaks reasonably well by keeping
 * the original newline structure emitted by the PDF's text layer.
 */
async function extractFromPdf(buffer) {
  const data = await pdfParse(buffer);
  const text = (data.text || '')
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return {
    text,
    pageCount: data.numpages || null,
    method: 'pdf-parse',
  };
}

/**
 * Extracts text from an image buffer using Tesseract OCR.
 */
async function extractFromImage(buffer) {
  const result = await Tesseract.recognize(buffer, 'eng', {
    // Keep OCR quiet in server logs; progress is not needed server-side.
    logger: () => {},
    langPath: TESSDATA_PATH,
    gzip: false,
  });

  const text = (result.data.text || '').replace(/\n{3,}/g, '\n\n').trim();

  return {
    text,
    pageCount: 1,
    method: 'tesseract-ocr',
    confidence: result.data.confidence || null,
  };
}

const IMAGE_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/bmp',
  'image/tiff',
]);

async function extractText(file) {
  if (file.mimetype === 'application/pdf') {
    return extractFromPdf(file.buffer);
  }

  if (IMAGE_MIME_TYPES.has(file.mimetype)) {
    return extractFromImage(file.buffer);
  }

  throw new Error(`Unsupported file type: ${file.mimetype}`);
}

module.exports = { extractText, IMAGE_MIME_TYPES };
