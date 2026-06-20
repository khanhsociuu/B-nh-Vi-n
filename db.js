/**
 * db.js
 * --------------------------------------------------------------------------
 * Một lớp lưu trữ dữ liệu ĐƠN GIẢN dựa trên file JSON (data/db.json).
 * Vì sao dùng JSON file thay vì MySQL/MongoDB?
 *   - Không cần cài đặt thêm phần mềm cơ sở dữ liệu nào, chạy được ngay
 *     bằng "npm start" trên bất kỳ máy nào có Node.js.
 *   - Dữ liệu được ghi xuống ổ đĩa thật (data/db.json) -> tắt/mở lại server,
 *     hoặc tải lại trang, dữ liệu KHÔNG bị mất (khác với bản demo cũ).
 *   - Phù hợp quy mô đồ án môn học. Khi cần triển khai thật với nhiều người
 *     dùng đồng thời, bạn chỉ cần thay lớp này bằng MySQL/PostgreSQL/MongoDB,
 *     toàn bộ phần routes/ phía trên KHÔNG cần sửa vì chỉ gọi các hàm bên dưới.
 * --------------------------------------------------------------------------
 */
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");

const DB_FILE = path.join(__dirname, "data", "db.json");

/* ----------------------- DỮ LIỆU MẪU BAN ĐẦU (SEED) ---------------------- */
function seedData() {
  return {
    users: [], // sẽ được thêm tài khoản admin lúc khởi động (xem server.js)
    clinics: [
      {id:"CL01",name:"Phòng khám Đa khoa Đại Nam - Cầu Giấy",address:"Số 12 Xuân Thủy, Cầu Giấy, Hà Nội",district:"Cầu Giấy",phone:"024 3795 1101",hours:"T2-T7: 07:30-17:30",specialties:["Nội tổng quát","Tim mạch","Tai Mũi Họng","Da liễu","Tâm lý - Tâm thần"]},
      {id:"CL02",name:"Phòng khám Đa khoa Đại Nam - Ba Đình",address:"Số 88 Đội Cấn, Ba Đình, Hà Nội",district:"Ba Đình",phone:"024 3795 1102",hours:"T2-CN: 07:00-20:00",specialties:["Nhi khoa","Sản phụ khoa","Mắt","Tai Mũi Họng"]},
      {id:"CL03",name:"Phòng khám Đa khoa Đại Nam - Đống Đa",address:"Số 45 Tây Sơn, Đống Đa, Hà Nội",district:"Đống Đa",phone:"024 3795 1103",hours:"T2-T7: 08:00-17:00",specialties:["Cơ xương khớp","Tiêu hóa","Thần kinh","Nội tổng quát"]},
      {id:"CL04",name:"Phòng khám Đa khoa Đại Nam - Thanh Xuân",address:"Số 167 Nguyễn Trãi, Thanh Xuân, Hà Nội",district:"Thanh Xuân",phone:"024 3795 1104",hours:"T2-T7: 07:30-18:00",specialties:["Răng Hàm Mặt","Da liễu","Ung bướu","Tim mạch"]},
      {id:"CL05",name:"Phòng khám Đa khoa Đại Nam - Hà Đông",address:"Số 219 Quang Trung, Hà Đông, Hà Nội",district:"Hà Đông",phone:"024 3795 1105",hours:"T2-CN: 07:30-19:00",specialties:["Sản phụ khoa","Nhi khoa","Nội tổng quát","Tiêu hóa"]},
    ],
    doctors: [
      {id:"BS01",name:"PGS.TS.BS Nguyễn Văn An",gender:"Nam",specialty:"Tim mạch",clinic:"CL01",exp:22,rating:4.9,days:["T2","T3","T5","T7"],hours:"08:00-11:30, 13:30-16:30",phone:"0901111001",bio:"Nguyên trưởng khoa Tim mạch một bệnh viện tuyến trung ương, chuyên sâu can thiệp mạch vành và tăng huyết áp."},
      {id:"BS02",name:"ThS.BS Trần Thị Bích",gender:"Nữ",specialty:"Nội tổng quát",clinic:"CL01",exp:12,rating:4.7,days:["T2","T4","T6","T7"],hours:"07:30-11:30, 13:30-17:00",phone:"0901111002",bio:"Khám và điều trị bệnh lý nội khoa thường gặp, theo dõi bệnh mạn tính như tiểu đường, mỡ máu."},
      {id:"BS03",name:"BS.CKI Lê Hoàng Nam",gender:"Nam",specialty:"Tai Mũi Họng",clinic:"CL01",exp:9,rating:4.6,days:["T2","T3","T4","T5","T6"],hours:"08:00-11:00, 14:00-17:00",phone:"0901111003",bio:"Khám và xử trí viêm mũi xoang, viêm họng, viêm tai giữa cho cả người lớn và trẻ em."},
      {id:"BS04",name:"BS.CKII Phạm Thu Hà",gender:"Nữ",specialty:"Da liễu",clinic:"CL01",exp:15,rating:4.8,days:["T3","T5","T7","CN"],hours:"09:00-12:00, 14:00-17:30",phone:"0901111004",bio:"Chuyên điều trị mụn, viêm da cơ địa, nám da và các bệnh lý da liễu mạn tính."},
      {id:"BS05",name:"ThS.BS Đỗ Minh Khuê",gender:"Nữ",specialty:"Tâm lý - Tâm thần",clinic:"CL01",exp:10,rating:4.7,days:["T2","T4","T6"],hours:"13:00-17:00",phone:"0901111005",bio:"Tư vấn và trị liệu tâm lý, hỗ trợ rối loạn lo âu, trầm cảm và stress."},
      {id:"BS06",name:"BS.CKI Vũ Thị Lan",gender:"Nữ",specialty:"Sản phụ khoa",clinic:"CL02",exp:14,rating:4.8,days:["T2","T3","T4","T5","T6","T7"],hours:"07:30-11:30, 13:30-17:30",phone:"0901111006",bio:"Khám thai định kỳ, siêu âm sản khoa, tư vấn kế hoạch hóa gia đình."},
      {id:"BS07",name:"ThS.BS Hoàng Văn Đức",gender:"Nam",specialty:"Nhi khoa",clinic:"CL02",exp:11,rating:4.9,days:["T2","T3","T4","T5","T6","T7","CN"],hours:"08:00-12:00, 14:00-19:30",phone:"0901111007",bio:"Khám và điều trị bệnh hô hấp, tiêu hóa, dinh dưỡng cho trẻ từ sơ sinh đến 15 tuổi."},
      {id:"BS08",name:"BS.CKI Ngô Thị Mai",gender:"Nữ",specialty:"Mắt",clinic:"CL02",exp:8,rating:4.6,days:["T2","T4","T6","T7"],hours:"08:30-11:30, 14:00-17:00",phone:"0901111008",bio:"Khám khúc xạ, đo thị lực, tầm soát các bệnh lý về mắt thường gặp."},
      {id:"BS09",name:"BS.CKII Bùi Văn Sơn",gender:"Nam",specialty:"Tai Mũi Họng",clinic:"CL02",exp:17,rating:4.8,days:["T3","T5","T7","CN"],hours:"09:00-12:00, 14:30-18:30",phone:"0901111009",bio:"Chuyên sâu nội soi tai mũi họng, phẫu thuật nội soi mũi xoang."},
      {id:"BS10",name:"PGS.TS.BS Trịnh Quốc Bảo",gender:"Nam",specialty:"Cơ xương khớp",clinic:"CL03",exp:20,rating:4.9,days:["T2","T3","T5","T7"],hours:"08:00-11:30, 13:30-17:00",phone:"0901111010",bio:"Chuyên điều trị thoái hóa khớp, thoát vị đĩa đệm, loãng xương."},
      {id:"BS11",name:"ThS.BS Lý Thị Hồng",gender:"Nữ",specialty:"Tiêu hóa",clinic:"CL03",exp:13,rating:4.7,days:["T2","T4","T6","CN"],hours:"07:30-11:30, 14:00-17:30",phone:"0901111011",bio:"Nội soi dạ dày - đại tràng, điều trị viêm loét dạ dày, trào ngược dạ dày thực quản."},
      {id:"BS12",name:"BS.CKI Phan Đình Khoa",gender:"Nam",specialty:"Thần kinh",clinic:"CL03",exp:10,rating:4.6,days:["T3","T4","T5","T7"],hours:"08:00-12:00, 13:30-16:30",phone:"0901111012",bio:"Khám đau đầu, mất ngủ, rối loạn tiền đình, tai biến mạch máu não."},
      {id:"BS13",name:"ThS.BS Đặng Thị Quỳnh",gender:"Nữ",specialty:"Nội tổng quát",clinic:"CL03",exp:9,rating:4.5,days:["T2","T3","T4","T5","T6"],hours:"13:30-17:30",phone:"0901111013",bio:"Khám sức khỏe tổng quát định kỳ, tư vấn dinh dưỡng và lối sống."},
      {id:"BS14",name:"BS.CKII Mai Xuân Thắng",gender:"Nam",specialty:"Răng Hàm Mặt",clinic:"CL04",exp:18,rating:4.8,days:["T2","T3","T4","T5","T6","T7"],hours:"08:00-12:00, 13:30-18:00",phone:"0901111014",bio:"Niềng răng, cấy ghép implant, điều trị tủy và nha chu."},
      {id:"BS15",name:"BS.CKI Cao Thị Yến",gender:"Nữ",specialty:"Da liễu",clinic:"CL04",exp:7,rating:4.6,days:["T2","T4","T6","T7","CN"],hours:"09:00-12:00, 14:00-17:30",phone:"0901111015",bio:"Điều trị mụn trứng cá, sẹo rỗ, lão hóa da bằng công nghệ laser."},
      {id:"BS16",name:"PGS.TS.BS Đinh Văn Phúc",gender:"Nam",specialty:"Ung bướu",clinic:"CL04",exp:25,rating:5.0,days:["T3","T5","T7"],hours:"08:00-11:00, 14:00-17:00",phone:"0901111016",bio:"Tầm soát và điều trị ung thư vú, ung thư đại trực tràng, ung thư phổi."},
      {id:"BS17",name:"ThS.BS Tạ Bích Ngọc",gender:"Nữ",specialty:"Tim mạch",clinic:"CL04",exp:11,rating:4.7,days:["T2","T3","T5","T6"],hours:"13:30-17:00",phone:"0901111017",bio:"Khám tim mạch, đo điện tim, siêu âm tim, tư vấn phòng ngừa đột quỵ."},
      {id:"BS18",name:"BS.CKI Hồ Minh Tuấn",gender:"Nam",specialty:"Sản phụ khoa",clinic:"CL05",exp:12,rating:4.7,days:["T2","T3","T4","T5","T6","T7"],hours:"07:30-11:30, 13:30-17:30",phone:"0901111018",bio:"Khám phụ khoa, siêu âm thai, tư vấn tiền sản và hậu sản."},
      {id:"BS19",name:"ThS.BS Nguyễn Thị Thảo",gender:"Nữ",specialty:"Nhi khoa",clinic:"CL05",exp:8,rating:4.6,days:["T2","T3","T4","T5","T6","T7","CN"],hours:"08:00-12:00, 14:00-19:00",phone:"0901111019",bio:"Tiêm chủng, khám sức khỏe định kỳ và tư vấn dinh dưỡng cho trẻ nhỏ."},
      {id:"BS20",name:"BS.CKII Vương Đức Long",gender:"Nam",specialty:"Tiêu hóa",clinic:"CL05",exp:16,rating:4.8,days:["T2","T4","T5","T7"],hours:"08:00-11:30, 14:00-17:00",phone:"0901111020",bio:"Nội soi tiêu hóa không đau, điều trị bệnh gan mật và đại tràng."},
    ],
    appointments: [],
    nextApptNum: 1,
  };
}

