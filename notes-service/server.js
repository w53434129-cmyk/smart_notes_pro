import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import { publishNotification } from "./sns.js"; // ✅ import SNS helper

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected (Notes Service)"))
  .catch((err) => {
    console.error("Failed to connect Notes DB:", err);
    process.exit(1);
  });

const Note = mongoose.model("Note", {
  title: String,
  createdAt: { type: Date, default: Date.now },
});

app.get("/notes", async (req, res) => {
  const notes = await Note.find();
  res.json(notes);
});

app.post("/notes", async (req, res) => {
  const { title } = req.body;
  if (!title) return res.status(400).json({ error: "Title required" });

  const note = await Note.create({ title });

  // ✅ Publish SNS notification
  publishNotification(`New note added: ${title}`);

  res.json(note);
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Notes Service running on ${PORT}`));
