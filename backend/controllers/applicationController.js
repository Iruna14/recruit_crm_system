const pool = require("../db");

const CAN_VIEW_APPLICATIONS = [
  "admin",
  "organization_manager",
  "front_office_recruiter",
  "back_office_manager",
  "tcc_worker",
  "military_unit_worker"
];

const CAN_CREATE_APPLICATIONS = [
  "admin",
  "organization_manager",
  "front_office_recruiter",
  "back_office_manager",
  "military_unit_worker"
];

const CAN_UPDATE_APPLICATIONS = [
  "admin",
  "organization_manager",
  "back_office_manager",
  "tcc_worker",
  "military_unit_worker"
];

function applyApplicationAccess(sql, params, user, alias = "a") {
  if (user.role === "admin") {
    return sql;
  }

  if (user.role === "front_office_recruiter") {
    sql += ` AND ${alias}.created_by = ?`;
    params.push(user.id);
    return sql;
  }

  if (
    user.role === "organization_manager" ||
    user.role === "back_office_manager"
  ) {
    sql += `
      AND (
        ${alias}.from_organization_id = ?
        OR ${alias}.target_organization_id = ?
      )
    `;
    params.push(user.organization_id, user.organization_id);
    return sql;
  }

  if (
    user.role === "tcc_worker" ||
    user.role === "military_unit_worker"
  ) {
    sql += ` AND ${alias}.target_organization_id = ?`;
    params.push(user.organization_id);
    return sql;
  }

  sql += " AND 1 = 0";
  return sql;
}

async function checkApplicationAccess(connection, applicationId, user) {
  let sql = `
    SELECT a.id
    FROM applications a
    WHERE a.id = ?
  `;

  const params = [applicationId];

  sql = applyApplicationAccess(sql, params, user, "a");

  sql += " LIMIT 1";

  const [[row]] = await connection.query(sql, params);

  return !!row;
}

exports.getApplications = async (req, res) => {
  try {
    const currentUser = req.user;

    if (!CAN_VIEW_APPLICATIONS.includes(currentUser.role)) {
      return res.status(403).json({ message: "Недостатньо прав доступу" });
    }

    const {
      search = "",
      status = "",
      application_type = "",
      from_organization_id = "",
      target_organization_id = "",
      position_id = "",
      recruit_id = ""
    } = req.query;

    let sql = `
      SELECT 
        a.id,
        a.recruit_id,
        a.from_organization_id,
        a.target_organization_id,
        a.position_id,
        a.application_type,
        a.status,
        a.recommendation_letter_number,
        a.recommendation_letter_issue_date,
        a.recruiter_comment,
        a.tcc_comment,
        a.unit_comment,
        a.created_by,
        a.reviewed_by,
        a.created_at,
        a.reviewed_at,

        r.full_name AS recruit_name,
        r.phone AS recruit_phone,
        r.city AS recruit_city,

        p.title AS position_title,

        from_org.name AS from_organization_name,
        from_org.code AS from_organization_code,

        target_org.name AS target_organization_name,
        target_org.code AS target_organization_code,

        creator.full_name AS created_by_name,
        reviewer.full_name AS reviewed_by_name
      FROM applications a
      JOIN recruits r ON a.recruit_id = r.id
      LEFT JOIN positions p ON a.position_id = p.id
      JOIN organizations from_org ON a.from_organization_id = from_org.id
      JOIN organizations target_org ON a.target_organization_id = target_org.id
      JOIN users creator ON a.created_by = creator.id
      LEFT JOIN users reviewer ON a.reviewed_by = reviewer.id
      WHERE 1 = 1
    `;

    const params = [];

    sql = applyApplicationAccess(sql, params, currentUser, "a");

    if (search) {
      sql += `
        AND (
          r.full_name LIKE ?
          OR r.phone LIKE ?
          OR p.title LIKE ?
          OR from_org.name LIKE ?
          OR target_org.name LIKE ?
          OR target_org.code LIKE ?
          OR a.recommendation_letter_number LIKE ?
        )
      `;
      const value = `%${search}%`;
      params.push(value, value, value, value, value, value, value);
    }

    if (status) {
      sql += " AND a.status = ?";
      params.push(status);
    }

    if (application_type) {
      sql += " AND a.application_type = ?";
      params.push(application_type);
    }

    if (from_organization_id && currentUser.role === "admin") {
      sql += " AND a.from_organization_id = ?";
      params.push(from_organization_id);
    }

    if (target_organization_id && currentUser.role === "admin") {
      sql += " AND a.target_organization_id = ?";
      params.push(target_organization_id);
    }

    if (position_id) {
      sql += " AND a.position_id = ?";
      params.push(position_id);
    }

    if (recruit_id) {
      sql += " AND a.recruit_id = ?";
      params.push(recruit_id);
    }

    sql += " ORDER BY a.created_at DESC";

    const [rows] = await pool.query(sql, params);

    res.json(rows);
  } catch (error) {
    console.error("GET APPLICATIONS ERROR:", error);
    res.status(500).json({ message: "Помилка отримання заявок" });
  }
};

