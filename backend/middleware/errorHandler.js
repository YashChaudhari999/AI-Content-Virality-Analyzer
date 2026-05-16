/**
 * Centralized error-handling middleware.
 *
 * Catches Multer-specific errors (file too large, wrong type) as well as
 * generic application errors and returns a consistent JSON response.
 */
const multer = require("multer");

const errorHandler = (err, _req, res, _next) => {
  console.error("❌  Error:", err.message);

  // Multer MulterError instances (file too large, too many files, etc.)
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({
        error: "File too large",
        message: `Maximum allowed file size is ${
          (parseInt(process.env.MAX_FILE_SIZE, 10) || 50 * 1024 * 1024) /
          (1024 * 1024)
        } MB.`,
      });
    }

    if (err.code === "LIMIT_UNEXPECTED_FILE") {
      return res.status(400).json({
        error: "Unexpected file field",
        message: 'Only "video" and "image" file fields are accepted.',
      });
    }

    // Catch-all for other Multer errors
    return res.status(400).json({
      error: "File upload error",
      message: err.message,
    });
  }

  // Multer file-filter throws a plain Error (not MulterError)
  // Detect by checking if message mentions "Unsupported file type"
  if (err.message && err.message.startsWith("Unsupported file type")) {
    return res.status(415).json({
      error: "Unsupported file type",
      message: err.message,
    });
  }

  // CORS errors
  if (err.message && err.message.startsWith("CORS:")) {
    return res.status(403).json({
      error: "Forbidden",
      message: err.message,
    });
  }

  // Generic application errors
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    error: err.message || "Internal Server Error",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
};

module.exports = errorHandler;
