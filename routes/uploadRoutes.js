const express = require("express");
const router = express.Router();
const multer = require("multer");
const { v2: cloudinary } = require("cloudinary");
const streamifier = require("streamifier");
const Report = require("../models/Report");

// Cloudinary config
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Multer in-memory storage
const upload = multer({ storage: multer.memoryStorage() });

// Upload endpoint
router.post("/", upload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });

  try {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: "medical_reports" },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      streamifier.createReadStream(req.file.buffer).pipe(stream);
    });

    const report = await Report.create({
      filename: result.original_filename,
      url: result.secure_url,
    });

    res.json({ filename: report.filename, url: report.url });
  } catch (err) {
    res.status(500).json({ error: "Upload failed" });
  }
});

// Fetch all reports
router.get("/", async (req, res) => {
  try {
    const reports = await Report.find().sort({ uploadedAt: -1 });
    res.json(reports);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch reports" });
  }
});

module.exports = router;
