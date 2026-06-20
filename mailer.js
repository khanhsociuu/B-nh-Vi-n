/**
 * mailer.js
 * --------------------------------------------------------------------------
 * Gửi email nhắc lịch / xác nhận đặt lịch tới patient_email bằng SMTP thật
 * (thông qua thư viện nodemailer). Cấu hình ở file .env (SMTP_HOST,
 * SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM).
 *
 * Nếu CHƯA cấu hình SMTP (.env để trống) -> hệ thống KHÔNG báo lỗi, chỉ in
 * nội dung email ra console (chế độ "demo gửi email") để bạn vẫn test được
 * toàn bộ luồng mà không cần tài khoản email thật.
 * --------------------------------------------------------------------------
 */
const nodemailer = require("nodemailer");

const isConfigured = !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

let transporter = null;
if (isConfigured) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465, // 465 dùng SSL, 587 dùng STARTTLS
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
}

async function sendMail({ to, subject, html }) {
  if (!isConfigured) {
    console.log("──────────────────────────────────────────────");
    console.log("✉️  [CHƯA CẤU HÌNH SMTP] Email sẽ KHÔNG được gửi thật.");
    console.log("    Người nhận :", to);
    console.log("    Tiêu đề    :", subject);
    console.log("    Nội dung   :", html.replace(/<[^>]+>/g, " ").slice(0, 200), "...");
    console.log("    👉 Xem hướng dẫn cấu hình SMTP_* trong README.md để gửi email thật.");
    console.log("──────────────────────────────────────────────");
    return { sent: false, mode: "demo-log" };
  }
  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to, subject, html,
    });
    console.log(`✅ Đã gửi email thật tới ${to}`);
    return { sent: true, mode: "smtp" };
  } catch (err) {
    console.error("❌ Gửi email thất bại:", err.message);
    return { sent: false, mode: "error", error: err.message };
  }
}

function appointmentEmailHTML(appt, doctor, clinic) {
  return `
  <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;border:1px solid #e4dfd3;border-radius:12px;overflow:hidden;">
    <div style="background:#0F5C5C;color:#fff;padding:18px 22px;">
      <h2 style="margin:0;">Đại Nam Care</h2>
      <p style="margin:4px 0 0;font-size:13px;opacity:.9;">Xác nhận & nhắc lịch khám</p>
    </div>
    <div style="padding:22px;color:#16242B;">
      <p>Xin chào <b>${appt.patientName}</b>,</p>
      <p>Bạn đã đặt lịch khám thành công với thông tin sau:</p>
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        <tr><td style="padding:6px 0;color:#5B6B6B;">Mã lịch hẹn</td><td style="padding:6px 0;"><b>${appt.id}</b></td></tr>
        <tr><td style="padding:6px 0;color:#5B6B6B;">Bác sĩ</td><td style="padding:6px 0;">${doctor?.name || ""} (${doctor?.specialty || ""})</td></tr>
        <tr><td style="padding:6px 0;color:#5B6B6B;">Phòng khám</td><td style="padding:6px 0;">${clinic?.name || ""}</td></tr>
        <tr><td style="padding:6px 0;color:#5B6B6B;">Địa chỉ</td><td style="padding:6px 0;">${clinic?.address || ""}</td></tr>
        <tr><td style="padding:6px 0;color:#5B6B6B;">Ngày khám</td><td style="padding:6px 0;"><b>${appt.date}</b></td></tr>
        <tr><td style="padding:6px 0;color:#5B6B6B;">Giờ khám</td><td style="padding:6px 0;"><b>${appt.time}</b></td></tr>
        <tr><td style="padding:6px 0;color:#5B6B6B;">Triệu chứng</td><td style="padding:6px 0;">${appt.symptom || "—"}</td></tr>
      </table>
      <p style="margin-top:18px;">Vui lòng đến trước giờ hẹn 15 phút. Nếu cần đổi/hủy lịch, vào mục <b>Lịch sử đặt lịch</b> trên hệ thống.</p>
      <p style="color:#5B6B6B;font-size:12px;">Đây là email tự động, vui lòng không trả lời trực tiếp email này.</p>
    </div>
  </div>`;
}

module.exports = { sendMail, appointmentEmailHTML, isConfigured };
