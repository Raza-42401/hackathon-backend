const express = require("express");
const router = express.Router();
const Vitals = require("../models/Vitals");

// POST /api/vitals/add
router.post("/add", async (req, res) => {
  const { bp, sugar, weight } = req.body;

  if (!bp || !sugar || !weight) {
    return res.status(400).json({ error: "All fields are required" });
  }

  try {
    const newVitals = new Vitals({ bp, sugar, weight });
    await newVitals.save();
    res.status(201).json({ message: "Vitals added successfully", vitals: newVitals });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// GET /api/vitals
router.get("/", async (req, res) => {
  try {
    const vitals = await Vitals.find().sort({ createdAt: -1 });
    res.json(vitals);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
