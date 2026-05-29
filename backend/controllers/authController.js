const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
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

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Вкажіть email та пароль"
      });
    }

    const [[user]] = await pool.query(
      `
      SELECT 
        u.id,
        u.full_name,
        u.email,
        u.password_hash,
        u.role,
        u.organization_id,
        u.position_name,
        u.phone,
        u.is_active,
        o.name AS organization_name,
        o.code AS organization_code,
        o.organization_type
      FROM users u
      LEFT JOIN organizations o ON o.id = u.organization_id
      WHERE u.email = ?
      LIMIT 1
      `,
      [email]
    );

    if (!user) {
      return res.status(401).json({
        message: "Невірний email або пароль"
      });
    }

    if (Number(user.is_active) !== 1) {
      return res.status(403).json({
        message: "Користувач деактивований"
      });
    }

    const isValidPassword = await bcrypt.compare(password, user.password_hash);

    if (!isValidPassword) {
      return res.status(401).json({
        message: "Невірний email або пароль"
      });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        message: "JWT_SECRET не налаштований у .env"
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        role: user.role,
        organization_id: user.organization_id
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    delete user.password_hash;

    res.json({
      message: "Авторизація успішна",
      token,
      user
    });
  } catch (error) {
    console.error("LOGIN ERROR:", error);
    res.status(500).json({
      message: "Помилка авторизації"
    });
  }
};

exports.register = async (req, res) => {
  try {
    const currentUser = req.user || null;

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
      return res.status(400).json({
        message: "ПІБ, email та пароль є обов’язковими"
      });
    }

    if (!ALLOWED_ROLES.includes(role)) {
      return res.status(400).json({
        message: "Некоректна роль користувача"
      });
    }

    const [[existingUser]] = await pool.query(
      `
      SELECT id 
      FROM users 
      WHERE email = ? 
      LIMIT 1
      `,
      [email]
    );

    if (existingUser) {
      return res.status(400).json({
        message: "Користувач з таким email уже існує"
      });
    }

    let finalOrganizationId = organization_id || null;
    let createdBy = null;

    if (currentUser) {
      createdBy = currentUser.id;

      if (currentUser.role === "organization_manager") {
        finalOrganizationId = currentUser.organization_id;

        if (role === "admin") {
          return res.status(403).json({
            message: "Керівник організації не може створювати адміністратора"
          });
        }
      }

      if (
        currentUser.role !== "admin" &&
        currentUser.role !== "organization_manager"
      ) {
        return res.status(403).json({
          message: "Недостатньо прав для створення користувача"
        });
      }
    }

    if (role !== "admin" && !finalOrganizationId) {
      return res.status(400).json({
        message: "Для цієї ролі потрібно вказати організацію"
      });
    }

    if (finalOrganizationId) {
      const [[organization]] = await pool.query(
        `
        SELECT id 
        FROM organizations 
        WHERE id = ? AND is_active = 1
        LIMIT 1
        `,
        [finalOrganizationId]
      );

      if (!organization) {
        return res.status(400).json({
          message: "Організацію не знайдено або вона неактивна"
        });
      }
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const [result] = await pool.query(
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
        createdBy
      ]
    );

    res.status(201).json({
      message: "Користувача зареєстровано",
      user_id: result.insertId
    });
  } catch (error) {
    console.error("REGISTER ERROR:", error);
    res.status(500).json({
      message: "Помилка реєстрації"
    });
  }
};

exports.getOrganizationsForRegister = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `
      SELECT 
        id,
        name,
        code,
        organization_type
      FROM organizations
      WHERE is_active = 1
      ORDER BY organization_type, name
      `
    );

    res.json(rows);
  } catch (error) {
    console.error("GET ORGANIZATIONS ERROR:", error);
    res.status(500).json({
      message: "Помилка отримання організацій"
    });
  }
};

exports.me = async (req, res) => {
  try {
    const [[user]] = await pool.query(
      `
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
        o.code AS organization_code,
        o.organization_type
      FROM users u
      LEFT JOIN organizations o ON u.organization_id = o.id
      WHERE u.id = ?
      LIMIT 1
      `,
      [req.user.id]
    );

    if (!user) {
      return res.status(404).json({
        message: "Користувача не знайдено"
      });
    }

    res.json(user);
  } catch (error) {
    console.error("ME ERROR:", error);
    res.status(500).json({
      message: "Помилка отримання користувача"
    });
  }
};