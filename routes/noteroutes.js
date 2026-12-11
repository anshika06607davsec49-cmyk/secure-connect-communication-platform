const express = require("express");
const Note = require("../models/Note");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const appEvents = require("../events/appEvents");

const router = express.Router();

router.use(protect);

// Create a note
router.post("/", async (req, res) => {
  try {
    const { title, content } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: "title and content are required" });
    }

    const note = await Note.create({
      title,
      content,
      owner: req.user._id
    });

    appEvents.emit("note:created", note);
    return res.status(201).json(note);
  } catch (err) {
    return res.status(500).json({ message: "Server error", error: err.message });
  }
});

// Get current user's notes
router.get("/", async (req, res) => {
  try {
    const notes = await Note.find({ owner: req.user._id }).sort({ createdAt: 1 });
    return res.status(200).json(notes);
  } catch (err) {
    return res.status(500).json({ message: "Server error", error: err.message });
  }
});

// RBAC example: Admin can view all notes across users
router.get("/admin/all", authorizeRoles("admin"), async (req, res) => {
  try {
    const notes = await Note.find().populate("owner", "username email role");
    return res.status(200).json(notes);
  } catch (err) {
    return res.status(500).json({ message: "Server error", error: err.message });
  }
});

// Get single note (owner or admin)
router.get("/:id", async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: "Note not found" });
    if (note.owner.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }
    return res.status(200).json(note);
  } catch (err) {
    return res.status(400).json({ message: "Invalid note ID" });
  }
});

// Update note
router.put("/:id", async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: "Note not found" });
    if (note.owner.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }

    if (req.body.title !== undefined) note.title = req.body.title;
    if (req.body.content !== undefined) note.content = req.body.content;
    await note.save();

    return res.status(200).json(note);
  } catch (err) {
    return res.status(400).json({ message: "Invalid note ID" });
  }
});

// Delete note
router.delete("/:id", async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: "Note not found" });
    if (note.owner.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }

    await note.deleteOne();
    return res.status(200).json({ message: "Note deleted" });
  } catch (err) {
    return res.status(400).json({ message: "Invalid note ID" });
  }
});

module.exports = router;