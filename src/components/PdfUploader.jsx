import { useCallback } from 'react';

export default function PdfUploader({ onFileLoad, loading, error }) {
  const handleFile = useCallback(
    (file) => {
      if (!file || file.type !== 'application/pdf') {
        onFileLoad?.({ error: 'Please select a valid PDF file' });
        return;
      }
      onFileLoad?.({ file });
    },
    [onFileLoad]
  );

  const handleChange = (e) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div className="pdf-uploader">
      <div
        className={`upload-zone ${loading ? 'loading' : ''} ${error ? 'error' : ''}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
      >
        <input
          type="file"
          accept="application/pdf"
          onChange={handleChange}
          disabled={loading}
          id="pdf-input"
        />
        <label htmlFor="pdf-input">
          {loading ? (
            <span>Loading PDF...</span>
          ) : error ? (
            <span className="error-text">{error}</span>
          ) : (
            <>
              <span>Drop PDF here</span>
              <span className="or">or click to upload</span>
            </>
          )}
        </label>
      </div>
    </div>
  );
}
