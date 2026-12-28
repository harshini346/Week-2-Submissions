const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use("/api/tasks", require("./routes/taskRoutes"));
app.use("/api/auth", require("./Assigment-2/routes/authRoutes"));
app.use("/api/upload", require("./routes/uploadRoutes"));

// Serve uploaded images
app.use("/uploads", express.static("uploads"));

// Home route
app.get("/", (req, res) => {
    res.send("To-Do List API is running!");
});

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully");

        app.listen(5000, () => {
            console.log("Server running on port 5000");
        });
    })
    .catch((error) => {
        console.log("MongoDB Connection Error:", error.message);
    });