exports.getApplicationById = async (req, res) => {
  try {
    const currentUser = req.user;
    const { id } = req.params;

    if (!CAN_VIEW_APPLICATIONS.includes(currentUser.role)) {
      return res.status(403).json({ message: "Недостатньо прав доступу" });
    }

    let sql = `
      SELECT 
        a.*,

        r.full_name AS recruit_name,
        r.phone AS recruit_phone,
        r.city AS recruit_city,

        p.title AS position_title,

        from_org.name AS from_organization_name,
        from_org.code AS from_organization_code,

        target_org.name AS target_organization_name,
        target_org.code AS target_organization_code,

        creator.full_name AS created_by_name,
        reviewer.full_name AS reviewed_by_name
      FROM applications a
      JOIN recruits r ON a.recruit_id = r.id
      LEFT JOIN positions p ON a.position_id = p.id
      JOIN organizations from_org ON a.from_organization_id = from_org.id
      JOIN organizations target_org ON a.target_organization_id = target_org.id
      JOIN users creator ON a.created_by = creator.id
      LEFT JOIN users reviewer ON a.reviewed_by = reviewer.id
      WHERE a.id = ?
    `;

    const params = [id];

    sql = applyApplicationAccess(sql, params, currentUser, "a");

    sql += " LIMIT 1";

    const [[application]] = await pool.query(sql, params);

    if (!application) {
      return res.status(404).json({
        message: "Заявку не знайдено або немає доступу"
      });
    }

    res.json(application);
  } catch (error) {
    console.error("GET APPLICATION BY ID ERROR:", error);
    res.status(500).json({ message: "Помилка отримання заявки" });
  }
};

exports.getOrganizations = async (req, res) => {
  try {
    const currentUser = req.user;

    let sql = `
      SELECT 
        id,
        organization_type,
        name,
        code
      FROM organizations
      WHERE is_active = 1
    `;

    const params = [];

    if (currentUser.role !== "admin") {
      sql += " AND id != ?";
      params.push(currentUser.organization_id);
    }

    sql += " ORDER BY organization_type, name";

    const [rows] = await pool.query(sql, params);

    res.json(rows);
  } catch (error) {
    console.error("GET ORGANIZATIONS ERROR:", error);
    res.status(500).json({ message: "Помилка отримання організацій" });
  }
};

