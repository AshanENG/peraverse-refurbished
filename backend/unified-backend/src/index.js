const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

require("../../demoGuard");
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)
  throw Error("Set a fresh JWT_SECRET");
app.use(cors({ origin: ["http://localhost:5173", "http://127.0.0.1:5173"] }));
app.use(express.json({ limit: "16kb" }));
app.use((req, res, next) => {
  if (!["GET", "HEAD"].includes(req.method) && !req.is("application/json"))
    return res.status(415).json({ error: "JSON required" });
  res.set("Cache-Control", "no-store");
  next();
});
const session = require("./routes/session");
const buildings = require("./controllers/buildingController");
app.get("/api/buildings", buildings.getBuildings);
app.get("/api/buildings/:id", buildings.getBuildingById);
app.use("/api/analytics", require("./routes/analyticsRoutes"));
app.use("/api", require("./routes/demoCrowd"));
app.post("/api/auth/login", require("./controllers/authController").login);
app.get("/api/auth/session", session(), (req, res) => res.json(req.account));
app.use("/api/export", session(), require("./routes/attendance"));
app.use("/api", require("./routes/management"));
app.get("/", (req, res) => res.json({ service: "Organizer", demo: true }));
// Error handling middleware
app.use((err, req, res, next) => {
  const bad = ["22007", "22008", "22P02", "23514", "23503", "22001"].includes(
    err.code,
  );
  const code = err.code === "23505" ? 409 : bad ? 400 : err.status || 500;
  res
    .status(code)
    .json({
      error:
        code === 409
          ? "Already exists."
          : code === 400
            ? "Invalid input."
            : "Request failed.",
    });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Start server
app.listen(PORT, "127.0.0.1", () => {
  console.log(`🚀 Unified Backend Server running on port ${PORT}`);
  console.log(`📊 API Documentation available at http://localhost:${PORT}`);
});

module.exports = app;
