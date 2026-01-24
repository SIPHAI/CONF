import express from "express";
import Confession from "../models/confession.js";

const router = express.Router();

// Get approved confessions
router.get("/feed", async (req, res) => {
  // res.send("Hello from /api/feed");
  try {
    const confessions = await Confession.find({ name: "Anonymous" }).sort({ createdAt: -1 });
    res.status(200).json(confessions);
  } catch (err) {
    res.status(500).json({ error: "Failed to load feed" });
  }
});

// ==========================

// Submit confession
// router.post("/feed/submit", async (req, res) => {
//   const { title, body, hashtag, name, gender } = req.body;

//   const conf = new Confession({
//     title,
//     body,
//     hashtag,
//     name,
//     gender,
//   });

//   await conf.save();

//   res.json({ message: "Submitted", conf });
// });


// // Admin approve
// router.post("/admin/approve/:id", async (req, res) => {
//   await Confession.findByIdAndUpdate(req.params.id, { status: "approved" });
//   res.json({ message: "Approved" });
// });

// // Admin reject
// router.post("/admin/reject/:id", async (req, res) => {
//   await Confession.findByIdAndUpdate(req.params.id, { status: "rejected" });
//   res.json({ message: "Rejected" });
// });

export default router;
