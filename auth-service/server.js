import express from "express";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

const startServer = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");

    // Define user model
    const User = mongoose.model("User", {
      email: { type: String, unique: true },
      password: String
    });

    // Routes
    app.post("/auth/register", async (req, res) => {
      const hash = await bcrypt.hash(req.body.password, 10);
      await User.create({ email: req.body.email, password: hash });
      res.json({ msg: "registered" });
    });

    app.post("/auth/login", async (req, res) => {
      const u = await User.findOne({ email: req.body.email });
      if (!u) return res.status(401).json({ msg: "no user" });
      const ok = await bcrypt.compare(req.body.password, u.password);
      if (!ok) return res.status(401).json({ msg: "bad pass" });
      const token = jwt.sign({ id: u._id }, process.env.JWT_SECRET);
      res.json({ token });
    });

    // Start server
    app.listen(3000, () => console.log("auth running on 3000"));
  } catch (err) {
    console.error("Failed to start auth server:", err);
    process.exit(1);
  }
};

startServer();
