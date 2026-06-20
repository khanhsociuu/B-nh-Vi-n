const express = require("express");
const db = require("../db");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth, requireAdmin);

router.get("/users", (req, res) => res.json(db.listUsers()));
router.delete("/users/:id", (req, res) => { db.deleteUser(req.params.id); res.json({ ok: true }); });

router.get("/appointments", (req, res) => res.json(db.listAppointments()));
router.delete("/appointments/:id", (req, res) => { db.deleteAppointment(req.params.id); res.json({ ok: true }); });

router.delete("/doctors/:id", (req, res) => { db.deleteDoctor(req.params.id); res.json({ ok: true }); });
router.delete("/clinics/:id", (req, res) => { db.deleteClinic(req.params.id); res.json({ ok: true }); });

module.exports = router;
