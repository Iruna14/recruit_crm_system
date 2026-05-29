const express = require("express");
const router = express.Router();

const profileController = require("../controllers/profileController");

router.get("/recruits", profileController.getRecruitsForSelect);

router.get("/health", profileController.getHealthProfiles);
router.get("/health/:recruitId", profileController.getHealthByRecruitId);
router.post("/health", profileController.saveHealthProfile);
router.delete("/health/:id", profileController.deleteHealthProfile);

router.get("/psychological", profileController.getPsychologicalProfiles);
router.get("/psychological/:recruitId", profileController.getPsychologicalByRecruitId);
router.post("/psychological", profileController.savePsychologicalProfile);
router.delete("/psychological/:id", profileController.deletePsychologicalProfile);

module.exports = router;