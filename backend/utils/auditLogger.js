const db = require('../db');

async function createAuditLog({
    userId,
    organizationId,
    action,
    entityType,
    entityId,
    oldData = null,
    newData = null,
    ipAddress = null,
    userAgent = null
}) {
    try {
        await db.query(
            `INSERT INTO audit_logs 
            (user_id, organization_id, action, entity_type, entity_id, old_data, new_data, ip_address, user_agent)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                userId,
                organizationId,
                action,
                entityType,
                entityId,
                oldData ? JSON.stringify(oldData) : null,
                newData ? JSON.stringify(newData) : null,
                ipAddress,
                userAgent
            ]
        );
    } catch (error) {
        console.error('Помилка запису audit log:', error);
    }
}

module.exports = {
    createAuditLog
};