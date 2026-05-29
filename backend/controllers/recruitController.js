const pool = require("../db");

const CAN_VIEW_RECRUITS = [
  "admin",
  "organization_manager",
  "front_office_recruiter",
  "back_office_manager",
  "psychologist",
  "tcc_worker",
  "military_unit_worker"
];

const CAN_CREATE_RECRUITS = [
  "admin",
  "organization_manager",
  "front_office_recruiter",
  "back_office_manager"
];

const CAN_UPDATE_RECRUITS = [
  "admin",
  "organization_manager",
  "front_office_recruiter",
  "back_office_manager",
  "psychologist"
];

function applyRecruitAccess(sql, params, user, tableAlias = "r") {
  if (user.role === "admin") {
    return sql;
  }

  if (user.role === "front_office_recruiter") {
    sql += ` AND ${tableAlias}.created_by = ?`;
    params.push(user.id);
    return sql;
  }

  if (
    user.role === "organization_manager" ||
    user.role === "back_office_manager" ||
    user.role === "psychologist"
  ) {
    sql += ` AND ${tableAlias}.created_organization_id = ?`;
    params.push(user.organization_id);
    return sql;
  }

  if (
  user.role === "tcc_worker" ||
  user.role === "military_unit_worker"
) {
  sql += `
    AND ${tableAlias}.id IN (
      SELECT a.recruit_id
      FROM applications a
      WHERE a.target_organization_id = ?
    )
  `;
  params.push(user.organization_id);
  return sql;
}

  sql += " AND 1 = 0";
  return sql;
}

async function checkRecruitAccess(connection, recruitId, user) {
  let sql = `
    SELECT r.id
    FROM recruits r
    WHERE r.id = ?
  `;

  const params = [recruitId];

  sql = applyRecruitAccess(sql, params, user, "r");

  sql += " LIMIT 1";

  const [[row]] = await connection.query(sql, params);

  return !!row;
}

exports.getRecruits = async (req, res) => {
  try {
    const currentUser = req.user;

    if (!CAN_VIEW_RECRUITS.includes(currentUser.role)) {
      return res.status(403).json({ message: "Недостатньо прав доступу" });
    }

    const {
      search = "",
      status = "",
      region = "",
      city = "",
      recruiter_id = "",
      skill_id = ""
    } = req.query;

    let sql = `
      SELECT DISTINCT
        r.id,
        r.full_name,
        r.birth_date,
        r.phone,
        r.email,
        r.region,
        r.city,
        r.desired_position,
        r.profile_status,
        r.created_at,
        r.created_by,
        r.assigned_recruiter_id,
        r.created_organization_id,
        u.full_name AS recruiter_name,
        o.name AS organization_name
      FROM recruits r
      LEFT JOIN users u ON r.assigned_recruiter_id = u.id
      LEFT JOIN organizations o ON r.created_organization_id = o.id
      LEFT JOIN recruit_skills rs ON r.id = rs.recruit_id
      WHERE 1 = 1
    `;

    const params = [];

    sql = applyRecruitAccess(sql, params, currentUser, "r");

    if (search) {
      sql += `
        AND (
          r.full_name LIKE ?
          OR r.phone LIKE ?
          OR r.email LIKE ?
          OR r.rnokpp LIKE ?
          OR r.desired_position LIKE ?
        )
      `;
      const value = `%${search}%`;
      params.push(value, value, value, value, value);
    }

    if (status) {
      sql += " AND r.profile_status = ?";
      params.push(status);
    }

    if (region) {
      sql += " AND r.region LIKE ?";
      params.push(`%${region}%`);
    }

    if (city) {
      sql += " AND r.city LIKE ?";
      params.push(`%${city}%`);
    }

    if (recruiter_id) {
      sql += " AND r.assigned_recruiter_id = ?";
      params.push(recruiter_id);
    }

    if (skill_id) {
      sql += " AND rs.skill_id = ?";
      params.push(skill_id);
    }

    sql += " ORDER BY r.created_at DESC";

    const [rows] = await pool.query(sql, params);

    res.json(rows);
  } catch (error) {
    console.error("GET RECRUITS ERROR:", error);
    res.status(500).json({ message: "Помилка отримання рекрутів" });
  }
};

