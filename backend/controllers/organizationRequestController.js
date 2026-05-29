const db = require('../db');

function normalizeJson(value) {
    if (!value) return JSON.stringify([]);

    if (Array.isArray(value)) {
        return JSON.stringify(value);
    }

    if (typeof value === 'string') {
        try {
            const parsed = JSON.parse(value);
            return JSON.stringify(Array.isArray(parsed) ? parsed : []);
        } catch {
            return JSON.stringify([]);
        }
    }

    return JSON.stringify([]);
}

exports.createRequest = async (req, res) => {
    try {
        const {
            recruit_id,
            position_id,
            organization_id,
            match_percent,
            matched_keywords,
            missing_keywords
        } = req.body;

        if (!recruit_id || !position_id || !organization_id) {
            return res.status(400).json({
                message: 'Не передано recruit_id, position_id або organization_id'
            });
        }

        const [recruitRows] = await db.query(
            'SELECT id FROM recruits WHERE id = ?',
            [recruit_id]
        );

        if (recruitRows.length === 0) {
            return res.status(404).json({
                message: 'Рекрута не знайдено'
            });
        }

        const [positionRows] = await db.query(
            'SELECT id, organization_id FROM positions WHERE id = ?',
            [position_id]
        );

        if (positionRows.length === 0) {
            return res.status(404).json({
                message: 'Посаду не знайдено'
            });
        }

        const [organizationRows] = await db.query(
            'SELECT id FROM organizations WHERE id = ?',
            [organization_id]
        );

        if (organizationRows.length === 0) {
            return res.status(404).json({
                message: 'Військову частину не знайдено'
            });
        }

        const [existing] = await db.query(
            `SELECT id 
             FROM organization_requests
             WHERE recruit_id = ? 
               AND position_id = ? 
               AND organization_id = ?
               AND status = 'pending'`,
            [recruit_id, position_id, organization_id]
        );

        if (existing.length > 0) {
            return res.status(400).json({
                message: 'Запит до цієї військової частини вже відправлено'
            });
        }

        const [result] = await db.query(
            `INSERT INTO organization_requests
            (
                recruit_id,
                position_id,
                organization_id,
                match_percent,
                matched_keywords,
                missing_keywords,
                status,
                created_by
            )
            VALUES (?, ?, ?, ?, CAST(? AS JSON), CAST(? AS JSON), 'pending', ?)`,
            [
                Number(recruit_id),
                Number(position_id),
                Number(organization_id),
                Number(match_percent) || 0,
                normalizeJson(matched_keywords),
                normalizeJson(missing_keywords),
                req.user?.id || null
            ]
        );

        res.status(201).json({
            message: 'Запит успішно відправлено до військової частини',
            request_id: result.insertId
        });

    } catch (error) {
        console.error('CREATE ORGANIZATION REQUEST ERROR:', error);

        res.status(500).json({
            message: error.sqlMessage || 'Помилка відправлення запиту до військової частини'
        });
    }
};

exports.getRequests = async (req, res) => {
    try {
        let sql = `
            SELECT 
                r.id,
                r.recruit_id,
                r.position_id,
                r.organization_id,
                r.match_percent,
                r.matched_keywords,
                r.missing_keywords,
                r.status,
                r.response_comment,
                r.created_at,
                r.responded_at,
                rec.full_name AS recruit_name,
                p.title AS position_title,
                o.name AS organization_name,
                o.city AS organization_city
            FROM organization_requests r
            LEFT JOIN recruits rec ON rec.id = r.recruit_id
            LEFT JOIN positions p ON p.id = r.position_id
            LEFT JOIN organizations o ON o.id = r.organization_id
        `;

        const params = [];

        if (req.user.role !== 'admin') {
            sql += ' WHERE r.organization_id = ?';
            params.push(req.user.organization_id);
        }

        sql += ' ORDER BY r.created_at DESC';

        const [rows] = await db.query(sql, params);

        res.json(rows);

    } catch (error) {
        console.error('GET ORGANIZATION REQUESTS ERROR:', error);
        res.status(500).json({
            message: error.sqlMessage || 'Помилка отримання запитів'
        });
    }
};

exports.approveRequest = async (req, res) => {
    try {
        const { id } = req.params;
        const { response_comment } = req.body;

        await db.query(
            `UPDATE organization_requests
             SET status = 'approved',
                 response_comment = ?,
                 responded_at = NOW(),
                 responded_by = ?
             WHERE id = ?`,
            [response_comment || null, req.user?.id || null, id]
        );

        res.json({
            message: 'Запит підтверджено військовою частиною'
        });

    } catch (error) {
        console.error('APPROVE REQUEST ERROR:', error);
        res.status(500).json({
            message: error.sqlMessage || 'Помилка підтвердження запиту'
        });
    }
};

exports.rejectRequest = async (req, res) => {
    try {
        const { id } = req.params;
        const { response_comment } = req.body;

        await db.query(
            `UPDATE organization_requests
             SET status = 'rejected',
                 response_comment = ?,
                 responded_at = NOW(),
                 responded_by = ?
             WHERE id = ?`,
            [response_comment || null, req.user?.id || null, id]
        );

        res.json({
            message: 'Запит відхилено військовою частиною'
        });

    } catch (error) {
        console.error('REJECT REQUEST ERROR:', error);
        res.status(500).json({
            message: error.sqlMessage || 'Помилка відхилення запиту'
        });
    }
};