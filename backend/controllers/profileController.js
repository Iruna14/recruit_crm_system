const pool = require("../db");

exports.getRecruitsForSelect = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        id,
        full_name,
        phone,
        city,
        desired_position
      FROM recruits
      WHERE profile_status != 'archived'
      ORDER BY full_name
    `);

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Помилка отримання рекрутів" });
  }
};

exports.getHealthProfiles = async (req, res) => {
  try {
    const {
      search = "",
      fitness_level = "",
      general_health_status = ""
    } = req.query;

    let sql = `
      SELECT 
        rh.id,
        rh.recruit_id,
        rh.general_health_status,
        rh.fitness_level,
        rh.vision_status,
        rh.hearing_status,
        rh.medical_notes,
        rh.created_at,
        rh.updated_at,

        r.full_name AS recruit_name,
        r.phone AS recruit_phone,
        r.city AS recruit_city,
        r.desired_position,

        creator.full_name AS created_by_name,
        updater.full_name AS updated_by_name
      FROM recruit_health rh
      JOIN recruits r ON rh.recruit_id = r.id
      JOIN users creator ON rh.created_by = creator.id
      LEFT JOIN users updater ON rh.updated_by = updater.id
      WHERE 1 = 1
    `;

    const params = [];

    if (search) {
      sql += `
        AND (
          r.full_name LIKE ?
          OR r.phone LIKE ?
          OR r.city LIKE ?
          OR r.desired_position LIKE ?
          OR rh.general_health_status LIKE ?
        )
      `;
      const value = `%${search}%`;
      params.push(value, value, value, value, value);
    }

    if (fitness_level) {
      sql += " AND rh.fitness_level = ?";
      params.push(fitness_level);
    }

    if (general_health_status) {
      sql += " AND rh.general_health_status LIKE ?";
      params.push(`%${general_health_status}%`);
    }

    sql += " ORDER BY rh.updated_at DESC, rh.created_at DESC";

    const [rows] = await pool.query(sql, params);

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Помилка отримання медичних даних" });
  }
};

exports.getHealthByRecruitId = async (req, res) => {
  try {
    const { recruitId } = req.params;

    const [[profile]] = await pool.query(
      `
      SELECT *
      FROM recruit_health
      WHERE recruit_id = ?
      ORDER BY id DESC
      LIMIT 1
      `,
      [recruitId]
    );

    res.json(profile || null);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Помилка отримання медичного профілю" });
  }
};

exports.saveHealthProfile = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const {
      id,
      recruit_id,
      general_health_status,
      chronic_diseases,
      injuries,
      surgeries,
      physical_limitations,
      vision_status,
      hearing_status,
      fitness_level,
      medical_notes,
      created_by = 1,
      updated_by = 1
    } = req.body;

    let healthId = id;

    if (id) {
      await connection.query(
        `
        UPDATE recruit_health
        SET
          general_health_status = ?,
          chronic_diseases = ?,
          injuries = ?,
          surgeries = ?,
          physical_limitations = ?,
          vision_status = ?,
          hearing_status = ?,
          fitness_level = ?,
          medical_notes = ?,
          updated_by = ?
        WHERE id = ?
        `,
        [
          general_health_status || null,
          chronic_diseases || null,
          injuries || null,
          surgeries || null,
          physical_limitations || null,
          vision_status || null,
          hearing_status || null,
          fitness_level || "medium",
          medical_notes || null,
          updated_by,
          id
        ]
      );
    } else {
      const [result] = await connection.query(
        `
        INSERT INTO recruit_health (
          recruit_id,
          general_health_status,
          chronic_diseases,
          injuries,
          surgeries,
          physical_limitations,
          vision_status,
          hearing_status,
          fitness_level,
          medical_notes,
          created_by,
          updated_by
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
        [
          recruit_id,
          general_health_status || null,
          chronic_diseases || null,
          injuries || null,
          surgeries || null,
          physical_limitations || null,
          vision_status || null,
          hearing_status || null,
          fitness_level || "medium",
          medical_notes || null,
          created_by,
          updated_by
        ]
      );

      healthId = result.insertId;
    }

    await connection.query(
      `
      INSERT INTO audit_logs (
        user_id,
        action,
        entity_type,
        entity_id,
        new_data
      )
      VALUES (?, ?, 'recruit_health', ?, ?)
      `,
      [
        updated_by || created_by,
        id ? "UPDATE" : "CREATE",
        healthId,
        JSON.stringify({ recruit_id, fitness_level, general_health_status })
      ]
    );

    await connection.commit();

    res.json({
      message: id ? "Медичний профіль оновлено" : "Медичний профіль створено",
      health_id: healthId
    });
  } catch (error) {
    await connection.rollback();
    console.error(error);
    res.status(500).json({ message: "Помилка збереження медичного профілю" });
  } finally {
    connection.release();
  }
};

