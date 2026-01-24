

import mongoose from "mongoose";

const ConfessionSchema = new mongoose.Schema({
  title: {
    type: String,
    default: "Untitled confession",
  },
  body: {
    type: String,
    required: true,
  },
  hashtag: {
    type: String,
    default: "",
  },
  name: {
    type: String,
    default: "Anonymous",
  },
  gender: {
    type: String,
    default: "",
  },

  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending",
  },

  reactions: {
    type: Map,
    of: Number,
    default: {
      "🔥": 0,
      "😂": 0,
      "🤯": 0,
      "💖": 0,
      "👍": 0,
    },
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Confession = mongoose.model("Confession", ConfessionSchema);
export default Confession;
