const mongoose = require("mongoose");

const vitalsSchema = new mongoose.Schema({
  bp: { type: String, required: true },
  sugar: { type: String, required: true },
  weight: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Vitals", vitalsSchema);
