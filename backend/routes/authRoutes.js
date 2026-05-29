const express = require("express");
const router = express.Router();

const {
  login,
  register,
  me,
  getOrganizationsForRegister
} = require("../controllers/authController");

const authMiddleware = require("../middleware/authMiddleware");

// ROUTES
router.post("/login", login);
router.post("/register", register);

// ⚠️ перевір існування функції
if (getOrganizationsForRegister) {
  router.get("/organizations", getOrganizationsForRegister);
}

router.get("/me", authMiddleware, me);

module.exports = router;