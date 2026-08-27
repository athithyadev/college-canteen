const express = require("express");
const Order = require("../models/Order");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, async (req, res) => {
  try {
    const { items, totalAmount, paymentMethod } = req.body;
    if (!items?.length) return res.status(400).json({ message: "Cart is empty" });

    const order = await Order.create({
      user: req.user.id,
      items,
      totalAmount,
      paymentMethod: paymentMethod || "Cash"
    });

    res.status(201).json({
      message: "Order placed successfully",
      order: await Order.findById(order._id).populate("items.food")
    });
  } catch {
    res.status(500).json({ message: "Failed to place order" });
  }
});

router.get("/my-orders", protect, async (req, res) => {
  try {
    res.json(await Order.find({ user: req.user.id }).populate("items.food").sort({ createdAt: -1 }));
  } catch {
    res.status(500).json({ message: "Failed to get orders" });
  }
});

router.get("/", protect, adminOnly, async (req, res) => {
  try {
    res.json(await Order.find().populate("user", "name email").populate("items.food").sort({ createdAt: -1 }));
  } catch {
    res.status(500).json({ message: "Failed to get orders" });
  }
});

router.put("/:id/status", protect, adminOnly, async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.json(order);
  } catch {
    res.status(500).json({ message: "Failed to update status" });
  }
});

module.exports = router;
