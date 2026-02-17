# Speed Reader

A web app for speed reading PDFs. Upload a PDF, set your reading speed (WPM), and read word-by-word with an auto-scrolling preview.

## Features

- **PDF upload** – Drag and drop or click to upload
- **Word-by-word display** – Large, centered word display
- **Configurable WPM** – 100–1200 words per minute
- **PDF preview** – Rendered pages with auto-scroll and current word highlight
- **Set start position** – Click anywhere on the preview to start from that word
- **Pause / Resume** – Click to pause or resume reading
- **Progress bar** – Reading progress with percentage (3 decimal places)

## Tech Stack

- React 19 + Vite 5
- PDF.js for PDF parsing and rendering

## Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:5173 and upload a PDF to start.

## Build

```bash
npm run build
npm run preview
```

## Usage

1. Upload a PDF (text-based; scanned/image PDFs may not work)
2. Click the word display to start reading
3. Adjust WPM with the slider
4. Use "Set Start" and click a word in the preview to jump to that position
5. Click anywhere to pause or resume
