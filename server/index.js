import express from "express";
import multer from "multer";
import { v4 as uuidv4 } from "uuid";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import JsonData from "./models/JsonData.js";

dotenv.config();
const app = express();
const upload = multer({ storage: multer.memoryStorage() });

app.use(cors());
app.use(express.json({ limit: "2mb" })); // parse JSON

const PORT = process.env.PORT || 8080;

// Connect to MongoDB
mongoose
  .connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

// Helper to build public URL
function buildPublicUrl(req, id) {
  if (process.env.BASE_URL) return `${process.env.BASE_URL.replace(/\/+$/, "")}/api/${id}`;
  const proto = req.headers["x-forwarded-proto"] || req.protocol;
  const host = req.headers["x-forwarded-host"] || req.get("host");
  return `${proto}://${host}/api/${id}`;
}

// Upload JSON (raw body OR file)
app.post("/upload", upload.single("file"), async (req, res) => {
  try {
    let jsonData;

    if (req.file) {
      jsonData = JSON.parse(req.file.buffer.toString());
    } else if (req.body && Object.keys(req.body).length > 0) {
      jsonData = req.body;
    } else {
      return res.status(400).json({ error: "No JSON provided" });
    }

    const id = uuidv4();
    await JsonData.create({ _id: id, data: jsonData });

    res.json({
      id,
      url: buildPublicUrl(req, id),
    });
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Invalid JSON" });
  }
});

// GET JSON by ID
app.get("/api/:id", async (req, res) => {
  try {
    const record = await JsonData.findById(req.params.id).lean();
    if (!record) return res.status(404).json({ error: "Not found" });
    res.json(record.data);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// PUT JSON by ID (update)
app.put("/api/:id", async (req, res) => {
  try {
    const record = await JsonData.findById(req.params.id);
    if (!record) return res.status(404).json({ error: "Not found" });

    record.data = req.body;
    await record.save();
    res.json({ success: true, data: record.data });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// DELETE JSON by ID
app.delete("/api/:id", async (req, res) => {
  try {
    const deleted = await JsonData.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Not found" });
    res.json({ success: true, message: "Deleted" });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
