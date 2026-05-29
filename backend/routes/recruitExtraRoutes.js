const express = require("express");
const router = express.Router();

const recruitExtraController = require("../controllers/recruitExtraController");

router.get("/recruits", recruitExtraController.getRecruitsForSelect);

router.get("/documents", recruitExtraController.getDocuments);
router.get("/documents/:recruitId", recruitExtraController.getDocumentsByRecruitId);
router.post("/documents", recruitExtraController.createDocument);
router.put("/documents/:id", recruitExtraController.updateDocument);
router.delete("/documents/:id", recruitExtraController.deleteDocument);

router.get("/notes", recruitExtraController.getNotes);
router.get("/notes/:recruitId", recruitExtraController.getNotesByRecruitId);
router.post("/notes", recruitExtraController.createNote);
router.put("/notes/:id", recruitExtraController.updateNote);
router.delete("/notes/:id", recruitExtraController.deleteNote);

module.exports = router;