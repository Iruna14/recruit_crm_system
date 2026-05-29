const bcrypt = require("bcryptjs");
const pool = require("../db");

const ALLOWED_ROLES = [
  "admin",
  "front_office_recruiter",
  "back_office_manager",
  "psychologist",
  "tcc_worker",
  "military_unit_worker",
  "organization_manager"
];

exports.getUsers = async (req, res) => {
  try {
    const currentUser = req.user;

    const {
      search = "",
      role = "",
      organization_id = "",
      is_active = ""
    } = req.query;

    let sql = `
      SELECT 
        u.id,
        u.full_name,
        u.email,
        u.role,
        u.organization_id,
        u.position_name,
        u.phone,
        u.is_active,
        u.created_at,
        o.name AS organization_name,
        o.code AS organization_code
      FROM users u
      LEFT JOIN organizations o ON u.organization_id = o.id
      WHERE 1 = 1
    `;

    const params = [];

    if (currentUser.role === "organization_manager") {
      sql += " AND u.organization_id = ?";
      params.push(currentUser.organization_id);
    }

    if (search) {
      sql += `
        AND (
          u.full_name LIKE ?
          OR u.email LIKE ?
          OR u.phone LIKE ?
          OR u.position_name LIKE ?
          OR o.name LIKE ?
          OR o.code LIKE ?
        )
      `;

      const value = `%${search}%`;
      params.push(value, value, value, value, value, value);
    }

    if (role) {
      sql += " AND u.role = ?";
      params.push(role);
    }

    if (organization_id && currentUser.role === "admin") {
      sql += " AND u.organization_id = ?";
      params.push(organization_id);
    }

    if (is_active !== "") {
      sql += " AND u.is_active = ?";
      params.push(Number(is_active));
    }

    sql += " ORDER BY u.created_at DESC";

    const [rows] = await pool.query(sql, params);

    res.json(rows);
  } catch (error) {
    console.error("GET USERS ERROR:", error);
    res.status(500).json({ message: "Помилка отримання користувачів" });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const currentUser = req.user;
    const { id } = req.params;

    let sql = `
      SELECT 
        u.id,
        u.full_name,
        u.email,
        u.role,
        u.organization_id,
        u.position_name,
        u.phone,
        u.is_active,
        o.name AS organization_name,
        o.code AS organization_code
      FROM users u
      LEFT JOIN organizations o ON u.organization_id = o.id
      WHERE u.id = ?
    `;

    const params = [id];

    if (currentUser.role === "organization_manager") {
      sql += " AND u.organization_id = ?";
      params.push(currentUser.organization_id);
    }

    sql += " LIMIT 1";

    const [[user]] = await pool.query(sql, params);

    if (!user) {
      return res.status(404).json({
        message: "Користувача не знайдено або немає доступу"
      });
    }

    res.json(user);
  } catch (error) {
    console.error("GET USER BY ID ERROR:", error);
    res.status(500).json({ message: "Помилка отримання користувача" });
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

    if (currentUser.role === "organization_manager") {
      sql += " AND id = ?";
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

exports.createUser = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const currentUser = req.user;

    const {
      full_name,
      email,
      password,
      role = "front_office_recruiter",
      organization_id,
      position_name,
      phone,
      is_active = true
    } = req.body;

    if (!full_name || !email || !password) {
      await connection.rollback();
      return res.status(400).json({
        message: "ПІБ, email та пароль є обов’язковими"
      });
    }

    if (!ALLOWED_ROLES.includes(role)) {
      await connection.rollback();
      return res.status(400).json({
        message: "Некоректна роль користувача"
      });
    }

    if (currentUser.role === "organization_manager" && role === "admin") {
      await connection.rollback();
      return res.status(403).json({
        message: "Керівник організації не може створювати адміністратора"
      });
    }

    let finalOrganizationId = organization_id || null;

    if (currentUser.role === "organization_manager") {
      finalOrganizationId = currentUser.organization_id;
    }

    if (role !== "admin" && !finalOrganizationId) {
      await connection.rollback();
      return res.status(400).json({
        message: "Для цієї ролі потрібно вказати організацію"
      });
    }

    const [[existing]] = await connection.query(
      `
      SELECT id 
      FROM users 
      WHERE email = ? 
      LIMIT 1
      `,
      [email]
    );

    if (existing) {
      await connection.rollback();
      return res.status(400).json({
        message: "Користувач з таким email уже існує"
      });
    }

    if (finalOrganizationId) {
      const [[organization]] = await connection.query(
        `
        SELECT id 
        FROM organizations 
        WHERE id = ? AND is_active = 1
        LIMIT 1
        `,
        [finalOrganizationId]
      );

      if (!organization) {
        await connection.rollback();
        return res.status(400).json({
          message: "Організацію не знайдено або вона неактивна"
        });
      }
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const [result] = await connection.query(
      `
      INSERT INTO users (
        full_name,
        email,
        password_hash,
        role,
        organization_id,
        position_name,
        phone,
        is_active,
        created_by
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        full_name,
        email,
        passwordHash,
        role,
        finalOrganizationId,
        position_name || null,
        phone || null,
        is_active ? 1 : 0,
        currentUser.id
      ]
    );

    const userId = result.insertId;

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
      VALUES (?, ?, 'CREATE', 'user', ?, ?)
      `,
      [
        currentUser.id,
        finalOrganizationId,
        userId,
        JSON.stringify({
          full_name,
          email,
          role,
          organization_id: finalOrganizationId,
          position_name,
          phone,
          is_active: is_active ? 1 : 0
        })
      ]
    );

    await connection.commit();

    res.status(201).json({
      message: "Користувача створено",
      user_id: userId
    });
  } catch (error) {
    await connection.rollback();
    console.error("CREATE USER ERROR:", error);
    res.status(500).json({ message: "Помилка створення користувача" });
  } finally {
    connection.release();
  }
};

exports.updateUser = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const currentUser = req.user;
    const { id } = req.params;

    const {
      full_name,
      email,
      password,
      role,
      organization_id,
      position_name,
      phone,
      is_active = true
    } = req.body;

    if (!full_name || !email || !role) {
      await connection.rollback();
      return res.status(400).json({
        message: "ПІБ, email та роль є обов’язковими"
      });
    }

    if (!ALLOWED_ROLES.includes(role)) {
      await connection.rollback();
      return res.status(400).json({
        message: "Некоректна роль користувача"
      });
    }

    const [[oldUser]] = await connection.query(
      `
      SELECT id, role, organization_id
      FROM users
      WHERE id = ?
      LIMIT 1
      `,
      [id]
    );

    if (!oldUser) {
      await connection.rollback();
      return res.status(404).json({
        message: "Користувача не знайдено"
      });
    }

    if (
      currentUser.role === "organization_manager" &&
      oldUser.organization_id !== currentUser.organization_id
    ) {
      await connection.rollback();
      return res.status(403).json({
        message: "Немає доступу до користувача іншої організації"
      });
    }

    if (currentUser.role === "organization_manager" && role === "admin") {
      await connection.rollback();
      return res.status(403).json({
        message: "Керівник організації не може призначати роль адміністратора"
      });
    }

    let finalOrganizationId = organization_id || null;

    if (currentUser.role === "organization_manager") {
      finalOrganizationId = currentUser.organization_id;
    }

    if (role !== "admin" && !finalOrganizationId) {
      await connection.rollback();
      return res.status(400).json({
        message: "Для цієї ролі потрібно вказати організацію"
      });
    }

    const [[existing]] = await connection.query(
      `
      SELECT id 
      FROM users 
      WHERE email = ? AND id != ? 
      LIMIT 1
      `,
      [email, id]
    );

    if (existing) {
      await connection.rollback();
      return res.status(400).json({
        message: "Інший користувач уже має такий email"
      });
    }

    if (finalOrganizationId) {
      const [[organization]] = await connection.query(
        `
        SELECT id 
        FROM organizations 
        WHERE id = ? AND is_active = 1
        LIMIT 1
        `,
        [finalOrganizationId]
      );

      if (!organization) {
        await connection.rollback();
        return res.status(400).json({
          message: "Організацію не знайдено або вона неактивна"
        });
      }
    }

    if (password && password.trim()) {
      const passwordHash = await bcrypt.hash(password, 10);

      await connection.query(
        `
        UPDATE users
        SET
          full_name = ?,
          email = ?,
          password_hash = ?,
          role = ?,
          organization_id = ?,
          position_name = ?,
          phone = ?,
          is_active = ?
        WHERE id = ?
        `,
        [
          full_name,
          email,
          passwordHash,
          role,
          finalOrganizationId,
          position_name || null,
          phone || null,
          is_active ? 1 : 0,
          id
        ]
      );
    } else {
      await connection.query(
        `
        UPDATE users
        SET
          full_name = ?,
          email = ?,
          role = ?,
          organization_id = ?,
          position_name = ?,
          phone = ?,
          is_active = ?
        WHERE id = ?
        `,
        [
          full_name,
          email,
          role,
          finalOrganizationId,
          position_name || null,
          phone || null,
          is_active ? 1 : 0,
          id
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
      VALUES (?, ?, 'UPDATE', 'user', ?, ?)
      `,
      [
        currentUser.id,
        finalOrganizationId,
        id,
        JSON.stringify({
          full_name,
          email,
          role,
          organization_id: finalOrganizationId,
          position_name,
          phone,
          is_active: is_active ? 1 : 0
        })
      ]
    );

    await connection.commit();

    res.json({ message: "Користувача оновлено" });
  } catch (error) {
    await connection.rollback();
    console.error("UPDATE USER ERROR:", error);
    res.status(500).json({ message: "Помилка оновлення користувача" });
  } finally {
    connection.release();
  }
};

exports.deleteUser = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const currentUser = req.user;
    const { id } = req.params;

    if (Number(id) === Number(currentUser.id)) {
      await connection.rollback();
      return res.status(400).json({
        message: "Не можна деактивувати самого себе"
      });
    }

    const [[user]] = await connection.query(
      `
      SELECT id, role, organization_id
      FROM users
      WHERE id = ?
      LIMIT 1
      `,
      [id]
    );

    if (!user) {
      await connection.rollback();
      return res.status(404).json({
        message: "Користувача не знайдено"
      });
    }

    if (user.role === "admin") {
      await connection.rollback();
      return res.status(403).json({
        message: "Адміністратора не можна деактивувати через цей запит"
      });
    }

    await connection.query(
      `
      UPDATE users
      SET is_active = 0
      WHERE id = ?
      `,
      [id]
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
      VALUES (?, ?, 'DEACTIVATE', 'user', ?, ?)
      `,
      [
        currentUser.id,
        user.organization_id,
        id,
        JSON.stringify({
          is_active: 0
        })
      ]
    );

    await connection.commit();

    res.json({ message: "Користувача деактивовано" });
  } catch (error) {
    await connection.rollback();
    console.error("DELETE USER ERROR:", error);
    res.status(500).json({ message: "Помилка деактивації користувача" });
  } finally {
    connection.release();
  }
};