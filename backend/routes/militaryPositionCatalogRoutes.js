const express = require('express');
const router = express.Router();

const {
    getAllCatalogPositions,
    getCatalogPositionById,
    createCatalogPosition,
    updateCatalogPosition,
    deactivateCatalogPosition
} = require('../controllers/militaryPositionCatalogController');

router.get('/', getAllCatalogPositions);
router.get('/:id', getCatalogPositionById);
router.post('/', createCatalogPosition);
router.put('/:id', updateCatalogPosition);
router.delete('/:id', deactivateCatalogPosition);

module.exports = router;