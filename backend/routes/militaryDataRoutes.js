const express = require("express");
const router = express.Router();

const militaryDataController = require("../controllers/militaryDataController");

router.get("/", militaryDataController.getMilitaryData);
router.get("/recruits", militaryDataController.getRecruitsForSelect);
router.get("/:recruitId", militaryDataController.getMilitaryDataByRecruitId);
router.post("/", militaryDataController.saveMilitaryData);
router.delete("/:id", militaryDataController.deleteMilitaryData);

module.exports = router;