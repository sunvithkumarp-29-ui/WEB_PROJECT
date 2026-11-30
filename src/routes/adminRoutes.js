const express = require("express");
const Item = require("../models/Item");
const Claim = require("../models/Claim");
const User = require("../models/User");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();

router.use(protect, adminOnly);

router.get("/dashboard", async (req, res, next) => {
  try {
    const [users, items, claims, openItems, pendingClaims] = await Promise.all([
      User.countDocuments(), Item.countDocuments(), Claim.countDocuments(),
      Item.countDocuments({ status: "open" }), Claim.countDocuments({ status: "pending" })
    ]);
    res.json({ success: true, statistics: { users, items, claims, openItems, pendingClaims } });
  } catch (error) { next(error); }
});

router.get("/items", async (req, res, next) => {
  try {
    const items = await Item.find().populate("owner", "name email").sort({ createdAt: -1 });
    res.json({ success: true, items });
  } catch (error) { next(error); }
});

router.get("/claims", async (req, res, next) => {
  try {
    const claims = await Claim.find().populate("item").populate("claimant", "name email").sort({ createdAt: -1 });
    res.json({ success: true, claims });
  } catch (error) { next(error); }
});

module.exports = router;
