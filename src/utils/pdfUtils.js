import * as pdfjsLib from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

const Y_THRESHOLD = 3; // Items within 3 units of Y are same line

/**
 * Load PDF from file and extract words with positions
 * @param {File} file - PDF file
 * @returns {Promise<{pdfDoc: object, words: Array<{text: string, pageIndex: number, lineIndex: number, x: number, y: number}>, lines: string[]}>}
 */
export async function loadPdfAndExtractWords(file) {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const numPages = pdf.numPages;

  const allWords = [];
  const linesByPage = [];

  for (let pageIndex = 0; pageIndex < numPages; pageIndex++) {
    const page = await pdf.getPage(pageIndex + 1);
    const textContent = await page.getTextContent({ includeMarkedContent: true });
    const items = textContent.items;
    if (!items || items.length === 0) {
      linesByPage.push([]);
      continue;
    }

    // Group items by Y position into lines
    const lineGroups = [];
    let currentLine = [];
    let lastY = null;

    for (const item of items) {
      const y = item.transform ? item.transform[5] : 0;
      const str = item.str ?? '';

      if (str === '') continue;

      if (lastY === null || Math.abs(y - lastY) <= Y_THRESHOLD) {
        currentLine.push({ ...item, y });
        lastY = y;
      } else {
        if (currentLine.length > 0) {
          lineGroups.push(currentLine);
        }
        currentLine = [{ ...item, y }];
        lastY = y;
      }
    }
    if (currentLine.length > 0) {
      lineGroups.push(currentLine);
    }

    const pageLines = [];
    lineGroups.forEach((group, lineIndex) => {
      const lineText = group.map((g) => g.str).join('');
      const words = lineText.split(/\s+/).filter(Boolean);

      for (const word of words) {
        const firstItem = group[0];
        const x = firstItem.transform ? firstItem.transform[4] : 0;
        const y = firstItem.y ?? 0;
        allWords.push({
          text: word,
          pageIndex,
          lineIndex,
          x,
          y,
        });
      }

      pageLines.push(lineText.trim());
    });

    linesByPage.push(pageLines);
  }

  // Assign global line indices (across pages)
  let globalLineIdx = 0;
  let lastKey = null;
  for (const w of allWords) {
    const key = `${w.pageIndex}-${w.lineIndex}`;
    if (key !== lastKey) {
      globalLineIdx++;
      lastKey = key;
    }
    w.globalLineIndex = globalLineIdx - 1;
  }

  const lines = linesByPage.flat();

  return { pdfDoc: pdf, words: allWords, lines, linesByPage };
}
