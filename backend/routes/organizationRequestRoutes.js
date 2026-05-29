const express = require('express');
const router = express.Router();

const organizationRequestController = require('../controllers/organizationRequestController');
const { auth, checkRole } = require('../middleware/authMiddleware');

router.post(
    '/',
    auth,
    checkRole(
        'admin',
        'recruiting_center_worker',
        'tcc_worker',
        'organization_manager'
    ),
    organizationRequestController.createRequest
);

router.get(
    '/',
    auth,
    checkRole(
        'admin',
        'military_unit_worker',
        'organization_manager'
    ),
    organizationRequestController.getRequests
);

router.patch(
    '/:id/approve',
    auth,
    checkRole(
        'admin',
        'military_unit_worker',
        'organization_manager'
    ),
    organizationRequestController.approveRequest
);

router.patch(
    '/:id/reject',
    auth,
    checkRole(
        'admin',
        'military_unit_worker',
        'organization_manager'
    ),
    organizationRequestController.rejectRequest
);

module.exports = router;