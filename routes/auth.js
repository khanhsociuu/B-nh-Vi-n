const express = require("express");
const jwt = require("jsonwebtoken");
const db = require("../db");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, name: user.name, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}
function publicUser(user) {
  const { passwordHash, ...rest } = user;
  return rest;
}

// POST /api/auth/register  — Đăng ký tài khoản bệnh nhân
router.post("/register", (req, res) => {
  const { name, email, password, phone } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: "Vui lòng nhập đầy đủ họ tên, email và mật khẩu." });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: "Mật khẩu cần tối thiểu 6 ký tự." });
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ error: "Email không hợp lệ." });
  }
  try {
    const user = db.createUser({ name, email, password, phone, role: "patient" });
    const token = signToken(user);
    res.json({ token, user: publicUser(user) });
  } catch (e) {
    if (e.message === "EMAIL_EXISTS") {
      return res.status(409).json({ error: "Email này đã được đăng ký, vui lòng đăng nhập." });
    }
    res.status(500).json({ error: "Đăng ký thất bại, vui lòng thử lại." });
  }
});

// POST /api/auth/login
router.post("/login", (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: "Vui lòng nhập email và mật khẩu." });
  const user = db.findUserByEmail(email);
  if (!user || !db.verifyPassword(user, password)) {
    return res.status(401).json({ error: "Email hoặc mật khẩu không đúng." });
  }
  const token = signToken(user);
  res.json({ token, user: publicUser(user) });
});

// GET /api/auth/me — lấy thông tin user hiện tại từ token
router.get("/me", requireAuth, (req, res) => {
  const user = db.findUserByEmail(req.user.email);
  if (!user) return res.status(404).json({ error: "Không tìm thấy người dùng." });
  res.json({ user: publicUser(user) });
});

module.exports = router;
