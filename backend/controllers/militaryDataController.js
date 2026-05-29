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

exports.getMilitaryData = async (req, res) => {
  try {
    const {
      search = "",
      tcc_name = "",
      rank_name = "",
      vos_code = "",
      vlk_date_from = "",
      vlk_date_to = ""
    } = req.query;

    let sql = `
      SELECT 
        mad.id,
        mad.recruit_id,
        mad.accounting_category,
        mad.tcc_name,
        mad.rank_name,
        mad.vos_code,
        mad.oberig_number,
        mad.military_specialty,
        mad.vlk_resolution,
        mad.vlk_date,
        mad.disability_group,
        mad.disability_valid_until,
        mad.data_updated_at,
        mad.created_at,
        mad.updated_at,

        r.full_name AS recruit_name,
        r.phone AS recruit_phone,
        r.city AS recruit_city,
        r.desired_position,

        creator.full_name AS created_by_name,
        updater.full_name AS updated_by_name
      FROM military_accounting_data mad
      JOIN recruits r ON mad.recruit_id = r.id
      JOIN users creator ON mad.created_by = creator.id
      LEFT JOIN users updater ON mad.updated_by = updater.id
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
          OR mad.accounting_category LIKE ?
          OR mad.tcc_name LIKE ?
          OR mad.rank_name LIKE ?
          OR mad.vos_code LIKE ?
          OR mad.oberig_number LIKE ?
          OR mad.military_specialty LIKE ?
        )
      `;
      const value = `%${search}%`;
      params.push(value, value, value, value, value, value, value, value, value, value);
    }

    if (tcc_name) {
      sql += " AND mad.tcc_name LIKE ?";
      params.push(`%${tcc_name}%`);
    }

    if (rank_name) {
      sql += " AND mad.rank_name LIKE ?";
      params.push(`%${rank_name}%`);
    }

    if (vos_code) {
      sql += " AND mad.vos_code LIKE ?";
      params.push(`%${vos_code}%`);
    }

    if (vlk_date_from) {
      sql += " AND mad.vlk_date >= ?";
      params.push(vlk_date_from);
    }

    if (vlk_date_to) {
      sql += " AND mad.vlk_date <= ?";
      params.push(vlk_date_to);
    }

    sql += " ORDER BY mad.updated_at DESC, mad.created_at DESC";

    const [rows] = await pool.query(sql, params);

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Помилка отримання військово-облікових даних"
    });
  }
};

exports.getMilitaryDataByRecruitId = async (req, res) => {
  try {
    const { recruitId } = req.params;

    const [[row]] = await pool.query(
      `
      SELECT *
      FROM military_accounting_data
      WHERE recruit_id = ?
      ORDER BY id DESC
      LIMIT 1
      `,
      [recruitId]
    );

    res.json(row || null);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Помилка отримання військово-облікової картки"
    });
  }
};

exports.saveMilitaryData = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const {
      id,
      recruit_id,
      accounting_category,
      tcc_name,
      rank_name,
      vos_code,
      oberig_number,
      military_specialty,
      removal_basis,
      police_request_reason,
      police_request_date,
      vlk_resolution,
      vlk_date,
      disability_group,
      disability_reason,
      disability_valid_until,
      data_updated_at,
      created_by = 1,
      updated_by = 1
    } = req.body;

    let recordId = id;

    if (id) {
      await connection.query(
        `
        UPDATE military_accounting_data
        SET
          accounting_category = ?,
          tcc_name = ?,
          rank_name = ?,
          vos_code = ?,
          oberig_number = ?,
          military_specialty = ?,
          removal_basis = ?,
          police_request_reason = ?,
          police_request_date = ?,
          vlk_resolution = ?,
          vlk_date = ?,
          disability_group = ?,
          disability_reason = ?,
          disability_valid_until = ?,
          data_updated_at = ?,
          updated_by = ?
        WHERE id = ?
        `,
        [
          accounting_category || null,
          tcc_name || null,
          rank_name || null,
          vos_code || null,
          oberig_number || null,
          military_specialty || null,
          removal_basis || null,
          police_request_reason || null,
          police_request_date || null,
          vlk_resolution || null,
          vlk_date || null,
          disability_group || null,
          disability_reason || null,
          disability_valid_until || null,
          data_updated_at || null,
          updated_by,
          id
        ]
      );
    } else {
      const [result] = await connection.query(
        `
        INSERT INTO military_accounting_data (
          recruit_id,
          accounting_category,
          tcc_name,
          rank_name,
          vos_code,
          oberig_number,
          military_specialty,
          removal_basis,
          police_request_reason,
          police_request_date,
          vlk_resolution,
          vlk_date,
          disability_group,
          disability_reason,
          disability_valid_until,
          data_updated_at,
          created_by,
          updated_by
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
        [
          recruit_id,
          accounting_category || null,
          tcc_name || null,
          rank_name || null,
          vos_code || null,
          oberig_number || null,
          military_specialty || null,
          removal_basis || null,
          police_request_reason || null,
          police_request_date || null,
          vlk_resolution || null,
          vlk_date || null,
          disability_group || null,
          disability_reason || null,
          disability_valid_until || null,
          data_updated_at || null,
          created_by,
          updated_by
        ]
      );

      recordId = result.insertId;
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
      VALUES (?, ?, 'military_accounting_data', ?, ?)
      `,
      [
        updated_by || created_by,
        id ? "UPDATE" : "CREATE",
        recordId,
        JSON.stringify({
          recruit_id,
          accounting_category,
          tcc_name,
          rank_name,
          vos_code,
          oberig_number
        })
      ]
    );

    await connection.commit();

    res.json({
      message: id
        ? "Військово-облікові дані оновлено"
        : "Військово-облікові дані створено",
      military_data_id: recordId
    });
  } catch (error) {
    await connection.rollback();
    console.error(error);
    res.status(500).json({
      message: "Помилка збереження військово-облікових даних"
    });
  } finally {
    connection.release();
  }
};

exports.deleteMilitaryData = async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query("DELETE FROM military_accounting_data WHERE id = ?", [id]);

    res.json({ message: "Військово-облікові дані видалено" });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Помилка видалення військово-облікових даних"
    });
  }
};