import { useCallback, useRef, useState } from 'react';

const ACCEPTED_TYPES = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp', 'image/bmp', 'image/tiff'];

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function FileUpload({ file, onFileSelect, onFileClear }) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef(null);

  const handleFiles = useCallback(
    (fileList) => {
      const picked = fileList?.[0];
      if (!picked) return;

      if (!ACCEPTED_TYPES.includes(picked.type)) {
        onFileSelect(null, 'Please upload a PDF or an image file (PNG, JPG, WEBP, BMP, TIFF).');
        return;
      }

      onFileSelect(picked, null);
    },
    [onFileSelect]
  );

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  if (file) {
    return (
      <div className="file-chip">
        <span>📄</span>
        <span className="file-chip__name">{file.name}</span>
        <span className="file-chip__size">{formatBytes(file.size)}</span>
        <button type="button" className="file-chip__remove" onClick={onFileClear}>
          Remove
        </button>
      </div>
    );
  }

  return (
    <div
      className={`dropzone${isDragging ? ' dragging' : ''}`}
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
      }}
    >
      <div className="dropzone__icon">✎</div>
      <p className="dropzone__title">Drop a document, or click to browse</p>
      <p className="dropzone__hint">PDF or scanned image (PNG, JPG, WEBP) · up to 15MB</p>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_TYPES.join(',')}
        onChange={(e) => handleFiles(e.target.files)}
      />
    </div>
  );
}
