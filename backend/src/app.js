const express = require("express");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const serviceRoutes = require("./routes/serviceRoutes");
const hairdresserRoutes = require("./routes/hairdresserRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const userRoutes = require("./routes/userRoutes");

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || "*" }));
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/hairdressers", hairdresserRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/users", userRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Route introuvable." });
});

// Gestionnaire d'erreurs global (filet de sécurité)
app.use((err, req, res, next) => {
  console.error("Erreur non gérée:", err);
  res.status(500).json({ message: "Erreur serveur inattendue." });
});

module.exports = app;
