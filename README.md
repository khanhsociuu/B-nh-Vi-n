# Đại Nam Care — Hệ thống đặt lịch khám sức khỏe online (Full-stack)

Đây là bản **đầy đủ, có server thật**, khác với bản demo cũ:

| | Bản demo cũ (1 file HTML) | Bản này (full-stack) |
|---|---|---|
| Dữ liệu | Mất khi tải lại trang | **Lưu thật** vào file `data/db.json`, mở lại vẫn còn |
| Đăng nhập | Không bắt buộc | **Bắt buộc đăng nhập/đăng ký mới đặt được lịch** |
| Lịch sử đặt lịch | Không có | **Có trang "Lịch sử đặt lịch"** riêng cho từng tài khoản |
| Gửi email | Giả lập (chỉ hiện thông báo) | **Gửi email thật** qua SMTP (nếu bạn cấu hình) |
| Kiến trúc | Chỉ có giao diện (frontend) | Có **server backend** (Node.js + Express) xử lý dữ liệu |

---

## 1. CHUẨN BỊ — Cài Node.js (chỉ làm 1 lần)

1. Vào trang **https://nodejs.org**
2. Tải bản **LTS** (bản khuyến nghị) phù hợp với máy bạn (Windows / macOS / Linux)
3. Cài đặt như phần mềm bình thường (Next → Next → Finish)
4. Mở **Terminal** (macOS/Linux) hoặc **Command Prompt / PowerShell** (Windows), gõ:
   ```
   node -v
   npm -v
   ```
   Nếu hiện ra số phiên bản (ví dụ `v20.11.0`) là đã cài thành công.

---

## 2. GIẢI NÉN VÀ CÀI ĐẶT PROJECT

1. Giải nén file `dai-nam-care-app.zip` ra một thư mục bất kỳ, ví dụ: `Desktop/dai-nam-care-app`
2. Mở Terminal/Command Prompt, di chuyển vào đúng thư mục đó. Ví dụ trên Windows:
   ```
   cd Desktop\dai-nam-care-app
   ```
   Trên macOS/Linux:
   ```
   cd ~/Desktop/dai-nam-care-app
   ```
3. Cài các thư viện cần thiết (chỉ cần làm 1 lần, máy cần có internet):
   ```
   npm install
   ```
   Lệnh này sẽ tải về thư mục `node_modules` (chứa Express, bcrypt, JWT, nodemailer...). Đợi vài chục giây tới khi thấy chữ `added X packages`.

---

## 3. CẤU HÌNH (file `.env`)

1. Trong thư mục project, **sao chép** file `.env.example` thành file mới tên `.env`
   - Windows (Command Prompt): `copy .env.example .env`
   - macOS/Linux: `cp .env.example .env`
2. Mở file `.env` vừa tạo bằng Notepad/VS Code, bạn sẽ thấy:
   ```
   PORT=3000
   JWT_SECRET=doi-chuoi-bi-mat-nay-thanh-mot-chuoi-rat-kho-doan-cua-rieng-ban
   ADMIN_EMAIL=admin@dainamcare.vn
   ADMIN_PASSWORD=Admin@123
   ADMIN_NAME=Quan tri vien
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-16-char-app-password
   SMTP_FROM="Đại Nam Care <your-email@gmail.com>"
   ```
3. **Đổi `JWT_SECRET`** thành một chuỗi ký tự bất kỳ do bạn tự nghĩ ra (càng dài càng khó đoán càng tốt). Đây là "chìa khóa" để hệ thống mã hóa phiên đăng nhập.
4. **Đổi `ADMIN_EMAIL` / `ADMIN_PASSWORD`** nếu muốn dùng tài khoản quản trị khác (mặc định là `admin@dainamcare.vn` / `Admin@123`).
5. Phần `SMTP_*` dùng để **gửi email thật** — xem hướng dẫn chi tiết ở Mục 5 bên dưới. Nếu bạn **chưa cần gửi email thật ngay**, có thể bỏ qua bước này — cứ để nguyên hoặc xóa trống các dòng `SMTP_USER` và `SMTP_PASS`, hệ thống vẫn chạy bình thường, chỉ là email sẽ được **ghi ra màn hình terminal** thay vì gửi thật.

---

## 4. CHẠY ỨNG DỤNG

