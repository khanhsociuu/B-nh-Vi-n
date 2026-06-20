const express = require("express");
const db = require("../db");
const mailer = require("../mailer");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();

function weekdayVN(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  const map = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
  return map[d.getDay()];
}
function timeToMin(t) { const [h, m] = t.split(":").map(Number); return h * 60 + m; }
function minToTime(m) { const h = String(Math.floor(m / 60)).padStart(2, "0"), mm = String(m % 60).padStart(2, "0"); return `${h}:${mm}`; }
function genSlots(hoursStr) {
  const ranges = hoursStr.split(",").map((s) => s.trim());
  let slots = [];
  ranges.forEach((r) => {
    const [from, to] = r.split("-");
    let cur = timeToMin(from), end = timeToMin(to);
    while (cur + 30 <= end) { slots.push(minToTime(cur)); cur += 30; }
  });
  return slots;
}

// GET /api/appointments/slots?doctorId=BS01&date=2026-06-22
router.get("/slots", (req, res) => {
  const { doctorId, date } = req.query;
  const doctor = db.listDoctors().find((d) => d.id === doctorId);
  if (!doctor) return res.status(404).json({ error: "Không tìm thấy bác sĩ." });
  if (!date) return res.status(400).json({ error: "Thiếu ngày khám." });
  const wd = weekdayVN(date);
  if (!doctor.days.includes(wd)) {
    return res.json({ workDay: false, weekday: wd, slots: [] });
  }
  const all = genSlots(doctor.hours);
  const taken = db.listAppointments()
    .filter((a) => a.doctorId === doctorId && a.date === date && a.status !== "Đã hủy")
    .map((a) => a.time);
  const slots = all.map((t) => ({ time: t, available: !taken.includes(t) }));
  res.json({ workDay: true, weekday: wd, slots });
});

// POST /api/appointments  (yêu cầu đăng nhập)
router.post("/", requireAuth, async (req, res) => {
  const { doctorId, clinicId, date, time, symptom, patientName, patientPhone } = req.body || {};
  if (!doctorId || !clinicId || !date || !time) {
    return res.status(400).json({ error: "Thiếu thông tin đặt lịch (bác sĩ, phòng khám, ngày, giờ)." });
  }
  const doctor = db.listDoctors().find((d) => d.id === doctorId);
  const clinic = db.listClinics().find((c) => c.id === clinicId);
  if (!doctor || !clinic) return res.status(404).json({ error: "Bác sĩ hoặc phòng khám không tồn tại." });

  const wd = weekdayVN(date);
  if (!doctor.days.includes(wd)) {
    return res.status(409).json({ error: `Bác sĩ không làm việc vào ${wd}. Lịch làm việc: ${doctor.days.join(", ")}.` });
  }

  // ---- TỰ ĐỘNG PHÁT HIỆN TRÙNG LỊCH ----
  const conflict = db.findConflict({ doctorId, date, time });
  if (conflict) {
    const all = genSlots(doctor.hours);
    const taken = db.listAppointments()
      .filter((a) => a.doctorId === doctorId && a.date === date && a.status !== "Đã hủy")
      .map((a) => a.time);
    const suggestions = all.filter((t) => !taken.includes(t)).slice(0, 6);
    return res.status(409).json({
      error: "Khung giờ này đã có người đặt trước.",
      suggestions,
    });
  }

  const user = db.findUserByEmail(req.user.email);
  const appt = db.createAppointment({
    userId: user.id,
    patientName: patientName || user.name,
    patientEmail: user.email,
    patientPhone: patientPhone || user.phone || "",
    doctorId, clinicId, date, time,
    symptom: symptom || "",
  });

  // ---- GỬI EMAIL XÁC NHẬN / NHẮC LỊCH (thật nếu đã cấu hình SMTP) ----
  const html = mailer.appointmentEmailHTML(appt, doctor, clinic);
  const mailResult = await mailer.sendMail({
    to: appt.patientEmail,
    subject: `Xác nhận lịch khám ${appt.id} - Đại Nam Care`,
    html,
  });
  if (mailResult.sent) db.markReminderSent(appt.id);

  res.status(201).json({ appointment: appt, email: mailResult });
});

// GET /api/appointments/mine — lịch sử đặt lịch của người dùng đang đăng nhập
router.get("/mine", requireAuth, (req, res) => {
  const user = db.findUserByEmail(req.user.email);
  const list = db.listAppointmentsByUser(user.id).map((a) => {
    const doctor = db.listDoctors().find((d) => d.id === a.doctorId);
    const clinic = db.listClinics().find((c) => c.id === a.clinicId);
    return { ...a, doctorName: doctor?.name, doctorSpecialty: doctor?.specialty, clinicName: clinic?.name, clinicAddress: clinic?.address };
  });
  res.json(list);
});

// DELETE /api/appointments/:id — bệnh nhân hủy lịch của chính mình (hoặc admin hủy bất kỳ)
router.delete("/:id", requireAuth, (req, res) => {
  const appt = db.listAppointments().find((a) => a.id === req.params.id);
  if (!appt) return res.status(404).json({ error: "Không tìm thấy lịch hẹn." });
  const user = db.findUserByEmail(req.user.email);
  if (req.user.role !== "admin" && appt.userId !== user.id) {
    return res.status(403).json({ error: "Bạn chỉ có thể hủy lịch hẹn của chính mình." });
  }
  db.updateAppointmentStatus(req.params.id, "Đã hủy");
  res.json({ ok: true });
});

module.exports = router;
