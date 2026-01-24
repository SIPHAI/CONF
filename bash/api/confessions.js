import { MongoClient, ObjectId } from "mongodb";

const uri = process.env.MONGODB_URI;
const adminPass = process.env.ADMIN_PASS;

let cachedClient = null;

async function connectDB() {
  if (cachedClient && cachedClient.isConnected()) {
    return cachedClient;
  }
  const client = new MongoClient(uri);
  await client.connect();
  cachedClient = client;
  return client;
}

export default async function handler(req, res) {
  const client = await connectDB();
  const collection = client.db("wtf_confessions").collection("confessions");

  if (req.method === "GET") {
    const approved = await collection
      .find({ status: "approved" })
      .sort({ createdAt: -1 })
      .toArray();
    return res.status(200).json(approved);
  }

  if (req.method === "POST") {
    const data = req.body;
    const confession = {
      ...data,
      status: "pending",
      createdAt: new Date().toISOString(),
      reactions: { "🔥": 0, "😂": 0, "🤯": 0, "💖": 0, "👍": 0 },
    };
    const result = await collection.insertOne(confession);
    return res.status(201).json({ id: result.insertedId });
  }

  if (req.method === "PATCH") {
    const { action, id, status, emoji } = req.body;

    // Admin approval/reject
    if (action === "admin" && status) {
      const pass = req.headers["x-admin-pass"];
      if (pass !== adminPass) return res.status(401).json({ error: "Unauthorized" });

      await collection.updateOne(
        { _id: new ObjectId(id) },
        { $set: { status } }
      );
      return res.status(200).json({ ok: true });
    }

    // Reactions update
    if (action === "react" && emoji) {
      const confession = await collection.findOne({ _id: new ObjectId(id) });
      if (!confession) return res.status(404).json({ error: "Not found" });

      const reactions = confession.reactions || {};
      reactions[emoji] = (reactions[emoji] || 0) + 1;

      await collection.updateOne(
        { _id: new ObjectId(id) },
        { $set: { reactions } }
      );
      return res.status(200).json({ ok: true });
    }
  }

  return res.status(405).end();
}