Trong Terminal, tại đúng thư mục project, gõ:
```
npm start
```
Nếu thành công, bạn sẽ thấy:
```
✅ Đại Nam Care đang chạy tại: http://localhost:3000
```
→ Mở trình duyệt (Chrome/Edge/Firefox), truy cập địa chỉ: **http://localhost:3000**

Để **dừng server**, quay lại Terminal và nhấn `Ctrl + C`.

> 💡 Mỗi lần muốn chạy lại ứng dụng (sau khi tắt máy/đóng terminal), bạn chỉ cần mở Terminal, `cd` vào đúng thư mục, rồi gõ `npm start` — **không cần** `npm install` lại (trừ khi bạn xóa thư mục `node_modules`).

---

## 5. (Tùy chọn) BẬT GỬI EMAIL THẬT bằng Gmail

Nếu muốn hệ thống **gửi email thật** tới `patient_email` mỗi khi đặt lịch/nhắc lịch:

1. Dùng một tài khoản Gmail bất kỳ của bạn.
2. Bật **xác minh 2 bước (2-Step Verification)** cho tài khoản đó tại: `myaccount.google.com/security`
3. Sau khi bật 2-Step Verification, vào: `myaccount.google.com/apppasswords`
4. Tạo một **App Password** mới (chọn ứng dụng "Mail", thiết bị "Other" rồi đặt tên tùy ý, ví dụ "DaiNamCare")
5. Google sẽ cho bạn một mã gồm **16 ký tự** (dạng `abcd efgh ijkl mnop`) — đây không phải mật khẩu Gmail thường, mà là mật khẩu ứng dụng riêng.
6. Mở file `.env`, điền:
   ```
   SMTP_USER=tên-email-của-bạn@gmail.com
   SMTP_PASS=abcdefghijklmnop     (16 ký tự, bỏ dấu cách)
   SMTP_FROM="Đại Nam Care <tên-email-của-bạn@gmail.com>"
   ```
7. Lưu file, chạy lại `npm start`. Nếu dòng log hiện:
   ```
   Gửi email thật : BẬT (đã cấu hình SMTP)
   ```
   → là đã sẵn sàng gửi email thật.

> Nếu không dùng Gmail, bạn có thể dùng SMTP của bất kỳ nhà cung cấp nào khác (Outlook, SendGrid, Mailgun, hosting riêng...) — chỉ cần đổi `SMTP_HOST`, `SMTP_PORT` cho đúng theo nhà cung cấp đó.

---

## 6. CÁCH SỬ DỤNG HỆ THỐNG

1. **Đăng ký tài khoản**: vào tab "Đăng nhập" → điền form bên phải "Đăng ký tài khoản bệnh nhân"
2. **Đặt lịch khám**: bắt buộc phải đăng nhập trước. Sau khi đăng nhập, vào tab "Đặt lịch khám" → làm theo 4 bước (chọn phòng khám → chọn chuyên khoa/bác sĩ → chọn ngày giờ → xác nhận)
3. **Xem lịch sử đặt lịch**: tab "Lịch sử đặt lịch" (chỉ hiện khi đã đăng nhập) — có thể hủy lịch tại đây
4. **Tài khoản Quản trị viên (Admin)**: đăng nhập bằng email/mật khẩu admin đã cấu hình trong `.env` (mặc định `admin@dainamcare.vn` / `Admin@123`) → vào tab "Tài khoản" → bấm "Vào trang Quản trị" → có thể xóa trực tiếp lịch hẹn, bác sĩ, phòng khám, tài khoản người dùng

---

## 7. DỮ LIỆU LƯU Ở ĐÂU? LÀM SAO BACKUP / RESET?

- Toàn bộ dữ liệu (tài khoản, lịch hẹn, danh sách bác sĩ/phòng khám hiện tại) được lưu trong file:
  ```
  data/db.json
  ```
- File này **tự động được tạo ra** khi bạn chạy `npm start` lần đầu tiên (với dữ liệu mẫu có sẵn).
- **Backup**: chỉ cần copy file `data/db.json` ra nơi khác.
- **Reset về dữ liệu mẫu ban đầu**: tắt server, **xóa file `data/db.json`**, chạy lại `npm start` — hệ thống sẽ tự tạo lại dữ liệu mẫu.

---

## 8. CẤU TRÚC THƯ MỤC PROJECT (để bạn viết báo cáo / hiểu kiến trúc)

