const express = require("express");
const router = express.Router();

const userController = require("../controllers/userController");

const authMiddleware = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");

// всі маршрути нижче потребують авторизації
router.use(authMiddleware);

// організації для форми створення/редагування користувача
router.get(
  "/organizations",
  allowRoles("admin", "organization_manager"),
  userController.getOrganizations
);

// список користувачів
router.get(
  "/",
  allowRoles("admin", "organization_manager"),
  userController.getUsers
);

// один користувач
router.get(
  "/:id",
  allowRoles("admin", "organization_manager"),
  userController.getUserById
);

// створення користувача
router.post(
  "/",
  allowRoles("admin", "organization_manager"),
  userController.createUser
);

// редагування користувача
router.put(
  "/:id",
  allowRoles("admin", "organization_manager"),
  userController.updateUser
);

// видалення користувача — тільки admin
router.delete(
  "/:id",
  allowRoles("admin"),
  userController.deleteUser
);

module.exports = router;