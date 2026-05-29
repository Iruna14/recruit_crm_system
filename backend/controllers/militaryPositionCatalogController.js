const db = require('../db');

const getAllCatalogPositions = async (req, res) => {
    try {
        const { search, position_type, category } = req.query;

        let sql = `
            SELECT 
                id,
                position_name,
                rank_name,
                category,
                vos_code,
                military_specialty,
                tariff_grade,
                position_group,
                position_type,
                source_document,
                is_active,
                created_at,
                updated_at
            FROM military_position_catalog
            WHERE is_active = 1
        `;

        const params = [];

        if (search) {
            sql += `
                AND (
                    position_name LIKE ?
                    OR rank_name LIKE ?
                    OR vos_code LIKE ?
                    OR military_specialty LIKE ?
                    OR position_group LIKE ?
                )
            `;
            params.push(
                `%${search}%`,
                `%${search}%`,
                `%${search}%`,
                `%${search}%`,
                `%${search}%`
            );
        }

        if (position_type) {
            sql += ` AND position_type = ?`;
            params.push(position_type);
        }

        if (category) {
            sql += ` AND category = ?`;
            params.push(category);
        }

        sql += ` ORDER BY position_group ASC, position_name ASC`;

        const [rows] = await db.query(sql, params);
        res.json(rows);
    } catch (error) {
        console.error('Помилка отримання довідника посад:', error);
        res.status(500).json({ message: 'Помилка отримання довідника посад' });
    }
};

const getCatalogPositionById = async (req, res) => {
    try {
        const { id } = req.params;

        const [rows] = await db.query(
            `
            SELECT *
            FROM military_position_catalog
            WHERE id = ?
            `,
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Посаду в довіднику не знайдено' });
        }

        res.json(rows[0]);
    } catch (error) {
        console.error('Помилка отримання посади:', error);
        res.status(500).json({ message: 'Помилка отримання посади' });
    }
};

const createCatalogPosition = async (req, res) => {
    try {
        const {
            position_name,
            rank_name,
            category,
            vos_code,
            military_specialty,
            tariff_grade,
            position_group,
            position_type,
            source_document
        } = req.body;

        if (!position_name) {
            return res.status(400).json({ message: 'Назва посади є обов’язковою' });
        }

        const [result] = await db.query(
            `
            INSERT INTO military_position_catalog
            (
                position_name,
                rank_name,
                category,
                vos_code,
                military_specialty,
                tariff_grade,
                position_group,
                position_type,
                source_document,
                is_active
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
            `,
            [
                position_name,
                rank_name || null,
                category || 'інше',
                vos_code || null,
                military_specialty || null,
                tariff_grade || null,
                position_group || null,
                position_type || 'інше',
                source_document || 'Наказ МОУ №317 від 07.09.2020'
            ]
        );

        res.status(201).json({
            message: 'Посаду додано до довідника',
            id: result.insertId
        });
    } catch (error) {
        console.error('Помилка додавання посади:', error);
        res.status(500).json({ message: 'Помилка додавання посади' });
    }
};

const updateCatalogPosition = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            position_name,
            rank_name,
            category,
            vos_code,
            military_specialty,
            tariff_grade,
            position_group,
            position_type,
            source_document,
            is_active
        } = req.body;

        if (!position_name) {
            return res.status(400).json({ message: 'Назва посади є обов’язковою' });
        }

        const [result] = await db.query(
            `
            UPDATE military_position_catalog
            SET 
                position_name = ?,
                rank_name = ?,
                category = ?,
                vos_code = ?,
                military_specialty = ?,
                tariff_grade = ?,
                position_group = ?,
                position_type = ?,
                source_document = ?,
                is_active = ?
            WHERE id = ?
            `,
            [
                position_name,
                rank_name || null,
                category || 'інше',
                vos_code || null,
                military_specialty || null,
                tariff_grade || null,
                position_group || null,
                position_type || 'інше',
                source_document || 'Наказ МОУ №317 від 07.09.2020',
                is_active === undefined ? 1 : is_active,
                id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Посаду в довіднику не знайдено' });
        }

        res.json({ message: 'Посаду оновлено' });
    } catch (error) {
        console.error('Помилка оновлення посади:', error);
        res.status(500).json({ message: 'Помилка оновлення посади' });
    }
};

const deactivateCatalogPosition = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            `
            UPDATE military_position_catalog
            SET is_active = 0
            WHERE id = ?
            `,
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Посаду в довіднику не знайдено' });
        }

        res.json({ message: 'Посаду деактивовано' });
    } catch (error) {
        console.error('Помилка деактивації посади:', error);
        res.status(500).json({ message: 'Помилка деактивації посади' });
    }
};

module.exports = {
    getAllCatalogPositions,
    getCatalogPositionById,
    createCatalogPosition,
    updateCatalogPosition,
    deactivateCatalogPosition
};