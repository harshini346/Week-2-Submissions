
const express = require("express");
const Note = require("../models/Note");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// All routes require JWT authentication
router.use(authMiddleware);

// CREATE NOTE
router.post("/", async (req, res) => {
    try {
        const { title, content } = req.body;

        if (!title || !content) {
            return res.status(400).json({
                message: "Title and content are required"
            });
        }

        const note = new Note({
            title,
            content,
            user: req.user
        });

        await note.save();

        res.status(201).json({
            message: "Note created successfully",
            note
        });

    } catch (error) {
        res.status(500).json({
            message: "Error creating note",
            error: error.message
        });
    }
});

// READ ALL NOTES
router.get("/", async (req, res) => {
    try {
        const notes = await Note.find({ user: req.user });

        res.status(200).json(notes);

    } catch (error) {
        res.status(500).json({
            message: "Error fetching notes",
            error: error.message
        });
    }
});

// READ SINGLE NOTE
router.get("/:id", async (req, res) => {
    try {
        const note = await Note.findOne({
            _id: req.params.id,
            user: req.user
        });

        if (!note) {
            return res.status(404).json({
                message: "Note not found"
            });
        }

        res.status(200).json(note);

    } catch (error) {
        res.status(400).json({
            message: "Invalid note ID"
        });
    }
});

// UPDATE NOTE
router.put("/:id", async (req, res) => {
    try {
        const { title, content } = req.body;

        const note = await Note.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user
            },
            { title, content },
            { new: true, runValidators: true }
        );

        if (!note) {
            return res.status(404).json({
                message: "Note not found"
            });
        }

        res.status(200).json({
            message: "Note updated successfully",
            note
        });

    } catch (error) {
        res.status(400).json({
            message: "Error updating note",
            error: error.message
        });
    }
});

// DELETE NOTE
router.delete("/:id", async (req, res) => {
    try {
        const note = await Note.findOneAndDelete({
            _id: req.params.id,
            user: req.user
        });

        if (!note) {
            return res.status(404).json({
                message: "Note not found"
            });
        }

        res.status(200).json({
            message: "Note deleted successfully"
        });

    } catch (error) {
        res.status(400).json({
            message: "Invalid note ID"
        });
    }
});

module.exports = router;