/* --------------------------- ĐỌC / GHI FILE ------------------------------ */
function ensureDbFile() {
  if (!fs.existsSync(path.dirname(DB_FILE))) fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(seedData(), null, 2), "utf8");
  }
}
function readDB() {
  ensureDbFile();
  return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
}
// Ghi nối tiếp (tránh ghi đè chồng nhau khi có nhiều request cùng lúc)
let writeQueue = Promise.resolve();
function writeDB(db) {
  writeQueue = writeQueue.then(
    () => fs.promises.writeFile(DB_FILE, JSON.stringify(db, null, 2), "utf8")
  );
  return writeQueue;
}

/* ------------------------------ USERS ------------------------------------ */
function findUserByEmail(email) {
  const db = readDB();
  return db.users.find((u) => u.email.toLowerCase() === String(email).toLowerCase());
}
function createUser({ name, email, password, role = "patient", phone = "" }) {
  const db = readDB();
  if (db.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    throw new Error("EMAIL_EXISTS");
  }
  const user = {
    id: "U" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    name,
    email,
    phone,
    role,
    passwordHash: bcrypt.hashSync(password, 10),
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  writeDB(db);
  return user;
}
function ensureAdminUser({ name, email, password }) {
  const existing = findUserByEmail(email);
  if (existing) return existing;
  return createUser({ name, email, password, role: "admin" });
}
function verifyPassword(user, password) {
  return bcrypt.compareSync(password, user.passwordHash);
}
function listUsers() {
  return readDB().users.map(({ passwordHash, ...rest }) => rest);
}
function deleteUser(id) {
  const db = readDB();
  db.users = db.users.filter((u) => u.id !== id);
  return writeDB(db);
}

/* ----------------------------- CLINICS / DOCTORS -------------------------- */
function listClinics() { return readDB().clinics; }
function deleteClinic(id) {
  const db = readDB();
  db.clinics = db.clinics.filter((c) => c.id !== id);
  return writeDB(db);
}
function listDoctors() { return readDB().doctors; }
function deleteDoctor(id) {
  const db = readDB();
  db.doctors = db.doctors.filter((d) => d.id !== id);
  return writeDB(db);
}

/* ----------------------------- APPOINTMENTS -------------------------------- */
function listAppointments() { return readDB().appointments; }
function listAppointmentsByUser(userId) {
  return readDB().appointments.filter((a) => a.userId === userId)
    .sort((a, b) => (a.date + a.time < b.date + b.time ? 1 : -1));
}
function findConflict({ doctorId, date, time, excludeId = null }) {
  const db = readDB();
  return db.appointments.find(
    (a) => a.doctorId === doctorId && a.date === date && a.time === time &&
      a.status !== "Đã hủy" && a.id !== excludeId
  );
}
function createAppointment(data) {
  const db = readDB();
  const num = db.nextApptNum || db.appointments.length + 1;
  const id = "AP" + String(num).padStart(4, "0");
  db.nextApptNum = num + 1;
  const appt = {
    id,
    status: "Đã xác nhận",
    reminderSent: false,
    createdAt: new Date().toISOString(),
    ...data,
  };
  db.appointments.push(appt);
  writeDB(db);
  return appt;
}
function updateAppointmentStatus(id, status) {
  const db = readDB();
  const a = db.appointments.find((x) => x.id === id);
  if (!a) return null;
  a.status = status;
  writeDB(db);
  return a;
}
function deleteAppointment(id) {
  const db = readDB();
  db.appointments = db.appointments.filter((a) => a.id !== id);
  return writeDB(db);
}
function markReminderSent(id) {
  const db = readDB();
  const a = db.appointments.find((x) => x.id === id);
  if (a) { a.reminderSent = true; writeDB(db); }
}

module.exports = {
  DB_FILE, readDB, writeDB,
  findUserByEmail, createUser, ensureAdminUser, verifyPassword, listUsers, deleteUser,
  listClinics, deleteClinic, listDoctors, deleteDoctor,
  listAppointments, listAppointmentsByUser, findConflict, createAppointment,
  updateAppointmentStatus, deleteAppointment, markReminderSent,
};
