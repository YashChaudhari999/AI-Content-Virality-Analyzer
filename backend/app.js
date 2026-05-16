const express = require("express");
const cors = require("cors");
const path = require("path");
const analyzeRoutes = require("./routes/analyzeRoutes");
const errorHandler = require("./middleware/errorHandler");

const app = express();

// --------------- Global Middleware ---------------

// Parse CORS_ORIGIN: supports comma-separated origins or wildcard
const allowedOrigins = (() => {
  const raw = process.env.CORS_ORIGIN || "*";
  if (raw === "*") return "*";
  return raw.split(",").map((o) => o.trim());
})();

app.use(
  cors({
    origin: allowedOrigins === "*"
      ? "*"
      : (origin, cb) => {
          // Allow requests with no origin (server-to-server, curl, etc.)
          if (!origin || allowedOrigins.includes(origin)) {
            cb(null, true);
          } else {
            cb(new Error(`CORS: origin ${origin} not allowed`));
          }
        },
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// Serve uploaded files statically (useful for debugging; disable in prod)
if (process.env.NODE_ENV !== "production") {
  app.use("/uploads", express.static(path.join(__dirname, "uploads")));
}

// --------------- Routes ---------------

app.get("/", (_req, res) => {
  res.json({
    service: "AI Content Virality Analyzer",
    version: "1.0.0",
    status: "running",
    endpoints: {
      analyze: "POST /analyze",
      health: "GET /health",
    },
  });
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok", uptime: process.uptime() });
});

app.use("/analyze", analyzeRoutes);

// --------------- Error Handling ---------------

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Centralized error handler
app.use(errorHandler);

module.exports = app;
