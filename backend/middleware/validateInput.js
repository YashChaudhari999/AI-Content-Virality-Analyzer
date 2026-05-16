/**
 * Validates that the request contains at least one piece of content
 * (a caption, an image, or a video) before proceeding.
 */
const validateInput = (req, res, next) => {
  const hasCaption = req.body.caption && req.body.caption.trim().length > 0;
  const hasImage = req.files && req.files.image && req.files.image.length > 0;
  const hasVideo = req.files && req.files.video && req.files.video.length > 0;

  if (!hasCaption && !hasImage && !hasVideo) {
    return res.status(400).json({
      error: "No content provided",
      message:
        "Please provide at least one of: caption (text), image (file), or video (file).",
    });
  }

  next();
};

module.exports = validateInput;
