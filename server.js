require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");

const db = require("./db");
const mailer = require("./mailer");
const authRoutes = require("./routes/auth");
const dataRoutes = require("./routes/data");
const appointmentRoutes = require("./routes/appointments");
const adminRoutes = require("./routes/admin");

const app = express();
app.use(cors());
app.use(express.json());

// ---- API ----
app.use("/api/auth", authRoutes);
app.use("/api", dataRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/admin", adminRoutes);

app.get("/api/health", (req, res) => res.json({ ok: true, time: new Date().toISOString() }));

// ---- FRONTEND TĨNH ----
app.use(express.static(path.join(__dirname, "public")));

// ---- TẠO TÀI KHOẢN ADMIN MẶC ĐỊNH (nếu chưa có) ----
db.ensureAdminUser({
  name: process.env.ADMIN_NAME || "Quản trị viên",
  email: process.env.ADMIN_EMAIL || "admin@dainamcare.vn",
  password: process.env.ADMIN_PASSWORD || "Admin@123",
});

// ---- TÁC VỤ NHẮC LỊCH TỰ ĐỘNG ----
// Mỗi giờ quét 1 lần: lịch hẹn nào diễn ra vào NGÀY MAI mà chưa gửi email
// nhắc lịch thì gửi email nhắc tới patient_email.
async function reminderSweep() {
  const tomorrow = new Date(Date.now() + 24 * 3600 * 1000).toISOString().slice(0, 10);
  const due = db.listAppointments().filter(
    (a) => a.date === tomorrow && a.status === "Đã xác nhận" && !a.reminderSent
  );
  for (const appt of due) {
    const doctor = db.listDoctors().find((d) => d.id === appt.doctorId);
    const clinic = db.listClinics().find((c) => c.id === appt.clinicId);
    const html = mailer.appointmentEmailHTML(appt, doctor, clinic);
    const result = await mailer.sendMail({
      to: appt.patientEmail,
      subject: `🔔 Nhắc lịch khám ngày mai (${appt.date}) - Đại Nam Care`,
      html,
    });
    if (result.sent) db.markReminderSent(appt.id);
  }
  if (due.length) console.log(`⏰ Đã quét nhắc lịch: ${due.length} lịch hẹn cho ngày ${tomorrow}.`);
}
setInterval(reminderSweep, 60 * 60 * 1000); // mỗi 1 giờ
reminderSweep(); // chạy ngay khi khởi động để demo

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("==========================================================");
  console.log(`✅ Đại Nam Care đang chạy tại: http://localhost:${PORT}`);
  console.log(`   Dữ liệu lưu tại: ${db.DB_FILE}`);
  console.log(`   Gửi email thật : ${mailer.isConfigured ? "BẬT (đã cấu hình SMTP)" : "TẮT (xem README.md để bật)"}`);
  console.log("==========================================================");
});
