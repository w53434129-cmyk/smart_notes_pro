import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected (Reminder Service)"))
  .catch((err) => {
    console.error("Failed to connect Reminder DB:", err);
    process.exit(1);
  });

// Reminder schema
const reminderSchema = new mongoose.Schema({
  message: { type: String, required: true },
  remindAt: { type: Date, required: true },
  noteId: { type: mongoose.Schema.Types.ObjectId, ref: "Note" },
  createdAt: { type: Date, default: Date.now },
  sent: { type: Boolean, default: false },
});

const Reminder = mongoose.model("Reminder", reminderSchema);

// GET all reminders
app.get("/reminder", async (req, res) => {
  try {
    const reminders = await Reminder.find().sort({ remindAt: 1 });
    res.json(reminders);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch reminders" });
  }
});

// POST new reminder
app.post("/reminder", async (req, res) => {
  const { message, remindAt, noteId } = req.body;
  if (!message || !remindAt) return res.status(400).json({ error: "Message & remindAt required" });

  try {
    const reminder = await Reminder.create({ message, remindAt, noteId });
    res.json(reminder);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create reminder" });
  }
});

// Scheduler: check every minute for due reminders
setInterval(async () => {
  const now = new Date();
  try {
    const dueReminders = await Reminder.find({ remindAt: { $lte: now }, sent: false });
    for (let r of dueReminders) {
      io.emit("reminderDue", {
        message: r.message,
        noteId: r.noteId,
        remindAt: r.remindAt,
      });
      r.sent = true;
      await r.save();
    }
  } catch (err) {
    console.error("Error checking reminders:", err);
  }
}, 60000);

// WebSocket connection
io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);
  socket.on("disconnect", () => console.log("Client disconnected:", socket.id));
});

// Start server
const PORT = 3000;
server.listen(PORT, () => console.log(`Reminder Service running with WebSocket on ${PORT}`));
