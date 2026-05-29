const db = require('../db');
const { createAuditLog } = require('../utils/auditLogger');

async function getRecruitForAccess(recruitId) {
    const [rows] = await db.query(
        'SELECT * FROM recruits WHERE id = ?',
        [recruitId]
    );

    return rows.length ? rows[0] : null;
}

function canAccessRecruit(user, recruit) {
    if (user.role === 'admin') return true;

    if (Number(user.organization_id) === Number(recruit.created_organization_id)) {
        return true;
    }

    return false;
}

exports.createOrUpdateHealth = async (req, res) => {
    try {
        const { recruit_id } = req.params;

        const recruit = await getRecruitForAccess(recruit_id);

        if (!recruit) {
            return res.status(404).json({
                message: 'Рекрута не знайдено'
            });
        }

        if (!canAccessRecruit(req.user, recruit)) {
            return res.status(403).json({
                message: 'Недостатньо прав для роботи з цією карткою'
            });
        }

        const {
            general_health_status,
            chronic_diseases,
            injuries,
            surgeries,
            physical_limitations,
            vision_status,
            hearing_status,
            psychological_notes,
            fitness_level,
            medical_notes
        } = req.body;

        const allowedFitnessLevels = ['low', 'medium', 'high'];
        const finalFitnessLevel = fitness_level || 'medium';

        if (!allowedFitnessLevels.includes(finalFitnessLevel)) {
            return res.status(400).json({
                message: 'Некоректний fitness_level'
            });
        }

        const [existingRows] = await db.query(
            'SELECT * FROM recruit_health WHERE recruit_id = ?',
            [recruit_id]
        );

        if (existingRows.length === 0) {
            const [result] = await db.query(
                `INSERT INTO recruit_health
                (
                    recruit_id,
                    general_health_status,
                    chronic_diseases,
                    injuries,
                    surgeries,
                    physical_limitations,
                    vision_status,
                    hearing_status,
                    psychological_notes,
                    fitness_level,
                    medical_notes,
                    created_by
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    recruit_id,
                    general_health_status || null,
                    chronic_diseases || null,
                    injuries || null,
                    surgeries || null,
                    physical_limitations || null,
                    vision_status || null,
                    hearing_status || null,
                    psychological_notes || null,
                    finalFitnessLevel,
                    medical_notes || null,
                    req.user.id
                ]
            );

            await createAuditLog({
                userId: req.user.id,
                organizationId: req.user.organization_id,
                action: 'CREATE',
                entityType: 'recruit_health',
                entityId: result.insertId,
                newData: {
                    recruit_id,
                    general_health_status,
                    chronic_diseases,
                    injuries,
                    surgeries,
                    physical_limitations,
                    vision_status,
                    hearing_status,
                    psychological_notes,
                    fitness_level: finalFitnessLevel,
                    medical_notes
                },
                ipAddress: req.ip,
                userAgent: req.headers['user-agent']
            });

            return res.status(201).json({
                message: 'Дані про стан здоров’я створено',
                healthId: result.insertId
            });
        }

        const oldData = existingRows[0];

        await db.query(
            `UPDATE recruit_health
             SET
                general_health_status = ?,
                chronic_diseases = ?,
                injuries = ?,
                surgeries = ?,
                physical_limitations = ?,
                vision_status = ?,
                hearing_status = ?,
                psychological_notes = ?,
                fitness_level = ?,
                medical_notes = ?,
                updated_by = ?
             WHERE recruit_id = ?`,
            [
                general_health_status || null,
                chronic_diseases || null,
                injuries || null,
                surgeries || null,
                physical_limitations || null,
                vision_status || null,
                hearing_status || null,
                psychological_notes || null,
                finalFitnessLevel,
                medical_notes || null,
                req.user.id,
                recruit_id
            ]
        );

        await createAuditLog({
            userId: req.user.id,
            organizationId: req.user.organization_id,
            action: 'UPDATE',
            entityType: 'recruit_health',
            entityId: oldData.id,
            oldData,
            newData: {
                recruit_id,
                general_health_status,
                chronic_diseases,
                injuries,
                surgeries,
                physical_limitations,
                vision_status,
                hearing_status,
                psychological_notes,
                fitness_level: finalFitnessLevel,
                medical_notes
            },
            ipAddress: req.ip,
            userAgent: req.headers['user-agent']
        });

        res.json({
            message: 'Дані про стан здоров’я оновлено'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Помилка збереження даних про стан здоров’я'
        });
    }
};

exports.getHealthByRecruit = async (req, res) => {
    try {
        const { recruit_id } = req.params;

        const recruit = await getRecruitForAccess(recruit_id);

        if (!recruit) {
            return res.status(404).json({
                message: 'Рекрута не знайдено'
            });
        }

        if (!canAccessRecruit(req.user, recruit)) {
            return res.status(403).json({
                message: 'Недостатньо прав для перегляду цих даних'
            });
        }

        const [rows] = await db.query(
            `SELECT 
                h.*,
                createdUser.full_name AS created_by_name,
                updatedUser.full_name AS updated_by_name
             FROM recruit_health h
             LEFT JOIN users createdUser ON h.created_by = createdUser.id
             LEFT JOIN users updatedUser ON h.updated_by = updatedUser.id
             WHERE h.recruit_id = ?`,
            [recruit_id]
        );

        if (rows.length === 0) {
            return res.json(null);
        }

        res.json(rows[0]);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Помилка отримання даних про стан здоров’я'
        });
    }
};