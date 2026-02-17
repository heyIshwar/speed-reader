import { useState, useCallback, useEffect, useRef } from 'react';
import PdfUploader from './components/PdfUploader';
import WordDisplay from './components/WordDisplay';
import Controls from './components/Controls';
import ProgressBar from './components/ProgressBar';
import PdfPreview from './components/PdfPreview';
import { loadPdfAndExtractWords } from './utils/pdfUtils';
import './App.css';

export default function App() {
  const [words, setWords] = useState([]);
  const [pdfDoc, setPdfDoc] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [startIndex, setStartIndex] = useState(0);
  const [wpm, setWpm] = useState(300);
  const [isPaused, setIsPaused] = useState(true);
  const [setStartMode, setSetStartMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const intervalRef = useRef(null);

  const handleFileLoad = useCallback(async ({ file, error: err }) => {
    if (err) {
      setError(err);
      setLoading(false);
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const { pdfDoc: doc, words: w } = await loadPdfAndExtractWords(file);
      setPdfDoc(doc);
      setWords(w);
      setCurrentIndex(0);
      setStartIndex(0);
      setIsPaused(true);
    } catch (e) {
      setError(e?.message || 'Failed to load PDF. Scanned/image PDFs may not work.');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSetStart = useCallback((index) => {
    if (typeof index === 'number') {
      setStartIndex(index);
      setCurrentIndex(index);
      setSetStartMode(false);
    } else {
      setSetStartMode((prev) => !prev);
    }
  }, []);

  const handleReset = useCallback(() => {
    setCurrentIndex(startIndex);
    setIsPaused(true);
  }, [startIndex]);

  const handleTogglePause = useCallback(() => {
    setIsPaused((p) => !p);
  }, []);

  // Auto-advance timer
  useEffect(() => {
    if (isPaused || words.length === 0 || currentIndex >= words.length - 1) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    const intervalMs = 60000 / wpm;
    intervalRef.current = setInterval(() => {
      setCurrentIndex((i) => {
        if (i >= words.length - 1) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
          return i;
        }
        return i + 1;
      });
    }, intervalMs);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isPaused, wpm, words.length, currentIndex]);

  const currentWord = words[currentIndex]?.text ?? null;

  return (
    <div className="app">
      <header className="header">
        <h1>Speed Reader</h1>
      </header>

      <PdfUploader
        onFileLoad={handleFileLoad}
        loading={loading}
        error={error}
      />

      {words.length > 0 && (
        <>
          <WordDisplay
            word={currentWord}
            isPaused={isPaused}
            onTogglePause={handleTogglePause}
          />

          <Controls
            wpm={wpm}
            onWpmChange={setWpm}
            onSetStart={handleSetStart}
            onReset={handleReset}
            setStartMode={setStartMode}
            hasPdf={words.length > 0}
          />

          <ProgressBar current={currentIndex} total={words.length} />

          <PdfPreview
            pdfDoc={pdfDoc}
            currentWordIndex={currentIndex}
            words={words}
            setStartMode={setStartMode}
            onSetStart={handleSetStart}
            onTogglePause={handleTogglePause}
          />
        </>
      )}
    </div>
  );
}