```
dai-nam-care-app/
├── server.js              # Điểm khởi động server, ghép các route lại
├── db.js                  # Lớp lưu trữ dữ liệu (đọc/ghi file data/db.json)
├── mailer.js               # Gửi email qua SMTP (nodemailer)
├── constants.js            # Dữ liệu tham chiếu tĩnh (chuyên khoa, giá, cẩm nang...)
├── middleware/
│   └── auth.js             # Kiểm tra đăng nhập (JWT), kiểm tra quyền admin
├── routes/
│   ├── auth.js              # API: đăng ký, đăng nhập, lấy thông tin tài khoản
│   ├── data.js               # API: danh sách phòng khám, bác sĩ, gói khám, cẩm nang
│   ├── appointments.js       # API: xem khung giờ trống, đặt lịch, lịch sử, hủy lịch
│   └── admin.js               # API: các thao tác xóa dữ liệu (chỉ admin)
├── public/                  # Giao diện (frontend)
│   ├── index.html
│   ├── styles.css
│   └── app.js                # Gọi các API ở trên bằng fetch()
├── data/
│   └── db.json               # Dữ liệu thật (tự tạo khi chạy lần đầu)
├── .env.example              # Mẫu file cấu hình — copy thành .env và chỉnh sửa
└── package.json
```

**Luồng hoạt động (đúng yêu cầu đề bài "Đặt lịch hẹn khám sức khỏe online"):**
1. Người dùng đăng ký/đăng nhập (`routes/auth.js`)
2. Chọn phòng khám gần nhà theo khoảng cách mô phỏng (`/api/clinics`, `/api/meta`)
3. Chọn chuyên khoa + bác sĩ phù hợp triệu chứng (`/api/doctors`)
4. Chọn khung giờ — server kiểm tra slot trống theo thời gian thực (`/api/appointments/slots`)
5. Đặt lịch — server **tự động phát hiện trùng lịch**, nếu trùng thì trả về danh sách khung giờ thay thế; nếu không trùng thì lưu lịch hẹn (`POST /api/appointments`)
6. Gửi email xác nhận/nhắc lịch tới `patient_email` (`mailer.js`) — chạy cron 1 giờ/lần kiểm tra lịch hẹn ngày mai để nhắc

---

## 9. CÁC LỖI THƯỜNG GẶP

| Lỗi | Nguyên nhân & Cách khắc phục |
|---|---|
| `'node' is not recognized...` | Chưa cài Node.js hoặc cần khởi động lại Terminal sau khi cài |
| `Error: listen EADDRINUSE: address already in use :::3000` | Cổng 3000 đang được dùng bởi chương trình khác. Mở file `.env`, đổi `PORT=3000` thành `PORT=3001`, chạy lại, rồi truy cập `http://localhost:3001` |
| Trang web báo "Không kết nối được tới server API" | Quên chạy `npm start`, hoặc bạn đang mở file `index.html` trực tiếp bằng trình duyệt thay vì truy cập qua `http://localhost:3000`. **Phải chạy qua server**, không thể mở file HTML trực tiếp như bản demo cũ |
| Đặt lịch xong không thấy email | Bạn chưa cấu hình `SMTP_USER`/`SMTP_PASS` ở Mục 5 — xem log trong Terminal, hệ thống vẫn in nội dung email ra đó để bạn kiểm tra luồng hoạt động |
| `npm install` báo lỗi | Kiểm tra kết nối Internet; thử xóa thư mục `node_modules` và file `package-lock.json` rồi chạy lại `npm install` |

---

## 10. GHI CHÚ CHO BÁO CÁO ĐỒ ÁN

- Dữ liệu mẫu (5 phòng khám, 20 bác sĩ) tương ứng với yêu cầu "các file dữ liệu csv" trong đề bài gốc — được nạp sẵn vào `data/db.json` khi khởi động lần đầu (xem hàm `seedData()` trong `db.js`).
- Lớp lưu trữ hiện dùng **file JSON** để đơn giản hóa việc triển khai (không cần cài thêm phần mềm CSDL). Nếu cần mở rộng cho nhiều người dùng truy cập đồng thời trong môi trường thật, có thể thay `db.js` bằng kết nối tới MySQL/PostgreSQL/MongoDB — các phần `routes/` khác **không cần sửa đổi** vì chỉ gọi các hàm trong `db.js`.
- Mật khẩu người dùng được băm (hash) bằng `bcryptjs`, **không lưu mật khẩu gốc**.
- Phiên đăng nhập dùng **JWT (JSON Web Token)**, hết hạn sau 7 ngày.
