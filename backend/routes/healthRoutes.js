const express = require('express');
const router = express.Router();

const healthController = require('../controllers/healthController');
const { auth, checkRole } = require('../middleware/authMiddleware');

router.get(
    '/:recruit_id',
    auth,
    checkRole(
        'admin',
        'recruiting_center_worker',
        'tcc_worker',
        'military_unit_worker',
        'organization_manager'
    ),
    healthController.getHealthByRecruit
);

router.post(
    '/:recruit_id',
    auth,
    checkRole(
        'admin',
        'recruiting_center_worker',
        'tcc_worker',
        'military_unit_worker',
        'organization_manager'
    ),
    healthController.createOrUpdateHealth
);

router.put(
    '/:recruit_id',
    auth,
    checkRole(
        'admin',
        'recruiting_center_worker',
        'tcc_worker',
        'military_unit_worker',
        'organization_manager'
    ),
    healthController.createOrUpdateHealth
);

module.exports = router;