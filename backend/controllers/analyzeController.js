const fs = require("fs");
const path = require("path");
const { analyzeContent } = require("../services/aiService");

/**
 * POST /analyze
 *
 * Accepts multipart form data with optional `image`, `video` files and
 * a `caption` text field. Forwards the content to the AI service and
 * returns a structured virality analysis.
 */
async function analyze(req, res, next) {
  try {
    // Extract uploaded files (if any)
    const imageFile =
      req.files && req.files.image ? req.files.image[0] : null;
    const videoFile =
      req.files && req.files.video ? req.files.video[0] : null;
    const caption = req.body.caption || null;

    console.log("📥  Incoming analysis request");
    if (caption) console.log(`   Caption : "${caption.length > 80 ? caption.substring(0, 80) + '…' : caption}"`);
    if (imageFile) console.log(`   Image   : ${imageFile.originalname}`);
    if (videoFile) console.log(`   Video   : ${videoFile.originalname}`);

    // Call the AI service
    const result = await analyzeContent({
      caption,
      image: imageFile,
      video: videoFile,
    });

    console.log(`✅  Analysis complete — Virality score: ${result.score}/100`);

    // Clean up temporary files
    cleanupFile(imageFile);
    cleanupFile(videoFile);

    return res.status(200).json(result);
  } catch (error) {
    // Clean up files even on error
    cleanupFile(req.files?.image?.[0]);
    cleanupFile(req.files?.video?.[0]);

    next(error);
  }
}

/**
 * Removes a temporary uploaded file from disk.
 * @param {Object|null} file - Multer file object.
 */
function cleanupFile(file) {
  if (file && file.path) {
    fs.unlink(file.path, (err) => {
      if (err) console.warn(`⚠️  Failed to delete temp file: ${file.path}`);
    });
  }
}

module.exports = { analyze };
