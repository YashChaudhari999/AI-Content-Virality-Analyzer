const express = require("express");
const uploadFields = require("../middleware/upload");
const validateInput = require("../middleware/validateInput");
const { analyze } = require("../controllers/analyzeController");

const router = express.Router();

/**
 * POST /analyze
 *
 * Pipeline: upload files → validate input → analyze content
 */
router.post("/", uploadFields, validateInput, analyze);

module.exports = router;
