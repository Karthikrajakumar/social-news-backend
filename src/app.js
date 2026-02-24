const express = require("express");
const cors = require("cors");
require("dotenv").config();

const socialRoutes = require("./routes/social.routes");

const app = express();

// ✅ CORS Configuration
app.use(
  cors({
    origin: "http://localhost:8080", // frontend URL
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

app.use(express.json());

app.use("/api", socialRoutes);

module.exports = app;