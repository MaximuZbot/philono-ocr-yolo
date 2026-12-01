# Philono — Multi-Tier Screenshot OCR, ONNX YOLO & AI Engagement Extractor

Philono converts batch uploads and Google Drive folders of social media / Instagram Reels screenshots into structured datasets (username, views, likes, comments, shares, reposts, saves) with interactive analytics, campaign reporting, and CSV/PDF export.

It combines **client-side computer vision (`onnxruntime-web`)**, **browser OCR (`tesseract.js`)**, **Gemini Vision fallback**, a **Python YOLOv11 + EasyOCR batch pipeline**, and an **Android Jetpack Compose companion client**.

---

## How It Works (Architecture)

```mermaid
flowchart LR
    A[Drag-and-Drop / Google Drive Folder] --> B{Extraction Engine}
    B -->|Tier 1: Browser Local| C[localAnalysisService.ts\nTesseract.js + Regex Heuristics]
    B -->|Tier 2: Browser ONNX| D[localYoloService.ts\nONNX Runtime Web YOLO -> Crop -> Tesseract OCR]
    B -->|Tier 3: Multimodal AI| E[geminiService.ts / Netlify Function\nGemini Vision Structured JSON]
    B -->|Tier 4: Headless Batch| F[python-pipeline/yolo_ocr_pipeline.py\nUltralytics YOLOv11 + EasyOCR -> Google Sheets]
    C --> G[Normalized InstagramData]
    D --> G
    E --> G
    G --> H[Analytics Dashboard / CSV & PDF Export]
```

### Key Subsystems
1. **Browser ONNX YOLO + Crop OCR ([`services/localYoloService.ts`](services/localYoloService.ts))**
   - Resizes screenshots to `640x640`, transposes RGB channels into `CHW` float32 tensors, and executes inference with `onnxruntime-web`.
   - Detects icon classes (`comments`, `likes`, `number`, `shares`, `username`, `views`), pairs icons with nearest numeric bounding boxes using Euclidean center-distance matching, crops each numeric region on an offscreen `<canvas>`, and runs `Tesseract.recognize` per crop.
2. **Local Tesseract Heuristic Parser ([`services/localAnalysisService.ts`](services/localAnalysisService.ts))**
   - Runs zero-backend OCR via `tesseract.js`, extracts `@username` anchors, normalizes shorthand counts (`1.2K`, `3.4M`), and maps metrics locally.
3. **Gemini Vision Fallback ([`services/geminiService.ts`](services/geminiService.ts) & [`netlify/functions/analyze.js`](netlify/functions/analyze.js))**
   - Scales images (`<= 1024px` JPEG) and prompts Gemini for schema-constrained JSON extraction + strategic campaign insights.
4. **Google Drive Service-Account Ingestion ([`services/driveService.ts`](services/driveService.ts))**
   - Parses `/drive/folders/...` and `/file/d/...` URLs and supports browser-side JWT auth via `jose` stored locally in IndexedDB ([`services/dbService.ts`](services/dbService.ts)).
5. **Python YOLOv11 + EasyOCR Batch Pipeline ([`python-pipeline/yolo_ocr_pipeline.py`](python-pipeline/yolo_ocr_pipeline.py))**
   - Standalone Python automation script that downloads images from a Google Drive folder, runs custom `ultralytics` YOLO detection + `easyocr` proximity matching, and appends structured rows directly to Google Sheets.
6. **Android Jetpack Compose Client ([`app/`](app/))**
   - Kotlin + Jetpack Compose mobile interface (`MainActivity.kt`, `AnalyzeScreen.kt`, `ChatScreen.kt`, `PricingScreen.kt`).

---

## Quick Start (Web App)

### Prerequisites
- Node.js 18+

### Setup
```bash
npm install
cp .env.example .env.local
```

Configure `.env.local` as needed:
- Set `VITE_GEMINI_API_KEY` if you want Gemini Vision extraction and AI campaign summaries.
- Leave Firebase variables blank to run in **local-first mode** (local Tesseract/ONNX extraction + CSV/PDF export work without Firebase), or supply `VITE_FIREBASE_*` keys for access codes, usage metering, and support chat sync.

### Development & Build
```bash
npm run dev      # Start Vite dev server
npm run lint     # Run TypeScript check (tsc --noEmit)
npm run build    # Production bundle -> dist/
```

---

## Quick Start (Python YOLOv11 + EasyOCR Batch Pipeline)

```bash
cd python-pipeline
pip install -r requirements.txt
export GOOGLE_DRIVE_FOLDER_ID="your-folder-id"
export GOOGLE_SPREADSHEET_ID="your-sheet-id"
export GOOGLE_SERVICE_ACCOUNT_FILE="service_account.json"
export YOLO_MODEL_PATH="best.pt"
python yolo_ocr_pipeline.py
```

---

## License

Released under the [MIT License](LICENSE).
