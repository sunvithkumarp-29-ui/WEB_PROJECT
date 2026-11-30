const express = require("express");
const Item = require("../models/Item");
const Claim = require("../models/Claim");
const { protect } = require("../middleware/auth");

const router = express.Router();

// Public listing with keyword/category/location/type filters and date sorting.
router.get("/", async (req, res, next) => {
  try {
    const { search, category, location, type, sort = "newest" } = req.query;
    const filter = {};
    if (search) filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } }
    ];
    if (category) filter.category = category;
    if (location) filter.location = { $regex: location, $options: "i" };
    if (type) filter.listingType = type;

    // Custom feature: users can sort reports by date, newest or oldest first.
    const sortOrder = sort === "oldest" ? 1 : -1;
    const items = await Item.find(filter).populate("owner", "name").sort({ itemDate: sortOrder });
    res.json({ success: true, count: items.length, items });
  } catch (error) { next(error); }
});

router.get("/:id", async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id).populate("owner", "name email");
    if (!item) return res.status(404).json({ success: false, message: "Item not found." });
    res.json({ success: true, item });
  } catch (error) { next(error); }
});

router.post("/", protect, async (req, res, next) => {
  try {
    const { title, category, description, location, itemDate, listingType, imageUrl } = req.body;
    if (!title || !category || !description || !location || !itemDate || !listingType) {
      return res.status(400).json({ success: false, message: "Please fill all required item fields." });
    }
    if (!["lost", "found"].includes(listingType)) {
      return res.status(400).json({ success: false, message: "Listing type must be lost or found." });
    }
    const item = await Item.create({
      title, category, description, location, itemDate, listingType,
      imageUrl: imageUrl || "", owner: req.user._id
    });
    res.status(201).json({ success: true, message: "Item report created.", item });
  } catch (error) { next(error); }
});

router.put("/:id", protect, async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: "Item not found." });
    if (item.owner.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "You cannot edit this item." });
    }

    const allowed = ["title", "category", "description", "location", "itemDate", "listingType", "imageUrl", "status"];
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) item[field] = req.body[field];
    });
    await item.save();
    res.json({ success: true, message: "Item updated.", item });
  } catch (error) { next(error); }
});

router.delete("/:id", protect, async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: "Item not found." });
    if (item.owner.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "You cannot delete this item." });
    }
    await Claim.deleteMany({ item: item._id });
    await item.deleteOne();
    res.json({ success: true, message: "Item and related claims deleted." });
  } catch (error) { next(error); }
});

router.get("/user/mine", protect, async (req, res, next) => {
  try {
    const items = await Item.find({ owner: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, count: items.length, items });
  } catch (error) { next(error); }
});

module.exports = router;
