# AI Content Virality Analyzer — Backend

REST API that accepts user content (video/image/caption), sends it to OpenAI, and returns a structured virality analysis.

---

## 📁 Project Structure

```
backend/
├── controllers/
│   └── analyzeController.js   # Request handler — orchestrates analysis flow
├── middleware/
│   ├── errorHandler.js        # Centralised error handling
│   ├── upload.js              # Multer file-upload configuration
│   └── validateInput.js       # Input presence validation
├── routes/
│   └── analyzeRoutes.js       # POST /analyze route definition
├── services/
│   └── aiService.js           # AI prompt builder, API caller, response parser
├── uploads/                   # Temporary file storage (auto-cleaned)
├── app.js                     # Express app configuration
├── server.js                  # Entry point — starts HTTP server
├── .env                       # Environment variables (not committed)
├── .env.example               # Template for environment variables
├── .gitignore
├── package.json
└── README.md
```

---

## 🚀 Quick Start

### 1. Install dependencies

```bash
cd backend
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and set your OpenAI API key:

```bash
cp .env.example .env
```

Edit `.env`:

```env
OPENAI_API_KEY=sk-your-actual-api-key-here
```

### 3. Start the server

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

The server starts on `http://localhost:5000` by default.

---

## 📡 API Endpoints

### `GET /`

Returns service info and available endpoints.

### `GET /health`

Health check — returns `{ status: "ok", uptime: <seconds> }`.

### `POST /analyze`

Analyse content for virality potential.

**Content-Type:** `multipart/form-data`

| Field     | Type   | Required | Description                        |
|-----------|--------|----------|------------------------------------|
| `caption` | text   | No*      | Caption / text content to analyse  |
| `image`   | file   | No*      | Image file (JPEG, PNG, GIF, WebP)  |
| `video`   | file   | No*      | Video file (MP4, WebM, MOV, AVI)   |

> *At least one field must be provided.

**Example (cURL):**

```bash
curl -X POST http://localhost:5000/analyze \
  -F "caption=Check out this amazing sunset! 🌅" \
  -F "image=@./my-photo.jpg"
```

**Success Response (200):**

```json
{
  "score": 78,
  "breakdown": {
    "hook": 18,
    "engagement": 20,
    "visual": 22,
    "trend": 18
  },
  "feedback": [
    "Add a call-to-action to boost engagement",
    "Consider using trending audio",
    "The visual composition is strong — lead with it"
  ],
  "captions": [
    "Golden hour hits different 🌅✨",
    "Nature's masterpiece — no filter needed",
    "This view just stopped me in my tracks"
  ],
  "hashtags": [
    "#sunset",
    "#goldenhour",
    "#naturephotography",
    "#nofilter",
    "#viralcontent"
  ]
}
```

**Error Responses:**

| Status | Description                              |
|--------|------------------------------------------|
| 400    | No content provided / invalid input      |
| 413    | File too large (>50 MB default)          |
| 500    | AI service error / internal server error |

---

## ⚙️ Environment Variables

| Variable         | Default                 | Description                          |
|------------------|-------------------------|--------------------------------------|
| `PORT`           | `5000`                  | Server port                          |
| `NODE_ENV`       | `development`           | Environment mode                     |
| `OPENAI_API_KEY` | —                       | **Required.** OpenAI API key         |
| `OPENAI_MODEL`   | `gpt-4o`               | Model to use for analysis            |
| `CORS_ORIGIN`    | `http://localhost:3000` | Allowed CORS origin                  |
| `MAX_FILE_SIZE`  | `52428800` (50 MB)      | Max upload size in bytes             |

---

## 🏗️ Architecture

```
Client  →  POST /analyze
              │
              ├── upload.js          (Multer — save files to disk)
              ├── validateInput.js   (ensure ≥1 content field)
              ├── analyzeController  (orchestrate)
              │       │
              │       └── aiService  (build prompt → call OpenAI → parse JSON)
              │
              └── errorHandler.js   (catch & format errors)
```

---

## 📝 License

ISC
