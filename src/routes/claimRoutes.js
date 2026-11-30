const express = require("express");
const Claim = require("../models/Claim");
const Item = require("../models/Item");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();

router.post("/", protect, async (req, res, next) => {
  try {
    const { itemId, message } = req.body;
    if (!itemId || !message) return res.status(400).json({ success: false, message: "Item ID and claim message are required." });
    const item = await Item.findById(itemId);
    if (!item) return res.status(404).json({ success: false, message: "Item not found." });
    if (item.owner.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: "You cannot claim your own listing." });
    }
    if (item.status !== "open") return res.status(400).json({ success: false, message: "This item is not open for claims." });

    const existing = await Claim.findOne({ item: itemId, claimant: req.user._id, status: "pending" });
    if (existing) return res.status(409).json({ success: false, message: "You already have a pending claim for this item." });

    const claim = await Claim.create({ item: itemId, claimant: req.user._id, message });
    res.status(201).json({ success: true, message: "Claim submitted.", claim });
  } catch (error) { next(error); }
});

router.get("/mine", protect, async (req, res, next) => {
  try {
    const claims = await Claim.find({ claimant: req.user._id }).populate("item").sort({ createdAt: -1 });
    res.json({ success: true, claims });
  } catch (error) { next(error); }
});

router.get("/received", protect, async (req, res, next) => {
  try {
    const myItems = await Item.find({ owner: req.user._id }).select("_id");
    const ids = myItems.map((item) => item._id);
    const claims = await Claim.find({ item: { $in: ids } })
      .populate("item").populate("claimant", "name email").sort({ createdAt: -1 });
    res.json({ success: true, claims });
  } catch (error) { next(error); }
});

router.patch("/:id/status", protect, async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({ success: false, message: "Status must be approved or rejected." });
    }
    const claim = await Claim.findById(req.params.id).populate("item");
    if (!claim) return res.status(404).json({ success: false, message: "Claim not found." });
    const isItemOwner = claim.item.owner.toString() === req.user._id.toString();
    if (!isItemOwner && req.user.role !== "admin") return res.status(403).json({ success: false, message: "Not allowed to review this claim." });

    claim.status = status;
    await claim.save();
    if (status === "approved") {
      await Item.findByIdAndUpdate(claim.item._id, { status: "claimed" });
    }
    res.json({ success: true, message: `Claim ${status}.`, claim });
  } catch (error) { next(error); }
});

module.exports = router;
