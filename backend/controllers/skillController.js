const pool = require("../db");

exports.getSkills = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        s.id,
        s.name AS skill_name,
        s.description,
        s.is_active,
        s.category_id,
        sc.name AS category_name
      FROM skills s
      LEFT JOIN skill_categories sc ON s.category_id = sc.id
      WHERE s.is_active = 1
      ORDER BY sc.name, s.name
    `);

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Помилка отримання навичок" });
  }
};

exports.getGroupedSkills = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        s.id,
        s.name,
        s.category_id,
        sc.name AS category_name
      FROM skills s
      JOIN skill_categories sc ON s.category_id = sc.id
      WHERE s.is_active = 1
      ORDER BY sc.name, s.name
    `);

    const grouped = rows.reduce((acc, skill) => {
      if (!acc[skill.category_name]) {
        acc[skill.category_name] = [];
      }

      acc[skill.category_name].push(skill);
      return acc;
    }, {});

    res.json(grouped);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Помилка отримання навичок" });
  }
};

exports.getDriverCategories = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT id, code, name
      FROM driver_categories
      ORDER BY code
    `);

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Помилка отримання категорій водія" });
  }
};