exports.getRecruitById = async (req, res) => {
  try {
    const currentUser = req.user;
    const { id } = req.params;

    if (!CAN_VIEW_RECRUITS.includes(currentUser.role)) {
      return res.status(403).json({ message: "Недостатньо прав доступу" });
    }

    let sql = `
      SELECT 
        r.*,
        u.full_name AS recruiter_name,
        o.name AS organization_name
      FROM recruits r
      LEFT JOIN users u ON r.assigned_recruiter_id = u.id
      LEFT JOIN organizations o ON r.created_organization_id = o.id
      WHERE r.id = ?
    `;

    const params = [id];

    sql = applyRecruitAccess(sql, params, currentUser, "r");

    sql += " LIMIT 1";

    const [[recruit]] = await pool.query(sql, params);

    if (!recruit) {
      return res.status(404).json({
        message: "Рекрута не знайдено або немає доступу"
      });
    }

    const [skills] = await pool.query(
      `
      SELECT 
        s.id,
        s.name,
        sc.name AS category_name,
        rs.level
      FROM recruit_skills rs
      JOIN skills s ON rs.skill_id = s.id
      JOIN skill_categories sc ON s.category_id = sc.id
      WHERE rs.recruit_id = ?
      ORDER BY sc.name, s.name
      `,
      [id]
    );

    const [driverCategories] = await pool.query(
      `
      SELECT 
        dc.id,
        dc.code,
        dc.name
      FROM recruit_driver_categories rdc
      JOIN driver_categories dc ON rdc.driver_category_id = dc.id
      WHERE rdc.recruit_id = ?
      ORDER BY dc.code
      `,
      [id]
    );

    res.json({
      ...recruit,
      skills,
      driver_categories: driverCategories
    });
  } catch (error) {
    console.error("GET RECRUIT BY ID ERROR:", error);
    res.status(500).json({ message: "Помилка отримання рекрута" });
  }
};

exports.createRecruit = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const currentUser = req.user;

    if (!CAN_CREATE_RECRUITS.includes(currentUser.role)) {
      await connection.rollback();
      return res.status(403).json({ message: "Недостатньо прав доступу" });
    }

    const {
      full_name,
      birth_date,
      rnokpp,
      phone,
      email,
      region,
      district,
      city,
      address,
      education,
      specialty,
      work_experience,
      military_experience,
      desired_position,
      additional_info,
      source_type,
      assigned_recruiter_id,
      profile_status,
      skills = [],
      driver_categories = []
    } = req.body;

    if (!full_name) {
      await connection.rollback();
      return res.status(400).json({ message: "ПІБ рекрута є обов’язковим" });
    }

    let finalOrganizationId = currentUser.organization_id;
    let finalRecruiterId = assigned_recruiter_id || currentUser.id;

    if (currentUser.role === "admin") {
      finalOrganizationId = req.body.created_organization_id || null;
      finalRecruiterId = assigned_recruiter_id || null;
    }

    if (currentUser.role === "front_office_recruiter") {
      finalRecruiterId = currentUser.id;
      finalOrganizationId = currentUser.organization_id;
    }

    if (!finalOrganizationId && currentUser.role !== "admin") {
      await connection.rollback();
      return res.status(400).json({
        message: "Користувач не прив’язаний до організації"
      });
    }

    const [result] = await connection.query(
      `
      INSERT INTO recruits (
        full_name,
        birth_date,
        rnokpp,
        phone,
        email,
        region,
        district,
        city,
        address,
        education,
        specialty,
        work_experience,
        military_experience,
        desired_position,
        additional_info,
        source_type,
        created_by,
        assigned_recruiter_id,
        created_organization_id,
        profile_status
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        full_name,
        birth_date || null,
        rnokpp || null,
        phone || null,
        email || null,
        region || null,
        district || null,
        city || null,
        address || null,
        education || null,
        specialty || null,
        work_experience || null,
        military_experience || null,
        desired_position || null,
        additional_info || null,
        source_type || "personal_visit",
        currentUser.id,
        finalRecruiterId,
        finalOrganizationId,
        profile_status || "new"
      ]
    );

    const recruitId = result.insertId;

    for (const item of skills) {
      if (!item.skill_id) continue;

      await connection.query(
        `
        INSERT INTO recruit_skills (recruit_id, skill_id, level)
        VALUES (?, ?, ?)
        `,
        [recruitId, item.skill_id, item.level || "medium"]
      );
    }

    for (const categoryId of driver_categories) {
      await connection.query(
        `
        INSERT INTO recruit_driver_categories (recruit_id, driver_category_id)
        VALUES (?, ?)
        `,
        [recruitId, categoryId]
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
      VALUES (?, ?, 'CREATE', 'recruit', ?, ?)
      `,
      [
        currentUser.id,
        finalOrganizationId,
        recruitId,
        JSON.stringify({
          full_name,
          phone,
          desired_position,
          created_organization_id: finalOrganizationId
        })
      ]
    );

    await connection.commit();

    res.status(201).json({
      message: "Рекрута успішно додано",
      recruit_id: recruitId
    });
  } catch (error) {
    await connection.rollback();
    console.error("CREATE RECRUIT ERROR:", error);
    res.status(500).json({ message: "Помилка створення рекрута" });
  } finally {
    connection.release();
  }
};

