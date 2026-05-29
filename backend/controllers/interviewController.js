const pool = require("../db");

exports.getInterviews = async (req, res) => {
  try {
    const {
      search = "",
      status = "",
      interview_type = "",
      format = "",
      interviewer_id = "",
      date_from = "",
      date_to = ""
    } = req.query;

    let sql = `
      SELECT 
        i.id,
        i.application_id,
        i.interviewer_id,
        i.interview_type,
        i.format,
        i.scheduled_at,
        i.status,
        i.feedback_notes,
        i.is_successful,
        i.created_at,

        u.full_name AS interviewer_name,

        r.full_name AS recruit_name,
        r.phone AS recruit_phone,

        p.title AS position_title,

        target_org.name AS target_organization_name,
        target_org.code AS target_organization_code
      FROM interviews i
      JOIN users u ON i.interviewer_id = u.id
      JOIN applications a ON i.application_id = a.id
      JOIN recruits r ON a.recruit_id = r.id
      LEFT JOIN positions p ON a.position_id = p.id
      JOIN organizations target_org ON a.target_organization_id = target_org.id
      WHERE 1 = 1
    `;

    const params = [];

    if (search) {
      sql += `
        AND (
          r.full_name LIKE ?
          OR r.phone LIKE ?
          OR p.title LIKE ?
          OR target_org.name LIKE ?
          OR target_org.code LIKE ?
          OR u.full_name LIKE ?
        )
      `;
      const value = `%${search}%`;
      params.push(value, value, value, value, value, value);
    }

    if (status) {
      sql += " AND i.status = ?";
      params.push(status);
    }

    if (interview_type) {
      sql += " AND i.interview_type = ?";
      params.push(interview_type);
    }

    if (format) {
      sql += " AND i.format = ?";
      params.push(format);
    }

    if (interviewer_id) {
      sql += " AND i.interviewer_id = ?";
      params.push(interviewer_id);
    }

    if (date_from) {
      sql += " AND DATE(i.scheduled_at) >= ?";
      params.push(date_from);
    }

    if (date_to) {
      sql += " AND DATE(i.scheduled_at) <= ?";
      params.push(date_to);
    }

    sql += " ORDER BY i.scheduled_at DESC";

    const [rows] = await pool.query(sql, params);

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Помилка отримання співбесід" });
  }
};

exports.getInterviewById = async (req, res) => {
  try {
    const { id } = req.params;

    const [[interview]] = await pool.query(
      `
      SELECT *
      FROM interviews
      WHERE id = ?
      `,
      [id]
    );

    if (!interview) {
      return res.status(404).json({ message: "Співбесіду не знайдено" });
    }

    res.json(interview);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Помилка отримання співбесіди" });
  }
};

exports.getApplicationsForSelect = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        a.id,
        a.status,
        r.full_name AS recruit_name,
        r.phone AS recruit_phone,
        p.title AS position_title,
        o.name AS organization_name,
        o.code AS organization_code
      FROM applications a
      JOIN recruits r ON a.recruit_id = r.id
      LEFT JOIN positions p ON a.position_id = p.id
      JOIN organizations o ON a.target_organization_id = o.id
      WHERE a.status IN ('pending', 'in_review', 'approved')
      ORDER BY a.created_at DESC
    `);

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Помилка отримання заявок" });
  }
};

exports.getInterviewers = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        id,
        full_name,
        role,
        email,
        phone
      FROM users
      WHERE is_active = 1
      ORDER BY full_name
    `);

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Помилка отримання інтерв’юерів" });
  }
};

exports.createInterview = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const {
      application_id,
      interviewer_id,
      interview_type,
      format,
      scheduled_at,
      status,
      feedback_notes,
      is_successful,
      created_by = 1
    } = req.body;

    const [result] = await connection.query(
      `
      INSERT INTO interviews (
        application_id,
        interviewer_id,
        interview_type,
        format,
        scheduled_at,
        status,
        feedback_notes,
        is_successful
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        application_id,
        interviewer_id,
        interview_type,
        format,
        scheduled_at,
        status || "scheduled",
        feedback_notes || null,
        is_successful === "" || is_successful === null || is_successful === undefined
          ? null
          : Number(is_successful)
      ]
    );

    const interviewId = result.insertId;

    await connection.query(
      `
      UPDATE applications
      SET status = 'in_review'
      WHERE id = ?
        AND status = 'pending'
      `,
      [application_id]
    );

    await connection.query(
      `
      INSERT INTO audit_logs (
        user_id,
        action,
        entity_type,
        entity_id,
        new_data
      )
      VALUES (?, 'CREATE', 'interview', ?, ?)
      `,
      [
        created_by,
        interviewId,
        JSON.stringify({
          application_id,
          interviewer_id,
          interview_type,
          scheduled_at
        })
      ]
    );

    await connection.commit();

    res.status(201).json({
      message: "Співбесіду створено",
      interview_id: interviewId
    });
  } catch (error) {
    await connection.rollback();
    console.error(error);
    res.status(500).json({ message: "Помилка створення співбесіди" });
  } finally {
    connection.release();
  }
};

exports.updateInterview = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const { id } = req.params;

    const {
      application_id,
      interviewer_id,
      interview_type,
      format,
      scheduled_at,
      status,
      feedback_notes,
      is_successful,
      updated_by = 1
    } = req.body;

    await connection.query(
      `
      UPDATE interviews
      SET
        application_id = ?,
        interviewer_id = ?,
        interview_type = ?,
        format = ?,
        scheduled_at = ?,
        status = ?,
        feedback_notes = ?,
        is_successful = ?
      WHERE id = ?
      `,
      [
        application_id,
        interviewer_id,
        interview_type,
        format,
        scheduled_at,
        status || "scheduled",
        feedback_notes || null,
        is_successful === "" || is_successful === null || is_successful === undefined
          ? null
          : Number(is_successful),
        id
      ]
    );

    await connection.query(
      `
      INSERT INTO audit_logs (
        user_id,
        action,
        entity_type,
        entity_id,
        new_data
      )
      VALUES (?, 'UPDATE', 'interview', ?, ?)
      `,
      [
        updated_by,
        id,
        JSON.stringify({
          application_id,
          interviewer_id,
          interview_type,
          status,
          is_successful
        })
      ]
    );

    await connection.commit();

    res.json({ message: "Співбесіду оновлено" });
  } catch (error) {
    await connection.rollback();
    console.error(error);
    res.status(500).json({ message: "Помилка оновлення співбесіди" });
  } finally {
    connection.release();
  }
};

exports.deleteInterview = async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query("DELETE FROM interviews WHERE id = ?", [id]);

    res.json({ message: "Співбесіду видалено" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Помилка видалення співбесіди" });
  }
};