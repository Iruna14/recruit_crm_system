const express = require("express");
const router = express.Router();

const screeningController = require("../controllers/screeningController");

const authMiddleware = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");

// всі маршрути нижче доступні тільки авторизованим користувачам
router.use(authMiddleware);

// перегляд результатів скринінгу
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
  screeningController.getScreeningResults
);

// запуск скринінгу для одного рекрута
router.post(
  "/run/:recruitId",
  allowRoles(
    "admin",
    "organization_manager",
    "front_office_recruiter",
    "back_office_manager"
  ),
  screeningController.runScreeningForRecruit
);

// запуск скринінгу для всіх рекрутів
router.post(
  "/run-all",
  allowRoles(
    "admin",
    "organization_manager",
    "back_office_manager"
  ),
  screeningController.runScreeningForAll
);

// видалення результату скринінгу
router.delete(
  "/:id",
  allowRoles("admin"),
  screeningController.deleteScreeningResult
);

module.exports = router;