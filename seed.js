require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./src/models/User");
const Item = require("./src/models/Item");

const sampleItems = [
  ["Black Water Bottle", "Bottle", "Black steel bottle found near the library entrance.", "Central Library", "found"],
  ["Blue Notebook", "Books", "A blue notebook with lecture notes.", "Block A - Room 203", "found"],
  ["Wireless Earbuds", "Electronics", "Small white earbuds in a charging case.", "Cafeteria", "lost"],
  ["Student ID Card", "ID Card", "Student identity card reported missing.", "Main Auditorium", "lost"],
  ["Grey Backpack", "Bag", "Grey backpack found beside the basketball court.", "Sports Ground", "found"],
  ["Calculator", "Electronics", "Scientific calculator with a black cover.", "Computer Science Block", "lost"],
  ["Keys with Blue Keychain", "Keys", "A set of keys attached to a blue keychain.", "Parking Area", "found"],
  ["Green Umbrella", "Accessories", "Foldable green umbrella, possibly left after class.", "Block B", "lost"],
  ["Silver Watch", "Accessories", "Silver wrist watch found near the seminar hall.", "Seminar Hall", "found"],
  ["USB Drive", "Electronics", "Black 32 GB USB drive.", "Computer Lab 2", "lost"]
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const adminEmail = (process.env.ADMIN_EMAIL || "admin@campus.edu").toLowerCase();
    let admin = await User.findOne({ email: adminEmail });
    if (!admin) {
      const password = await bcrypt.hash(process.env.ADMIN_PASSWORD || "ChangeThisAdminPassword123", 10);
      admin = await User.create({
        name: process.env.ADMIN_NAME || "Portal Administrator",
        email: adminEmail,
        password,
        role: "admin"
      });
    }

    const sampleUserEmail = "sample.student@campus.edu";
    let sampleUser = await User.findOne({ email: sampleUserEmail });
    if (!sampleUser) {
      sampleUser = await User.create({
        name: "Sample Student",
        email: sampleUserEmail,
        password: await bcrypt.hash("Student123", 10),
        role: "user"
      });
    }

    if (await Item.countDocuments() === 0) {
      const today = new Date();
      const docs = sampleItems.map((item, index) => ({
        title: item[0], category: item[1], description: item[2], location: item[3],
        listingType: item[4],
        itemDate: new Date(today.getTime() - index * 86400000),
        owner: sampleUser._id
      }));
      await Item.insertMany(docs);
    }

    console.log("Seed completed.");
    console.log("Admin email:", adminEmail);
    console.log("Admin password: the value set in ADMIN_PASSWORD in your .env file");
    console.log("Sample student: sample.student@campus.edu / Student123");
  } catch (error) {
    console.error(error);
  } finally {
    await mongoose.disconnect();
  }
}
seed();
