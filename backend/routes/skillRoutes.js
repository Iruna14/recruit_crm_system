const express = require("express");
const router = express.Router();

const skillController = require("../controllers/skillController");

router.get("/", skillController.getSkills);
router.get("/grouped", skillController.getGroupedSkills);
router.get("/driver-categories", skillController.getDriverCategories);

module.exports = router;