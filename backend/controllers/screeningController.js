const pool = require("../db");

function getRecommendation(matchPercent) {
  if (matchPercent >= 80) return "high_match";
  if (matchPercent >= 60) return "medium_match";
  if (matchPercent >= 40) return "low_match";
  return "not_recommended";
}

async function calculateMatch(connection, recruitId, positionId, createdBy = 1) {
  const [recruitSkills] = await connection.query(
    `
    SELECT 
      rs.skill_id,
      rs.level,
      s.name
    FROM recruit_skills rs
    JOIN skills s ON rs.skill_id = s.id
    WHERE rs.recruit_id = ?
    `,
    [recruitId]
  );

  const [positionSkills] = await connection.query(
    `
    SELECT 
      ps.skill_id,
      ps.importance,
      ps.weight,
      s.name
    FROM position_skills ps
    JOIN skills s ON ps.skill_id = s.id
    WHERE ps.position_id = ?
    `,
    [positionId]
  );

  const [recruitDrivers] = await connection.query(
    `
    SELECT driver_category_id
    FROM recruit_driver_categories
    WHERE recruit_id = ?
    `,
    [recruitId]
  );

  const [positionDrivers] = await connection.query(
    `
    SELECT driver_category_id, is_required
    FROM position_driver_categories
    WHERE position_id = ?
    `,
    [positionId]
  );

  const recruitSkillMap = new Map();

  recruitSkills.forEach((skill) => {
    recruitSkillMap.set(skill.skill_id, skill);
  });

  const recruitDriverSet = new Set(
    recruitDrivers.map((item) => item.driver_category_id)
  );

  let requiredTotalWeight = 0;
  let requiredMatchedWeight = 0;

  let preferredTotalWeight = 0;
  let preferredMatchedWeight = 0;

  let requiredMatchedCount = 0;
  let requiredTotalCount = 0;

  let preferredMatchedCount = 0;
  let preferredTotalCount = 0;

  const matchedSkills = [];
  const missingRequiredSkills = [];
  const missingPreferredSkills = [];

  for (const positionSkill of positionSkills) {
    const weight = Number(positionSkill.weight || 1);
    const recruitSkill = recruitSkillMap.get(positionSkill.skill_id);

    if (positionSkill.importance === "required") {
      requiredTotalCount++;
      requiredTotalWeight += weight;

      if (recruitSkill) {
        requiredMatchedCount++;
        requiredMatchedWeight += weight;

        matchedSkills.push({
          skill_id: positionSkill.skill_id,
          name: positionSkill.name,
          importance: "required",
          level: recruitSkill.level,
          weight
        });
      } else {
        missingRequiredSkills.push({
          skill_id: positionSkill.skill_id,
          name: positionSkill.name,
          weight
        });
      }
    } else {
      preferredTotalCount++;
      preferredTotalWeight += weight;

      if (recruitSkill) {
        preferredMatchedCount++;
        preferredMatchedWeight += weight;

        matchedSkills.push({
          skill_id: positionSkill.skill_id,
          name: positionSkill.name,
          importance: "preferred",
          level: recruitSkill.level,
          weight
        });
      } else {
        missingPreferredSkills.push({
          skill_id: positionSkill.skill_id,
          name: positionSkill.name,
          weight
        });
      }
    }
  }

  let driverTotal = 0;
  let driverMatched = 0;

  for (const driver of positionDrivers) {
    driverTotal++;

    if (recruitDriverSet.has(driver.driver_category_id)) {
      driverMatched++;
    }
  }

  const requiredScore =
    requiredTotalWeight > 0
      ? (requiredMatchedWeight / requiredTotalWeight) * 60
      : 60;

  const preferredScore =
    preferredTotalWeight > 0
      ? (preferredMatchedWeight / preferredTotalWeight) * 25
      : 25;

  const driverScore =
    driverTotal > 0
      ? (driverMatched / driverTotal) * 15
      : 15;

  const matchPercent = Number(
    Math.min(requiredScore + preferredScore + driverScore, 100).toFixed(2)
  );

  const recommendation = getRecommendation(matchPercent);

  await connection.query(
    `
    INSERT INTO screening_results (
      recruit_id,
      position_id,
      match_percent,
      required_matched_count,
      required_total_count,
      preferred_matched_count,
      preferred_total_count,
      matched_skills,
      missing_required_skills,
      missing_preferred_skills,
      recommendation,
      created_by
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      match_percent = VALUES(match_percent),
      required_matched_count = VALUES(required_matched_count),
      required_total_count = VALUES(required_total_count),
      preferred_matched_count = VALUES(preferred_matched_count),
      preferred_total_count = VALUES(preferred_total_count),
      matched_skills = VALUES(matched_skills),
      missing_required_skills = VALUES(missing_required_skills),
      missing_preferred_skills = VALUES(missing_preferred_skills),
      recommendation = VALUES(recommendation),
      created_by = VALUES(created_by),
      created_at = CURRENT_TIMESTAMP
    `,
    [
      recruitId,
      positionId,
      matchPercent,
      requiredMatchedCount,
      requiredTotalCount,
      preferredMatchedCount,
      preferredTotalCount,
      JSON.stringify(matchedSkills),
      JSON.stringify(missingRequiredSkills),
      JSON.stringify(missingPreferredSkills),
      recommendation,
      createdBy
    ]
  );

  return {
    recruit_id: recruitId,
    position_id: positionId,
    match_percent: matchPercent,
    recommendation,
    matched_skills: matchedSkills,
    missing_required_skills: missingRequiredSkills,
    missing_preferred_skills: missingPreferredSkills
  };
}