exports.createApplication = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const currentUser = req.user;

    if (!CAN_CREATE_APPLICATIONS.includes(currentUser.role)) {
      await connection.rollback();
      return res.status(403).json({ message: "Недостатньо прав доступу" });
    }

    const {
      recruit_id,
      target_organization_id,
      position_id,
      application_type,
      recommendation_letter_number,
      recommendation_letter_issue_date,
      recommendation_letter_file_path,
      recruiter_comment,
      tcc_comment,
      unit_comment
    } = req.body;

    if (!recruit_id || !target_organization_id || !application_type) {
      await connection.rollback();
      return res.status(400).json({
        message: "Рекрут, цільова організація та тип заявки є обов’язковими"
      });
    }

    let fromOrganizationId = currentUser.organization_id;

    if (currentUser.role === "admin") {
      fromOrganizationId = req.body.from_organization_id || currentUser.organization_id || null;
    }

    if (!fromOrganizationId) {
      await connection.rollback();
      return res.status(400).json({
        message: "Не визначено організацію-відправника"
      });
    }

    const [[targetOrganization]] = await connection.query(
      `
      SELECT id
      FROM organizations
      WHERE id = ? AND is_active = 1
      LIMIT 1
      `,
      [target_organization_id]
    );

    if (!targetOrganization) {
      await connection.rollback();
      return res.status(400).json({
        message: "Цільову організацію не знайдено або вона неактивна"
      });
    }

    const [[recruit]] = await connection.query(
      `
      SELECT id, created_by, created_organization_id
      FROM recruits
      WHERE id = ?
      LIMIT 1
      `,
      [recruit_id]
    );

    if (!recruit) {
      await connection.rollback();
      return res.status(404).json({
        message: "Рекрута не знайдено"
      });
    }

    if (
      currentUser.role !== "admin" &&
      currentUser.role === "front_office_recruiter" &&
      recruit.created_by !== currentUser.id
    ) {
      await connection.rollback();
      return res.status(403).json({
        message: "Рекрутер може створювати заявки тільки по своїх рекрутах"
      });
    }

    if (
      currentUser.role !== "admin" &&
      currentUser.role !== "front_office_recruiter" &&
      recruit.created_organization_id !== currentUser.organization_id
    ) {
      await connection.rollback();
      return res.status(403).json({
        message: "Немає доступу до рекрута іншої організації"
      });
    }

    const [result] = await connection.query(
      `
      INSERT INTO applications (
        recruit_id,
        from_organization_id,
        target_organization_id,
        position_id,
        application_type,
        status,
        recommendation_letter_number,
        recommendation_letter_issue_date,
        recommendation_letter_file_path,
        recruiter_comment,
        tcc_comment,
        unit_comment,
        created_by
      )
      VALUES (?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        recruit_id,
        fromOrganizationId,
        target_organization_id,
        position_id || null,
        application_type,
        recommendation_letter_number || null,
        recommendation_letter_issue_date || null,
        recommendation_letter_file_path || null,
        recruiter_comment || null,
        tcc_comment || null,
        unit_comment || null,
        currentUser.id
      ]
    );

    const applicationId = result.insertId;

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
      VALUES (?, ?, 'CREATE', 'application', ?, ?)
      `,
      [
        currentUser.id,
        fromOrganizationId,
        applicationId,
        JSON.stringify({
          recruit_id,
          from_organization_id: fromOrganizationId,
          target_organization_id,
          position_id,
          application_type
        })
      ]
    );

    await connection.commit();

    res.status(201).json({
      message: "Заявку створено",
      application_id: applicationId
    });
  } catch (error) {
    await connection.rollback();
    console.error("CREATE APPLICATION ERROR:", error);
    res.status(500).json({ message: "Помилка створення заявки" });
  } finally {
    connection.release();
  }
};

