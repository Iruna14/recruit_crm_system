require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();

/* =========================
   SAFE IMPORTS CHECK
========================= */

function loadRoute(path, name) {
  const route = require(path);

  if (typeof route !== "function") {
    console.error(`❌ ПОМИЛКА: ${name} не експортує router`);
    console.error(`Файл: ${path}`);
    console.error("Перевір, щоб у кінці файлу було: module.exports = router;");
    process.exit(1);
  }

  console.log(`✅ ${name} підключено`);
  return route;
}

const authMiddlewareFile = require("./middleware/authMiddleware");

const authMiddleware =
  authMiddlewareFile.authMiddleware || authMiddlewareFile;

if (typeof authMiddleware !== "function") {
  console.error("❌ ПОМИЛКА: authMiddleware не є функцією");
  console.error("Перевір файл: backend/middleware/authMiddleware.js");
  console.error("Має бути: module.exports = authMiddleware; або module.exports = { authMiddleware };");
  process.exit(1);
}

const authRoutes = loadRoute("./routes/authRoutes", "authRoutes");
const dashboardRoutes = loadRoute("./routes/dashboardRoutes", "dashboardRoutes");
const recruitRoutes = loadRoute("./routes/recruitRoutes", "recruitRoutes");
const positionRoutes = loadRoute("./routes/positionRoutes", "positionRoutes");
const skillRoutes = loadRoute("./routes/skillRoutes", "skillRoutes");
const applicationRoutes = loadRoute("./routes/applicationRoutes", "applicationRoutes");
const screeningRoutes = loadRoute("./routes/screeningRoutes", "screeningRoutes");
const organizationRoutes = loadRoute("./routes/organizationRoutes", "organizationRoutes");
const userRoutes = loadRoute("./routes/userRoutes", "userRoutes");
const interviewRoutes = loadRoute("./routes/interviewRoutes", "interviewRoutes");
const profileRoutes = loadRoute("./routes/profileRoutes", "profileRoutes");
const militaryDataRoutes = loadRoute("./routes/militaryDataRoutes", "militaryDataRoutes");
const recruitExtraRoutes = loadRoute("./routes/recruitExtraRoutes", "recruitExtraRoutes");
const auditRoutes = loadRoute("./routes/auditRoutes", "auditRoutes");

/* =========================
   MIDDLEWARE
========================= */

app.use(cors());
app.use(express.json());

/* =========================
   TEST ROUTE
========================= */

app.get("/", (req, res) => {
  res.json({
    message: "Recruit CRM backend працює"
  });
});

/* =========================
   ROUTES
========================= */

app.use("/api/auth", authRoutes);

app.use("/api/dashboard", authMiddleware, dashboardRoutes);
app.use("/api/recruits", authMiddleware, recruitRoutes);
app.use("/api/positions", authMiddleware, positionRoutes);
app.use("/api/skills", authMiddleware, skillRoutes);
app.use("/api/applications", authMiddleware, applicationRoutes);
app.use("/api/screening", authMiddleware, screeningRoutes);
app.use("/api/organizations", authMiddleware, organizationRoutes);
app.use("/api/users", authMiddleware, userRoutes);
app.use("/api/interviews", authMiddleware, interviewRoutes);
app.use("/api/profiles", authMiddleware, profileRoutes);
app.use("/api/military-data", authMiddleware, militaryDataRoutes);
app.use("/api/recruit-extra", authMiddleware, recruitExtraRoutes);
app.use("/api/audit", authMiddleware, auditRoutes);

/* =========================
   404
========================= */

app.use((req, res) => {
  res.status(404).json({
    message: "Маршрут не знайдено"
  });
});

/* =========================
   ERROR HANDLER
========================= */

app.use((err, req, res, next) => {
  console.error("SERVER ERROR:", err);

  res.status(500).json({
    message: "Внутрішня помилка сервера"
  });
});

/* =========================
   START SERVER
========================= */

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`✅ Сервер запущено на http://localhost:${PORT}`);
});