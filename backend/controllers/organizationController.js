const pool = require("../db");

exports.getOrganizations = async (req, res) => {
  try {
    const {
      search = "",
      organization_type = "",
      region = "",
      city = "",
      is_active = ""
    } = req.query;

    let sql = `
      SELECT 
        o.id,
        o.organization_type,
        o.name,
        o.code,
        o.region,
        o.district,
        o.city,
        o.address,
        o.phone,
        o.email,
        o.description,
        o.is_active,
        o.created_at,
        GROUP_CONCAT(u.full_name SEPARATOR ', ') AS responsible_names
      FROM organizations o
      LEFT JOIN organization_responsibles org_resp 
        ON o.id = org_resp.organization_id
      LEFT JOIN users u 
        ON org_resp.user_id = u.id
      WHERE 1 = 1
    `;

    const params = [];

    if (search) {
      sql += `
        AND (
          o.name LIKE ?
          OR o.code LIKE ?
          OR o.phone LIKE ?
          OR o.email LIKE ?
          OR o.city LIKE ?
        )
      `;
      const value = `%${search}%`;
      params.push(value, value, value, value, value);
    }

    if (organization_type) {
      sql += " AND o.organization_type = ?";
      params.push(organization_type);
    }

    if (region) {
      sql += " AND o.region LIKE ?";
      params.push(`%${region}%`);
    }

    if (city) {
      sql += " AND o.city LIKE ?";
      params.push(`%${city}%`);
    }

    if (is_active !== "") {
      sql += " AND o.is_active = ?";
      params.push(is_active);
    }

    sql += `
      GROUP BY o.id
      ORDER BY o.created_at DESC
    `;

    const [rows] = await pool.query(sql, params);

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Помилка отримання організацій" });
  }
};

exports.getOrganizationById = async (req, res) => {
  try {
    const { id } = req.params;

    const [[organization]] = await pool.query(
      `
      SELECT *
      FROM organizations
      WHERE id = ?
      `,
      [id]
    );

    if (!organization) {
      return res.status(404).json({ message: "Організацію не знайдено" });
    }

    const [responsibles] = await pool.query(
      `
      SELECT 
        org_resp.id,
        org_resp.user_id,
        org_resp.responsibility_type,
        u.full_name,
        u.email,
        u.phone
      FROM organization_responsibles org_resp
      JOIN users u ON org_resp.user_id = u.id
      WHERE org_resp.organization_id = ?
      ORDER BY org_resp.assigned_at DESC
      `,
      [id]
    );

    res.json({
      ...organization,
      responsibles
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Помилка отримання організації" });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        id,
        full_name,
        email,
        role,
        phone
      FROM users
      WHERE is_active = 1
      ORDER BY full_name
    `);

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Помилка отримання користувачів" });
  }
};

exports.createOrganization = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const {
      organization_type,
      name,
      code,
      region,
      district,
      city,
      address,
      phone,
      email,
      description,
      is_active,
      responsibles = [],
      created_by = 1
    } = req.body;

    const [result] = await connection.query(
      `
      INSERT INTO organizations (
        organization_type,
        name,
        code,
        region,
        district,
        city,
        address,
        phone,
        email,
        description,
        is_active
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        organization_type,
        name,
        code || null,
        region || null,
        district || null,
        city || null,
        address || null,
        phone || null,
        email || null,
        description || null,
        is_active === false ? 0 : 1
      ]
    );

    const organizationId = result.insertId;

    for (const item of responsibles) {
      await connection.query(
        `
        INSERT INTO organization_responsibles (
          organization_id,
          user_id,
          responsibility_type
        )
        VALUES (?, ?, ?)
        `,
        [
          organizationId,
          item.user_id,
          item.responsibility_type || "main_responsible"
        ]
      );
    }

    await connection.query(
      `
      INSERT INTO audit_logs (
        user_id,
        organization_id,
        action,
        entity_type,
        entity_id,
        new_data
      )
      VALUES (?, ?, 'CREATE', 'organization', ?, ?)
      `,
      [
        created_by,
        organizationId,
        organizationId,
        JSON.stringify({ name, code, organization_type })
      ]
    );

    await connection.commit();

    res.status(201).json({
      message: "Організацію створено",
      organization_id: organizationId
    });
  } catch (error) {
    await connection.rollback();
    console.error(error);
    res.status(500).json({ message: "Помилка створення організації" });
  } finally {
    connection.release();
  }
};

exports.updateOrganization = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const { id } = req.params;

    const {
      organization_type,
      name,
      code,
      region,
      district,
      city,
      address,
      phone,
      email,
      description,
      is_active,
      responsibles = [],
      updated_by = 1
    } = req.body;

    await connection.query(
      `
      UPDATE organizations
      SET
        organization_type = ?,
        name = ?,
        code = ?,
        region = ?,
        district = ?,
        city = ?,
        address = ?,
        phone = ?,
        email = ?,
        description = ?,
        is_active = ?
      WHERE id = ?
      `,
      [
        organization_type,
        name,
        code || null,
        region || null,
        district || null,
        city || null,
        address || null,
        phone || null,
        email || null,
        description || null,
        is_active === false ? 0 : 1,
        id
      ]
    );

    await connection.query(
      "DELETE FROM organization_responsibles WHERE organization_id = ?",
      [id]
    );

    for (const item of responsibles) {
      await connection.query(
        `
        INSERT INTO organization_responsibles (
          organization_id,
          user_id,
          responsibility_type
        )
        VALUES (?, ?, ?)
        `,
        [id, item.user_id, item.responsibility_type || "main_responsible"]
      );
    }

    await connection.query(
      `
      INSERT INTO audit_logs (
        user_id,
        organization_id,
        action,
        entity_type,
        entity_id,
        new_data
      )
      VALUES (?, ?, 'UPDATE', 'organization', ?, ?)
      `,
      [
        updated_by,
        id,
        id,
        JSON.stringify({ name, code, organization_type, is_active })
      ]
    );

    await connection.commit();

    res.json({ message: "Організацію оновлено" });
  } catch (error) {
    await connection.rollback();
    console.error(error);
    res.status(500).json({ message: "Помилка оновлення організації" });
  } finally {
    connection.release();
  }
};

exports.deleteOrganization = async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query("DELETE FROM organizations WHERE id = ?", [id]);

    res.json({ message: "Організацію видалено" });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message:
        "Помилка видалення організації. Можливо, вона використовується в заявках або посадах."
    });
  }
};