exports.updateApplication = async (req, res) => {
  const connection = await pool.getConnection();

  const normalizeValue = (value, oldValue = null) => {
    if (value === undefined) return oldValue;
    if (value === "") return null;
    return value;
  };

  try {
    await connection.beginTransaction();

    const currentUser = req.user;
    const { id } = req.params;

    if (!CAN_UPDATE_APPLICATIONS.includes(currentUser.role)) {
      await connection.rollback();
      return res.status(403).json({
        message: "Недостатньо прав доступу"
      });
    }

    const hasAccess = await checkApplicationAccess(connection, id, currentUser);

    if (!hasAccess) {
      await connection.rollback();
      return res.status(403).json({
        message: "Немає доступу до цієї заявки"
      });
    }

    const [[oldApplication]] = await connection.query(
      `
      SELECT *
      FROM applications
      WHERE id = ?
      LIMIT 1
      `,
      [id]
    );

    if (!oldApplication) {
      await connection.rollback();
      return res.status(404).json({
        message: "Заявку не знайдено"
      });
    }

    const {
      recruit_id,
      target_organization_id,
      position_id,
      application_type,
      status,
      recommendation_letter_number,
      recommendation_letter_issue_date,
      recommendation_letter_file_path,
      recruiter_comment,
      tcc_comment,
      unit_comment
    } = req.body;

    const finalRecruitId = normalizeValue(recruit_id, oldApplication.recruit_id);
    const finalTargetOrganizationId = normalizeValue(
      target_organization_id,
      oldApplication.target_organization_id
    );
    const finalPositionId = normalizeValue(position_id, oldApplication.position_id);
    const finalApplicationType = normalizeValue(
      application_type,
      oldApplication.application_type
    );
    const finalStatus = normalizeValue(status, oldApplication.status);

    const finalRecommendationLetterNumber = normalizeValue(
      recommendation_letter_number,
      oldApplication.recommendation_letter_number
    );

    const finalRecommendationLetterIssueDate = normalizeValue(
      recommendation_letter_issue_date,
      oldApplication.recommendation_letter_issue_date
    );

    const finalRecommendationLetterFilePath = normalizeValue(
      recommendation_letter_file_path,
      oldApplication.recommendation_letter_file_path
    );

    const finalRecruiterComment = normalizeValue(
      recruiter_comment,
      oldApplication.recruiter_comment
    );

    const finalTccComment = normalizeValue(
      tcc_comment,
      oldApplication.tcc_comment
    );

    const finalUnitComment = normalizeValue(
      unit_comment,
      oldApplication.unit_comment
    );

    const reviewedAt =
      finalStatus && finalStatus !== "pending"
        ? new Date()
        : oldApplication.reviewed_at;

    await connection.query(
      `
      UPDATE applications
      SET
        recruit_id = ?,
        target_organization_id = ?,
        position_id = ?,
        application_type = ?,
        status = ?,
        recommendation_letter_number = ?,
        recommendation_letter_issue_date = ?,
        recommendation_letter_file_path = ?,
        recruiter_comment = ?,
        tcc_comment = ?,
        unit_comment = ?,
        reviewed_by = ?,
        reviewed_at = ?
      WHERE id = ?
      `,
      [
        finalRecruitId,
        finalTargetOrganizationId,
        finalPositionId,
        finalApplicationType,
        finalStatus,
        finalRecommendationLetterNumber,
        finalRecommendationLetterIssueDate,
        finalRecommendationLetterFilePath,
        finalRecruiterComment,
        finalTccComment,
        finalUnitComment,
        currentUser.id,
        reviewedAt,
        id
      ]
    );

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
      VALUES (?, ?, 'UPDATE', 'application', ?, ?)
      `,
      [
        currentUser.id,
        oldApplication.from_organization_id,
        id,
        JSON.stringify({
          status: finalStatus,
          recruit_id: finalRecruitId,
          target_organization_id: finalTargetOrganizationId,
          position_id: finalPositionId
        })
      ]
    );

    await connection.commit();

    res.json({
      message: "Заявку оновлено"
    });
  } catch (error) {
    await connection.rollback();

    console.error("UPDATE APPLICATION ERROR:", error);

    res.status(500).json({
      message: "Помилка оновлення заявки",
      error: error.message
    });
  } finally {
    connection.release();
  }
};

exports.deleteApplication = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const currentUser = req.user;
    const { id } = req.params;

    if (currentUser.role !== "admin") {
      await connection.rollback();
      return res.status(403).json({
        message: "Видаляти заявки може тільки адміністратор"
      });
    }

    const [[application]] = await connection.query(
      `
      SELECT id, from_organization_id
      FROM applications
      WHERE id = ?
      LIMIT 1
      `,
      [id]
    );

    if (!application) {
      await connection.rollback();
      return res.status(404).json({
        message: "Заявку не знайдено"
      });
    }

    await connection.query("DELETE FROM applications WHERE id = ?", [id]);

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
      VALUES (?, ?, 'DELETE', 'application', ?, ?)
      `,
      [
        currentUser.id,
        application.from_organization_id,
        id,
        JSON.stringify({ deleted: true })
      ]
    );

    await connection.commit();

    res.json({ message: "Заявку видалено" });
  } catch (error) {
    await connection.rollback();
    console.error("DELETE APPLICATION ERROR:", error);
    res.status(500).json({ message: "Помилка видалення заявки" });
  } finally {
    connection.release();
  }
};