exports.runScreeningForRecruit = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const { recruitId } = req.params;
    const { created_by = 1 } = req.body;

    const [positions] = await connection.query(`
      SELECT id 
      FROM positions 
      WHERE is_active = 1
    `);

    const results = [];

    for (const position of positions) {
      const result = await calculateMatch(
        connection,
        recruitId,
        position.id,
        created_by
      );

      results.push(result);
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
      VALUES (?, 'SCREENING_RUN', 'recruit', ?, ?)
      `,
      [created_by, recruitId, JSON.stringify({ results_count: results.length })]
    );

    await connection.commit();

    res.json({
      message: "Скринінг рекрута виконано",
      results
    });
  } catch (error) {
    await connection.rollback();
    console.error(error);
    res.status(500).json({ message: "Помилка запуску скринінгу" });
  } finally {
    connection.release();
  }
};

exports.runScreeningForAll = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const { created_by = 1 } = req.body;

    const [recruits] = await connection.query(`
      SELECT id 
      FROM recruits
      WHERE profile_status != 'archived'
    `);

    const [positions] = await connection.query(`
      SELECT id 
      FROM positions 
      WHERE is_active = 1
    `);

    let total = 0;

    for (const recruit of recruits) {
      for (const position of positions) {
        await calculateMatch(connection, recruit.id, position.id, created_by);
        total++;
      }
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
      VALUES (?, 'SCREENING_RUN_ALL', 'screening', NULL, ?)
      `,
      [created_by, JSON.stringify({ total_results: total })]
    );

    await connection.commit();

    res.json({
      message: "Загальний скринінг виконано",
      total_results: total
    });
  } catch (error) {
    await connection.rollback();
    console.error(error);
    res.status(500).json({ message: "Помилка загального скринінгу" });
  } finally {
    connection.release();
  }
};

exports.getScreeningResults = async (req, res) => {
  try {
    const {
      search = "",
      recruit_id = "",
      position_id = "",
      recommendation = "",
      min_percent = "",
      organization_id = ""
    } = req.query;

    let sql = `
      SELECT 
        sr.id,
        sr.recruit_id,
        sr.position_id,
        sr.match_percent,
        sr.required_matched_count,
        sr.required_total_count,
        sr.preferred_matched_count,
        sr.preferred_total_count,
        sr.matched_skills,
        sr.missing_required_skills,
        sr.missing_preferred_skills,
        sr.recommendation,
        sr.created_at,

        r.full_name AS recruit_name,
        r.phone AS recruit_phone,
        r.city AS recruit_city,
        r.desired_position,

        p.title AS position_title,
        p.priority,
        o.id AS organization_id,
        o.name AS organization_name,
        o.code AS organization_code
      FROM screening_results sr
      JOIN recruits r ON sr.recruit_id = r.id
      JOIN positions p ON sr.position_id = p.id
      JOIN organizations o ON p.organization_id = o.id
      WHERE 1 = 1
    `;

    const params = [];

    if (search) {
      sql += `
        AND (
          r.full_name LIKE ?
          OR r.phone LIKE ?
          OR r.desired_position LIKE ?
          OR p.title LIKE ?
          OR o.name LIKE ?
          OR o.code LIKE ?
        )
      `;
      const value = `%${search}%`;
      params.push(value, value, value, value, value, value);
    }

    if (recruit_id) {
      sql += " AND sr.recruit_id = ?";
      params.push(recruit_id);
    }

    if (position_id) {
      sql += " AND sr.position_id = ?";
      params.push(position_id);
    }

    if (recommendation) {
      sql += " AND sr.recommendation = ?";
      params.push(recommendation);
    }

    if (min_percent) {
      sql += " AND sr.match_percent >= ?";
      params.push(Number(min_percent));
    }

    if (organization_id) {
      sql += " AND o.id = ?";
      params.push(organization_id);
    }

    sql += " ORDER BY sr.match_percent DESC, sr.created_at DESC";

    const [rows] = await pool.query(sql, params);

    const parsed = rows.map((row) => ({
      ...row,
      matched_skills: safeJsonParse(row.matched_skills),
      missing_required_skills: safeJsonParse(row.missing_required_skills),
      missing_preferred_skills: safeJsonParse(row.missing_preferred_skills)
    }));

    res.json(parsed);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Помилка отримання результатів скринінгу" });
  }
};

exports.deleteScreeningResult = async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query("DELETE FROM screening_results WHERE id = ?", [id]);

    res.json({ message: "Результат скринінгу видалено" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Помилка видалення результату" });
  }
};

function safeJsonParse(value) {
  try {
    if (!value) return [];
    if (Array.isArray(value)) return value;
    return JSON.parse(value);
  } catch {
    return [];
  }
}