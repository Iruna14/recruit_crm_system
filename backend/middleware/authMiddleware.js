const jwt = require("jsonwebtoken");

function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        message: "Немає токена авторизації"
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        message: "Некоректний токен"
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = {
      id: decoded.id,
      role: decoded.role,
      organization_id: decoded.organization_id
    };

    next();
  } catch (error) {
    return res.status(401).json({
      message: "Недійсний або прострочений токен"
    });
  }
}

module.exports = authMiddleware;