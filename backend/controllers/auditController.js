const pool = require("../db");

exports.getAuditLogs = async (req, res) => {
  try {
    const {
      search = "",
      action = "",
      entity_type = "",
      user_id = "",
      organization_id = "",
      date_from = "",
      date_to = ""
    } = req.query;

    let sql = `
      SELECT 
        al.id,
        al.user_id,
        al.organization_id,
        al.action,
        al.entity_type,
        al.entity_id,
        al.old_data,
        al.new_data,
        al.ip_address,
        al.user_agent,
        al.created_at,

        u.full_name AS user_name,
        u.email AS user_email,

        o.name AS organization_name,
        o.code AS organization_code
      FROM audit_logs al
      LEFT JOIN users u ON al.user_id = u.id
      LEFT JOIN organizations o ON al.organization_id = o.id
      WHERE 1 = 1
    `;

    const params = [];

    if (search) {
      sql += `
        AND (
          u.full_name LIKE ?
          OR u.email LIKE ?
          OR o.name LIKE ?
          OR o.code LIKE ?
          OR al.action LIKE ?
          OR al.entity_type LIKE ?
          OR al.entity_id LIKE ?
        )
      `;

      const value = `%${search}%`;
      params.push(value, value, value, value, value, value, value);
    }

    if (action) {
      sql += " AND al.action = ?";
      params.push(action);
    }

    if (entity_type) {
      sql += " AND al.entity_type = ?";
      params.push(entity_type);
    }

    if (user_id) {
      sql += " AND al.user_id = ?";
      params.push(user_id);
    }

    if (organization_id) {
      sql += " AND al.organization_id = ?";
      params.push(organization_id);
    }

    if (date_from) {
      sql += " AND DATE(al.created_at) >= ?";
      params.push(date_from);
    }

    if (date_to) {
      sql += " AND DATE(al.created_at) <= ?";
      params.push(date_to);
    }

    sql += " ORDER BY al.created_at DESC LIMIT 500";

    const [rows] = await pool.query(sql, params);

    const parsed = rows.map((row) => ({
      ...row,
      old_data: safeJsonParse(row.old_data),
      new_data: safeJsonParse(row.new_data)
    }));

    res.json(parsed);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Помилка отримання журналу аудиту" });
  }
};

exports.getAuditLogById = async (req, res) => {
  try {
    const { id } = req.params;

    const [[row]] = await pool.query(
      `
      SELECT 
        al.*,
        u.full_name AS user_name,
        u.email AS user_email,
        o.name AS organization_name,
        o.code AS organization_code
      FROM audit_logs al
      LEFT JOIN users u ON al.user_id = u.id
      LEFT JOIN organizations o ON al.organization_id = o.id
      WHERE al.id = ?
      `,
      [id]
    );

    if (!row) {
      return res.status(404).json({ message: "Запис аудиту не знайдено" });
    }

    res.json({
      ...row,
      old_data: safeJsonParse(row.old_data),
      new_data: safeJsonParse(row.new_data)
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Помилка отримання запису аудиту" });
  }
};

exports.deleteAuditLog = async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query("DELETE FROM audit_logs WHERE id = ?", [id]);

    res.json({ message: "Запис аудиту видалено" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Помилка видалення запису аудиту" });
  }
};

function safeJsonParse(value) {
  try {
    if (!value) return null;
    if (typeof value === "object") return value;
    return JSON.parse(value);
  } catch {
    return value;
  }
}