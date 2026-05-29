const express = require("express");
const router = express.Router();

const recruitController = require("../controllers/recruitController");

const authMiddleware = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");

// всі маршрути нижче доступні тільки авторизованим користувачам
router.use(authMiddleware);

// перегляд списку рекрутів
router.get(
  "/",
  allowRoles(
    "admin",
    "organization_manager",
    "front_office_recruiter",
    "back_office_manager",
    "psychologist",
    "tcc_worker",
    "military_unit_worker"
  ),
  recruitController.getRecruits
);

// перегляд одного рекрута
router.get(
  "/:id",
  allowRoles(
    "admin",
    "organization_manager",
    "front_office_recruiter",
    "back_office_manager",
    "psychologist",
    "tcc_worker",
    "military_unit_worker"
  ),
  recruitController.getRecruitById
);

// створення рекрута
router.post(
  "/",
  allowRoles(
    "admin",
    "organization_manager",
    "front_office_recruiter",
    "back_office_manager"
  ),
  recruitController.createRecruit
);

// редагування рекрута
router.put(
  "/:id",
  allowRoles(
    "admin",
    "organization_manager",
    "front_office_recruiter",
    "back_office_manager",
    "psychologist"
  ),
  recruitController.updateRecruit
);

// видалення рекрута — тільки admin
router.delete(
  "/:id",
  allowRoles("admin"),
  recruitController.deleteRecruit
);

module.exports = router;