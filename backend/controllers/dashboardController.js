const pool = require("../db");

exports.getStats = async (req, res) => {
  try {
    const [[recruits]] = await pool.query(
      "SELECT COUNT(*) AS total FROM recruits"
    );

    const [[positions]] = await pool.query(
      "SELECT COUNT(*) AS total FROM positions WHERE is_active = 1"
    );

    const [[applications]] = await pool.query(
      "SELECT COUNT(*) AS total FROM applications WHERE status IN ('pending', 'in_review')"
    );

    const [[highMatches]] = await pool.query(
      "SELECT COUNT(*) AS total FROM screening_results WHERE match_percent >= 80"
    );

    res.json({
      recruits: recruits.total,
      positions: positions.total,
      applications: applications.total,
      highMatches: highMatches.total
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Помилка завантаження статистики" });
  }
};

exports.getLatestRecruits = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        r.id,
        r.full_name,
        r.phone,
        r.city,
        r.desired_position,
        r.profile_status,
        r.created_at,
        u.full_name AS recruiter_name
      FROM recruits r
      LEFT JOIN users u ON r.assigned_recruiter_id = u.id
      ORDER BY r.created_at DESC
      LIMIT 10
    `);

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Помилка завантаження рекрутів" });
  }
};