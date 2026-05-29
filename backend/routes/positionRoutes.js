const express = require("express");
const router = express.Router();

const positionController = require("../controllers/positionController");

const authMiddleware = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");

router.use(authMiddleware);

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
  positionController.getPositions
);

router.get(
  "/catalog",
  allowRoles(
    "admin",
    "organization_manager",
    "front_office_recruiter",
    "back_office_manager",
    "tcc_worker",
    "military_unit_worker"
  ),
  positionController.getPositionCatalog
);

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
  positionController.getMilitaryUnits
);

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
  positionController.getPositionById
);

router.post(
  "/",
  allowRoles(
    "admin",
    "organization_manager",
    "military_unit_worker"
  ),
  positionController.createPosition
);

router.put(
  "/:id",
  allowRoles(
    "admin",
    "organization_manager",
    "military_unit_worker"
  ),
  positionController.updatePosition
);

router.delete(
  "/:id",
  allowRoles("admin"),
  positionController.deletePosition
);

module.exports = router;