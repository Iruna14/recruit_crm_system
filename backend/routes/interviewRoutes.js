const express = require("express");
const router = express.Router();

const interviewController = require("../controllers/interviewController");

router.get("/", interviewController.getInterviews);
router.get("/applications", interviewController.getApplicationsForSelect);
router.get("/interviewers", interviewController.getInterviewers);
router.get("/:id", interviewController.getInterviewById);
router.post("/", interviewController.createInterview);
router.put("/:id", interviewController.updateInterview);
router.delete("/:id", interviewController.deleteInterview);

module.exports = router;