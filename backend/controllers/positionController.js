const pool = require("../db");

exports.getPositions = async (req, res) => {
  try {
    const {
      search = "",
      organization_id = "",
      priority = "",
      position_type = "",
      skill_id = "",
      is_active = ""
    } = req.query;

    let sql = `
      SELECT
        p.id,
        p.title,
        p.description,
        p.requirements,
        p.priority,
        p.needed_count,
        p.current_count,
        p.is_active,
        p.created_at,

        o.name AS organization_name,
        o.code AS organization_code,

        mpc.position_name AS catalog_position_name,
        mpc.vos_code,
        mpc.position_type,

        COUNT(
          DISTINCT CASE 
            WHEN a.status = 'approved' THEN a.id 
          END
        ) AS approved_count

      FROM positions p
      JOIN organizations o ON p.organization_id = o.id
      LEFT JOIN military_position_catalog mpc ON p.catalog_position_id = mpc.id
      LEFT JOIN position_skills ps ON p.id = ps.position_id
      LEFT JOIN applications a ON a.position_id = p.id

      WHERE 1 = 1
    `;

    const params = [];

    if (search) {
      sql += `
        AND (
          p.title LIKE ?
          OR p.description LIKE ?
          OR p.requirements LIKE ?
          OR o.name LIKE ?
          OR o.code LIKE ?
          OR mpc.position_name LIKE ?
          OR mpc.vos_code LIKE ?
        )
      `;

      const value = `%${search}%`;
      params.push(value, value, value, value, value, value, value);
    }

    if (organization_id) {
      sql += " AND p.organization_id = ?";
      params.push(organization_id);
    }

    if (priority) {
      sql += " AND p.priority = ?";
      params.push(priority);
    }

    if (position_type) {
      sql += " AND mpc.position_type = ?";
      params.push(position_type);
    }

    if (skill_id) {
      sql += " AND ps.skill_id = ?";
      params.push(skill_id);
    }

    if (is_active !== "") {
      sql += " AND p.is_active = ?";
      params.push(Number(is_active));
    } else {
      sql += " AND p.is_active = 1";
    }

    sql += `
      GROUP BY
        p.id,
        p.title,
        p.description,
        p.requirements,
        p.priority,
        p.needed_count,
        p.current_count,
        p.is_active,
        p.created_at,
        o.name,
        o.code,
        mpc.position_name,
        mpc.vos_code,
        mpc.position_type

      HAVING approved_count < p.needed_count

      ORDER BY p.created_at DESC
    `;

    const [rows] = await pool.query(sql, params);

    res.json(rows);
  } catch (error) {
    console.error("GET POSITIONS ERROR:", error);
    res.status(500).json({ message: "Помилка отримання посад" });
  }
};

exports.getPositionById = async (req, res) => {
  try {
    const { id } = req.params;

    const [[position]] = await pool.query(
      `
      SELECT 
        p.*,
        o.name AS organization_name,
        o.code AS organization_code,
        mpc.position_name AS catalog_position_name,
        mpc.vos_code,
        mpc.position_type,

        COUNT(
          DISTINCT CASE 
            WHEN a.status = 'approved' THEN a.id 
          END
        ) AS approved_count

      FROM positions p
      JOIN organizations o ON p.organization_id = o.id
      LEFT JOIN military_position_catalog mpc ON p.catalog_position_id = mpc.id
      LEFT JOIN applications a ON a.position_id = p.id

      WHERE p.id = ?

      GROUP BY
        p.id,
        o.name,
        o.code,
        mpc.position_name,
        mpc.vos_code,
        mpc.position_type
      `,
      [id]
    );

    if (!position) {
      return res.status(404).json({ message: "Посаду не знайдено" });
    }

    const [skills] = await pool.query(
      `
      SELECT 
        s.id,
        s.name,
        sc.name AS category_name,
        ps.importance,
        ps.weight
      FROM position_skills ps
      JOIN skills s ON ps.skill_id = s.id
      JOIN skill_categories sc ON s.category_id = sc.id
      WHERE ps.position_id = ?
      ORDER BY sc.name, s.name
      `,
      [id]
    );

    const [driverCategories] = await pool.query(
      `
      SELECT 
        dc.id,
        dc.code,
        dc.name,
        pdc.is_required
      FROM position_driver_categories pdc
      JOIN driver_categories dc ON pdc.driver_category_id = dc.id
      WHERE pdc.position_id = ?
      ORDER BY dc.code
      `,
      [id]
    );

    res.json({
      ...position,
      skills,
      driver_categories: driverCategories
    });
  } catch (error) {
    console.error("GET POSITION BY ID ERROR:", error);
    res.status(500).json({ message: "Помилка отримання посади" });
  }
};