exports.deleteHealthProfile = async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query("DELETE FROM recruit_health WHERE id = ?", [id]);

    res.json({ message: "Медичний профіль видалено" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Помилка видалення медичного профілю" });
  }
};

exports.getPsychologicalProfiles = async (req, res) => {
  try {
    const {
      search = "",
      motivation_level = "",
      stress_resistance = ""
    } = req.query;

    let sql = `
      SELECT 
        pp.id,
        pp.recruit_id,
        pp.psychologist_id,
        pp.motivation_level,
        pp.stress_resistance,
        pp.discipline_level,
        pp.team_work_level,
        pp.expert_conclusion,
        pp.assessed_at,

        r.full_name AS recruit_name,
        r.phone AS recruit_phone,
        r.city AS recruit_city,
        r.desired_position,

        u.full_name AS psychologist_name
      FROM psychological_profiles pp
      JOIN recruits r ON pp.recruit_id = r.id
      JOIN users u ON pp.psychologist_id = u.id
      WHERE 1 = 1
    `;

    const params = [];

    if (search) {
      sql += `
        AND (
          r.full_name LIKE ?
          OR r.phone LIKE ?
          OR r.city LIKE ?
          OR r.desired_position LIKE ?
          OR u.full_name LIKE ?
        )
      `;
      const value = `%${search}%`;
      params.push(value, value, value, value, value);
    }

    if (motivation_level) {
      sql += " AND pp.motivation_level = ?";
      params.push(motivation_level);
    }

    if (stress_resistance) {
      sql += " AND pp.stress_resistance = ?";
      params.push(stress_resistance);
    }

    sql += " ORDER BY pp.assessed_at DESC";

    const [rows] = await pool.query(sql, params);

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Помилка отримання психологічних профілів" });
  }
};

exports.getPsychologicalByRecruitId = async (req, res) => {
  try {
    const { recruitId } = req.params;

    const [[profile]] = await pool.query(
      `
      SELECT *
      FROM psychological_profiles
      WHERE recruit_id = ?
      ORDER BY id DESC
      LIMIT 1
      `,
      [recruitId]
    );

    res.json(profile || null);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Помилка отримання психологічного профілю" });
  }
};

exports.savePsychologicalProfile = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const {
      id,
      recruit_id,
      psychologist_id,
      motivation_level,
      stress_resistance,
      discipline_level,
      team_work_level,
      expert_conclusion,
      created_by = 1
    } = req.body;

    let profileId = id;

    if (id) {
      await connection.query(
        `
        UPDATE psychological_profiles
        SET
          psychologist_id = ?,
          motivation_level = ?,
          stress_resistance = ?,
          discipline_level = ?,
          team_work_level = ?,
          expert_conclusion = ?,
          assessed_at = CURRENT_TIMESTAMP
        WHERE id = ?
        `,
        [
          psychologist_id,
          motivation_level,
          stress_resistance,
          discipline_level || "medium",
          team_work_level || "medium",
          expert_conclusion,
          id
        ]
      );
    } else {
      const [result] = await connection.query(
        `
        INSERT INTO psychological_profiles (
          recruit_id,
          psychologist_id,
          motivation_level,
          stress_resistance,
          discipline_level,
          team_work_level,
          expert_conclusion
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
        `,
        [
          recruit_id,
          psychologist_id,
          motivation_level,
          stress_resistance,
          discipline_level || "medium",
          team_work_level || "medium",
          expert_conclusion
        ]
      );

      profileId = result.insertId;
    }

    await connection.query(
      `
      INSERT INTO audit_logs (
        user_id,
        action,
        entity_type,
        entity_id,
        new_data
      )
      VALUES (?, ?, 'psychological_profile', ?, ?)
      `,
      [
        created_by,
        id ? "UPDATE" : "CREATE",
        profileId,
        JSON.stringify({
          recruit_id,
          psychologist_id,
          motivation_level,
          stress_resistance
        })
      ]
    );

    await connection.commit();

    res.json({
      message: id
        ? "Психологічний профіль оновлено"
        : "Психологічний профіль створено",
      profile_id: profileId
    });
  } catch (error) {
    await connection.rollback();
    console.error(error);
    res.status(500).json({ message: "Помилка збереження психологічного профілю" });
  } finally {
    connection.release();
  }
};

exports.deletePsychologicalProfile = async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query("DELETE FROM psychological_profiles WHERE id = ?", [id]);

    res.json({ message: "Психологічний профіль видалено" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Помилка видалення психологічного профілю" });
  }
};