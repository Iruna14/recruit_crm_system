const express = require("express");
const router = express.Router();

const applicationController = require("../controllers/applicationController");

const authMiddleware = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");

// всі маршрути нижче тільки для авторизованих користувачів
router.use(authMiddleware);

// список заявок
router.get(
  "/",
  allowRoles(
    "admin",
    "organization_manager",
    "front_office_recruiter",
    "back_office_manager",
    "tcc_worker",
    "military_unit_worker"
  ),
  applicationController.getApplications
);

// організації для створення/передачі заявки
router.get(
  "/organizations",
  allowRoles(
    "admin",
    "organization_manager",
    "front_office_recruiter",
    "back_office_manager",
    "tcc_worker",
    "military_unit_worker"
  ),
  applicationController.getOrganizations
);

// одна заявка
router.get(
  "/:id",
  allowRoles(
    "admin",
    "organization_manager",
    "front_office_recruiter",
    "back_office_manager",
    "tcc_worker",
    "military_unit_worker"
  ),
  applicationController.getApplicationById
);

// створення заявки
router.post(
  "/",
  allowRoles(
    "admin",
    "organization_manager",
    "front_office_recruiter",
    "back_office_manager",
    "military_unit_worker"
  ),
  applicationController.createApplication
);

// оновлення заявки / статусу
router.put(
  "/:id",
  allowRoles(
    "admin",
    "organization_manager",
    "back_office_manager",
    "tcc_worker",
    "military_unit_worker"
  ),
  applicationController.updateApplication
);

// видалення заявки — тільки admin
router.delete(
  "/:id",
  allowRoles("admin"),
  applicationController.deleteApplication
);

module.exports = router;