exports.getPositionCatalog = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        id,
        position_name,
        rank_name,
        category,
        vos_code,
        position_type,
        position_group
      FROM military_position_catalog
      WHERE is_active = 1
      ORDER BY position_name
    `);

    res.json(rows);
  } catch (error) {
    console.error("GET POSITION CATALOG ERROR:", error);
    res.status(500).json({ message: "Помилка отримання каталогу посад" });
  }
};

exports.getMilitaryUnits = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        id,
        name,
        code
      FROM organizations
      WHERE organization_type = 'military_unit'
        AND is_active = 1
      ORDER BY name
    `);

    res.json(rows);
  } catch (error) {
    console.error("GET MILITARY UNITS ERROR:", error);
    res.status(500).json({ message: "Помилка отримання військових частин" });
  }
};

exports.createPosition = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const currentUser = req.user;

    const {
      organization_id,
      catalog_position_id,
      title,
      description,
      requirements,
      priority,
      needed_count,
      is_active,
      skills = [],
      driver_categories = []
    } = req.body;

    if (!title) {
      await connection.rollback();
      return res.status(400).json({ message: "Назва посади є обов’язковою" });
    }

    let finalOrganizationId = organization_id;

    if (currentUser.role !== "admin") {
      finalOrganizationId = currentUser.organization_id;
    }

    if (!finalOrganizationId) {
      await connection.rollback();
      return res.status(400).json({ message: "Не визначено організацію посади" });
    }

    const [result] = await connection.query(
      `
      INSERT INTO positions (
        organization_id,
        catalog_position_id,
        title,
        description,
        requirements,
        priority,
        needed_count,
        current_count,
        is_active,
        created_by
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
      `,
      [
        finalOrganizationId,
        catalog_position_id || null,
        title,
        description || null,
        requirements || null,
        priority || "medium",
        needed_count || 1,
        is_active === false ? 0 : 1,
        currentUser.id
      ]
    );

    const positionId = result.insertId;

    for (const item of skills) {
      if (!item.skill_id) continue;

      await connection.query(
        `
        INSERT INTO position_skills (
          position_id,
          skill_id,
          importance,
          weight
        )
        VALUES (?, ?, ?, ?)
        `,
        [
          positionId,
          item.skill_id,
          item.importance || "required",
          item.weight || 1
        ]
      );
    }

    for (const item of driver_categories) {
      if (!item.driver_category_id) continue;

      await connection.query(
        `
        INSERT INTO position_driver_categories (
          position_id,
          driver_category_id,
          is_required
        )
        VALUES (?, ?, ?)
        `,
        [
          positionId,
          item.driver_category_id,
          item.is_required === false ? 0 : 1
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
      VALUES (?, ?, 'CREATE', 'position', ?, ?)
      `,
      [
        currentUser.id,
        finalOrganizationId,
        positionId,
        JSON.stringify({
          title,
          priority,
          needed_count: needed_count || 1
        })
      ]
    );

    await connection.commit();

    res.status(201).json({
      message: "Посаду успішно створено",
      position_id: positionId
    });
  } catch (error) {
    await connection.rollback();
    console.error("CREATE POSITION ERROR:", error);
    res.status(500).json({ message: "Помилка створення посади" });
  } finally {
    connection.release();
  }
};

exports.updatePosition = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const currentUser = req.user;
    const { id } = req.params;

    const {
      organization_id,
      catalog_position_id,
      title,
      description,
      requirements,
      priority,
      needed_count,
      is_active,
      skills = [],
      driver_categories = []
    } = req.body;

    if (!title) {
      await connection.rollback();
      return res.status(400).json({ message: "Назва посади є обов’язковою" });
    }

    const [[oldPosition]] = await connection.query(
      `
      SELECT id, organization_id
      FROM positions
      WHERE id = ?
      LIMIT 1
      `,
      [id]
    );

    if (!oldPosition) {
      await connection.rollback();
      return res.status(404).json({ message: "Посаду не знайдено" });
    }

    if (
      currentUser.role !== "admin" &&
      oldPosition.organization_id !== currentUser.organization_id
    ) {
      await connection.rollback();
      return res.status(403).json({
        message: "Немає доступу до посади іншої організації"
      });
    }

    let finalOrganizationId = organization_id;

    if (currentUser.role !== "admin") {
      finalOrganizationId = currentUser.organization_id;
    }

    await connection.query(
      `
      UPDATE positions
      SET
        organization_id = ?,
        catalog_position_id = ?,
        title = ?,
        description = ?,
        requirements = ?,
        priority = ?,
        needed_count = ?,
        is_active = ?
      WHERE id = ?
      `,
      [
        finalOrganizationId,
        catalog_position_id || null,
        title,
        description || null,
        requirements || null,
        priority || "medium",
        needed_count || 1,
        is_active === false ? 0 : 1,
        id
      ]
    );

    await connection.query(
      "DELETE FROM position_skills WHERE position_id = ?",
      [id]
    );

    await connection.query(
      "DELETE FROM position_driver_categories WHERE position_id = ?",
      [id]
    );

    for (const item of skills) {
      if (!item.skill_id) continue;

      await connection.query(
        `
        INSERT INTO position_skills (
          position_id,
          skill_id,
          importance,
          weight
        )
        VALUES (?, ?, ?, ?)
        `,
        [
          id,
          item.skill_id,
          item.importance || "required",
          item.weight || 1
        ]
      );
    }

    for (const item of driver_categories) {
      if (!item.driver_category_id) continue;

      await connection.query(
        `
        INSERT INTO position_driver_categories (
          position_id,
          driver_category_id,
          is_required
        )
        VALUES (?, ?, ?)
        `,
        [
          id,
          item.driver_category_id,
          item.is_required === false ? 0 : 1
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
      VALUES (?, ?, 'UPDATE', 'position', ?, ?)
      `,
      [
        currentUser.id,
        finalOrganizationId,
        id,
        JSON.stringify({
          title,
          priority,
          needed_count: needed_count || 1,
          is_active: is_active === false ? 0 : 1
        })
      ]
    );

    await connection.commit();

    res.json({ message: "Посаду оновлено" });
  } catch (error) {
    await connection.rollback();
    console.error("UPDATE POSITION ERROR:", error);
    res.status(500).json({ message: "Помилка оновлення посади" });
  } finally {
    connection.release();
  }
};

exports.deletePosition = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const currentUser = req.user;
    const { id } = req.params;

    const [[position]] = await connection.query(
      `
      SELECT id, organization_id
      FROM positions
      WHERE id = ?
      LIMIT 1
      `,
      [id]
    );

    if (!position) {
      await connection.rollback();
      return res.status(404).json({ message: "Посаду не знайдено" });
    }

    await connection.query("DELETE FROM position_skills WHERE position_id = ?", [id]);
    await connection.query("DELETE FROM position_driver_categories WHERE position_id = ?", [id]);
    await connection.query("DELETE FROM positions WHERE id = ?", [id]);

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
      VALUES (?, ?, 'DELETE', 'position', ?, ?)
      `,
      [
        currentUser.id,
        position.organization_id,
        id,
        JSON.stringify({ deleted: true })
      ]
    );

    await connection.commit();

    res.json({ message: "Посаду видалено" });
  } catch (error) {
    await connection.rollback();
    console.error("DELETE POSITION ERROR:", error);
    res.status(500).json({ message: "Помилка видалення посади" });
  } finally {
    connection.release();
  }
};