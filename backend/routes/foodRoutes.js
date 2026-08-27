const express = require("express");
const Food = require("../models/Food");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    res.json(await Food.find().sort({ createdAt: -1 }));
  } catch {
    res.status(500).json({ message: "Failed to get food items" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);
    if (!food) return res.status(404).json({ message: "Food not found" });
    res.json(food);
  } catch {
    res.status(500).json({ message: "Failed to get food" });
  }
});

router.post("/", protect, adminOnly, async (req, res) => {
  try {
    res.status(201).json(await Food.create(req.body));
  } catch {
    res.status(500).json({ message: "Failed to add food" });
  }
});

router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    const food = await Food.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!food) return res.status(404).json({ message: "Food not found" });
    res.json(food);
  } catch {
    res.status(500).json({ message: "Failed to update food" });
  }
});

router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    await Food.findByIdAndDelete(req.params.id);
    res.json({ message: "Food deleted" });
  } catch {
    res.status(500).json({ message: "Failed to delete food" });
  }
});

module.exports = router;
