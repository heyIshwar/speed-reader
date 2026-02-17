import { useRef, useEffect, useState } from 'react';

const SCALE = 1.5;

export default function PdfPreview({
  pdfDoc,
  currentWordIndex,
  words,
  setStartMode,
  onSetStart,
  onTogglePause,
}) {
  const scrollRef = useRef(null);
  const canvasRefs = useRef([]);
  const [pageViewports, setPageViewports] = useState([]);
  const [numPages, setNumPages] = useState(0);

  const currentWord = words[currentWordIndex];

  // Set numPages first so canvases mount
  useEffect(() => {
    if (!pdfDoc) return;
    setNumPages(pdfDoc.numPages);
  }, [pdfDoc]);

  // Render to canvas after canvases are mounted
  useEffect(() => {
    if (!pdfDoc || numPages === 0) return;

    let cancelled = false;
    const viewports = [];

    const load = async () => {
      for (let i = 0; i < numPages && !cancelled; i++) {
        const page = await pdfDoc.getPage(i + 1);
        const viewport = page.getViewport({ scale: SCALE });
        viewports.push({ width: viewport.width, height: viewport.height });

        const canvas = canvasRefs.current[i];
        if (!canvas || cancelled) continue;

        const ctx = canvas.getContext('2d');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        await page.render({
          canvasContext: ctx,
          viewport,
        }).promise;
      }

      if (!cancelled) setPageViewports(viewports);
    };

    load();
    return () => { cancelled = true; };
  }, [pdfDoc, numPages]);

  // Auto-scroll: keep current word visible (centered)
  useEffect(() => {
    const container = scrollRef.current;
    if (!container || currentWordIndex < 0 || !currentWord || pageViewports.length === 0) return;

    const { pageIndex, x, y } = currentWord;
    const vp = pageViewports[pageIndex];
    const viewportHeight = vp?.height ?? 0;
    const offsetAbove = pageViewports.slice(0, pageIndex).reduce((a, b) => a + b.height, 0);
    // PDF y is from bottom; canvas y from top: canvasY = viewportHeight - y
    const wordOffsetFromTop = offsetAbove + (viewportHeight - y);
    const containerHeight = container.clientHeight;
    const targetScrollTop = wordOffsetFromTop - containerHeight / 2;
    const clamped = Math.max(0, Math.min(targetScrollTop, container.scrollHeight - containerHeight));

    container.scrollTo({ top: clamped, behavior: 'smooth' });
  }, [currentWordIndex, currentWord, pageViewports]);

  const handleCanvasClick = (pageIndex, e) => {
    if (setStartMode) {
      const canvas = e.currentTarget;
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const clickX = (e.clientX - rect.left) * scaleX;
      const clickY = (e.clientY - rect.top) * scaleY;
      const vh = pageViewports[pageIndex]?.height ?? 0;
      const pdfY = vh - clickY;

      const pageWords = words.filter((w) => w.pageIndex === pageIndex);
      if (pageWords.length === 0) return;

      let nearest = pageWords[0];
      let minDist = Infinity;
      for (const w of pageWords) {
        const wx = w.x * SCALE;
        const wy = vh - w.y * SCALE;
        const dist = Math.hypot(wx - clickX, wy - clickY);
        if (dist < minDist) {
          minDist = dist;
          nearest = w;
        }
      }
      const wordIdx = words.findIndex((w) => w === nearest);
      if (wordIdx >= 0) onSetStart?.(wordIdx);
    } else {
      onTogglePause?.();
    }
  };

  const handleContainerClick = (e) => {
    if (!setStartMode && e.target.tagName !== 'CANVAS') onTogglePause?.();
  };

  if (!pdfDoc) {
    return (
      <div className="pdf-preview empty">
        <p>Upload a PDF to see the preview</p>
      </div>
    );
  }

  return (
    <div
      className={`pdf-preview ${setStartMode ? 'set-start-mode' : ''}`}
      onClick={handleContainerClick}
      role={!setStartMode ? 'button' : undefined}
      tabIndex={!setStartMode ? 0 : undefined}
      onKeyDown={!setStartMode ? (e) => e.key === ' ' && onTogglePause?.() : undefined}
    >
      <div ref={scrollRef} className="preview-scroll">
        {numPages === 0 ? (
          <p className="preview-loading">Loading pages...</p>
        ) : (
          Array.from({ length: numPages }, (_, i) => {
            const isCurrentPage = currentWord?.pageIndex === i;
            const vp = pageViewports[i];
            const vw = vp?.width ?? 612 * SCALE;
            const vh = vp?.height ?? 792 * SCALE;
            const canvasX = currentWord ? currentWord.x * SCALE : 0;
            const canvasY = currentWord ? vh - currentWord.y * SCALE : 0;
            const estWidth = currentWord ? Math.max(30, currentWord.text.length * 10) : 40;
            const estHeight = 24;
            return (
              <div key={i} className="preview-page">
                <div className="page-canvas-wrapper">
                  <canvas
                    ref={(el) => (canvasRefs.current[i] = el)}
                    onClick={(e) => handleCanvasClick(i, e)}
                    className={setStartMode ? 'clickable' : ''}
                  />
                  {isCurrentPage && currentWord && vh > 0 && (
                    <div
                      className="word-highlight"
                      style={{
                        left: `${(canvasX / vw) * 100}%`,
                        top: `${(canvasY / vh) * 100}%`,
                        width: `${(estWidth / vw) * 100}%`,
                        height: `${(estHeight / vh) * 100}%`,
                      }}
                    />
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