exports.updateRecruit = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const currentUser = req.user;
    const { id } = req.params;

    if (!CAN_UPDATE_RECRUITS.includes(currentUser.role)) {
      await connection.rollback();
      return res.status(403).json({ message: "Недостатньо прав доступу" });
    }

    const hasAccess = await checkRecruitAccess(connection, id, currentUser);

    if (!hasAccess) {
      await connection.rollback();
      return res.status(403).json({
        message: "Немає доступу до цього рекрута"
      });
    }

    const {
      full_name,
      birth_date,
      rnokpp,
      phone,
      email,
      region,
      district,
      city,
      address,
      education,
      specialty,
      work_experience,
      military_experience,
      desired_position,
      additional_info,
      source_type,
      assigned_recruiter_id,
      profile_status,
      skills = [],
      driver_categories = []
    } = req.body;

    let finalAssignedRecruiterId = assigned_recruiter_id || null;

    if (currentUser.role === "front_office_recruiter") {
      finalAssignedRecruiterId = currentUser.id;
    }

    await connection.query(
      `
      UPDATE recruits
      SET
        full_name = ?,
        birth_date = ?,
        rnokpp = ?,
        phone = ?,
        email = ?,
        region = ?,
        district = ?,
        city = ?,
        address = ?,
        education = ?,
        specialty = ?,
        work_experience = ?,
        military_experience = ?,
        desired_position = ?,
        additional_info = ?,
        source_type = ?,
        assigned_recruiter_id = ?,
        profile_status = ?
      WHERE id = ?
      `,
      [
        full_name,
        birth_date || null,
        rnokpp || null,
        phone || null,
        email || null,
        region || null,
        district || null,
        city || null,
        address || null,
        education || null,
        specialty || null,
        work_experience || null,
        military_experience || null,
        desired_position || null,
        additional_info || null,
        source_type || "personal_visit",
        finalAssignedRecruiterId,
        profile_status || "new",
        id
      ]
    );

    await connection.query("DELETE FROM recruit_skills WHERE recruit_id = ?", [id]);
    await connection.query("DELETE FROM recruit_driver_categories WHERE recruit_id = ?", [id]);

    for (const item of skills) {
      if (!item.skill_id) continue;

      await connection.query(
        `
        INSERT INTO recruit_skills (recruit_id, skill_id, level)
        VALUES (?, ?, ?)
        `,
        [id, item.skill_id, item.level || "medium"]
      );
    }

    for (const categoryId of driver_categories) {
      await connection.query(
        `
        INSERT INTO recruit_driver_categories (recruit_id, driver_category_id)
        VALUES (?, ?)
        `,
        [id, categoryId]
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
      VALUES (?, ?, 'UPDATE', 'recruit', ?, ?)
      `,
      [
        currentUser.id,
        currentUser.organization_id || null,
        id,
        JSON.stringify({
          full_name,
          phone,
          desired_position,
          profile_status
        })
      ]
    );

    await connection.commit();

    res.json({ message: "Дані рекрута оновлено" });
  } catch (error) {
    await connection.rollback();
    console.error("UPDATE RECRUIT ERROR:", error);
    res.status(500).json({ message: "Помилка оновлення рекрута" });
  } finally {
    connection.release();
  }
};

exports.deleteRecruit = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const currentUser = req.user;
    const { id } = req.params;

    if (currentUser.role !== "admin") {
      await connection.rollback();
      return res.status(403).json({
        message: "Видаляти рекрутів може тільки адміністратор"
      });
    }

    await connection.query("DELETE FROM recruit_skills WHERE recruit_id = ?", [id]);
    await connection.query("DELETE FROM recruit_driver_categories WHERE recruit_id = ?", [id]);
    await connection.query("DELETE FROM recruits WHERE id = ?", [id]);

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
      VALUES (?, ?, 'DELETE', 'recruit', ?, ?)
      `,
      [
        currentUser.id,
        currentUser.organization_id || null,
        id,
        JSON.stringify({ deleted: true })
      ]
    );

    await connection.commit();

    res.json({ message: "Рекрута видалено" });
  } catch (error) {
    await connection.rollback();
    console.error("DELETE RECRUIT ERROR:", error);
    res.status(500).json({ message: "Помилка видалення рекрута" });
  } finally {
    connection.release();
  }
};