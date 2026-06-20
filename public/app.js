/* ==========================================================================
   ĐẠI NAM CARE — FRONTEND (gọi API thật từ server.js, KHÔNG còn là demo)
   - Toàn bộ dữ liệu lấy từ /api/...
   - Đăng nhập bắt buộc trước khi đặt lịch (JWT lưu ở localStorage)
   - Có trang "Lịch sử đặt lịch"
========================================================================== */

let TOKEN = localStorage.getItem("dnc_token") || null;
let CURRENT_USER = JSON.parse(localStorage.getItem("dnc_user") || "null");

let META = { specialties: [], districts: [], distMatrix: {}, symptomMap: [], consultFee: [] };
let CLINICS = [], DOCTORS = [], PACKAGES = [], HANDBOOK = { diseases: [], vaxChild: [], vaxAdult: [] };

let state = {
  tab: "home",
  booking: { district: "Cầu Giấy", clinicId: null, specialty: null, doctorId: null, date: "", time: null, symptom: "" },
  loginMsg: "",
};

const TABS_BASE = [["home","Trang chủ"],["booking","Đặt lịch khám"],["doctors","Bác sĩ"],["clinics","Phòng khám"],["handbook","Cẩm nang sức khỏe"],["pricing","Bảng giá & Gói khám"]];

/* ----------------------------- API HELPER -------------------------------- */
async function api(path, opts = {}) {
  const headers = { "Content-Type": "application/json", ...(opts.headers || {}) };
  if (TOKEN) headers["Authorization"] = "Bearer " + TOKEN;
  const res = await fetch("/api" + path, {
    method: opts.method || "GET",
    headers,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  let data = {};
  try { data = await res.json(); } catch (e) {}
  if (!res.ok) {
    const err = new Error(data.error || "Đã xảy ra lỗi, vui lòng thử lại.");
    err.payload = data;
    err.status = res.status;
    throw err;
  }
  return data;
}

function setSession(token, user) {
  TOKEN = token; CURRENT_USER = user;
  if (token) { localStorage.setItem("dnc_token", token); localStorage.setItem("dnc_user", JSON.stringify(user)); }
  else { localStorage.removeItem("dnc_token"); localStorage.removeItem("dnc_user"); }
}

function fmtVND(n){return n.toLocaleString("vi-VN")+" đ";}
function toast(msg, isErr){
  const wrap=document.getElementById("toastWrap");
  const el=document.createElement("div");
  el.className="toast"+(isErr?" err":""); el.textContent=msg;
  wrap.appendChild(el);
  setTimeout(()=>el.remove(),4500);
}
function clinicById(id){return CLINICS.find(c=>c.id===id);}
function doctorById(id){return DOCTORS.find(d=>d.id===id);}
function weekdayVN(dateStr){
  if(!dateStr)return null;
  const d=new Date(dateStr+"T00:00:00");
  const map=["CN","T2","T3","T4","T5","T6","T7"];
  return map[d.getDay()];
}
function initials(name){
  const parts=name.replace(/^(PGS\.|TS\.|ThS\.|BS\.|CKI|CKII|BS|\.)/g,"").trim().split(" ");
  return parts[parts.length-1] ? parts[parts.length-1][0] : "B";
}
function avatarColor(seed){
  const colors=["#0F5C5C","#C99A4A","#FF6B52","#3E7CB1","#7A5C8E","#1E8A5F"];
  let h=0; for(const c of seed) h+=c.charCodeAt(0);
  return colors[h%colors.length];
}
function normVN(s){ return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d"); }
function matchSymptom(text){
  const n=normVN(text);
  return META.symptomMap.find(([k])=>n.includes(normVN(k)));
}

/* ------------------------------- BOOTSTRAP -------------------------------- */
async function bootstrap(){
  try{
    const [meta, clinics, doctors, packages, handbook] = await Promise.all([
      api("/meta"), api("/clinics"), api("/doctors"), api("/packages"), api("/handbook"),
    ]);
    META=meta; CLINICS=clinics; DOCTORS=doctors; PACKAGES=packages; HANDBOOK=handbook;
  }catch(e){
    document.getElementById("app").innerHTML = `<div class="container" style="padding:80px 0;"><div class="alert err">❌ Không kết nối được tới server API. Hãy chắc chắn bạn đã chạy lệnh <code>npm start</code> và server đang hoạt động tại đúng địa chỉ này.<br><br>Chi tiết lỗi: ${e.message}</div></div>`;
    return;
  }
  if (TOKEN) {
    try { const r = await api("/auth/me"); CURRENT_USER = r.user; }
    catch (e) { setSession(null, null); }
  }
  render();
}

/* ------------------------------- NAV / TAB -------------------------------- */
function tabList(){
  const t=[...TABS_BASE];
  if(CURRENT_USER) t.push(["history","Lịch sử đặt lịch"]);
  t.push(["account", CURRENT_USER ? "Tài khoản" : "Đăng nhập"]);
  return t;
}
function buildNav(){
  document.getElementById("tabsNav").innerHTML = tabList().map(([id,label])=>`<button data-tab="${id}" onclick="goTab('${id}')">${label}</button>`).join("");
}
function goTab(id){
  if((id==="booking"||id==="history") && !CURRENT_USER){
    state.loginMsg = id==="booking" ? "Bạn cần đăng nhập để đặt lịch khám." : "Bạn cần đăng nhập để xem lịch sử đặt lịch.";
    toast(state.loginMsg);
    id="account";
  }
  if(id==="admin" && !(CURRENT_USER && CURRENT_USER.role==="admin")){toast("Bạn cần quyền Quản trị viên.");id="account";}
  state.tab=id;
  render();
  window.scrollTo({top:0,behavior:"smooth"});
}
function renderWhoBadge(){
  const el=document.getElementById("whoBadge");
  el.innerHTML = CURRENT_USER ? `<span class="who-badge">${CURRENT_USER.role==="admin"?"🛡️":"🙂"} ${CURRENT_USER.name}</span>` : "";
}
function render(){
  buildNav();
  document.querySelectorAll("nav.tabs button").forEach(b=>b.classList.toggle("active",b.dataset.tab===state.tab));
  renderWhoBadge();
  const app=document.getElementById("app");
  const fns={home:renderHome,booking:renderBooking,doctors:renderDoctors,clinics:renderClinics,handbook:renderHandbook,pricing:renderPricing,account:renderAccount,history:renderHistory,admin:renderAdmin};
  app.innerHTML=`<div class="section active" id="sec">${(fns[state.tab]||renderHome)()}</div>`;
  afterRenderHooks();
}

/* ---------------------------------- HOME ----------------------------------- */
function renderHome(){
  return `
  <div class="container hero">
    <div class="hero-grid">
      <div class="hero-copy">
        <div class="eyebrow">Đặt lịch khám sức khỏe online</div>
        <h1>Chọn phòng khám gần nhà,<br>gặp đúng bác sĩ chuyên khoa.</h1>
        <p class="lead">Đại Nam Care giúp bạn tìm phòng khám thuận tiện, chọn chuyên khoa và bác sĩ phù hợp với triệu chứng, đặt lịch theo khung giờ mong muốn — hệ thống tự động phát hiện trùng lịch và đề xuất khung giờ thay thế.</p>
        <div class="hero-actions">
          <button class="btn btn-primary" onclick="goTab('booking')">Đặt lịch khám →</button>
          <button class="btn btn-line" onclick="goTab('doctors')">Xem danh sách bác sĩ</button>
        </div>
        <div class="hero-stats">
          <div class="stat"><b>${CLINICS.length}</b><span>Phòng khám tại Hà Nội</span></div>
          <div class="stat"><b>${DOCTORS.length}</b><span>Bác sĩ chuyên khoa</span></div>
          <div class="stat"><b>${META.specialties.length}</b><span>Chuyên khoa khám</span></div>
          <div class="stat"><b>${PACKAGES.length}</b><span>Gói dịch vụ khám</span></div>
        </div>
      </div>
      <div class="hero-card">
        <div class="eyebrow" style="margin-bottom:10px;">Quy trình đặt lịch — 5 bước</div>
        <div class="step-row"><div class="step-num">1</div><div><h4>Đăng nhập / Đăng ký</h4><p>Cần có tài khoản để theo dõi lịch sử đặt lịch</p></div></div>
        <div class="step-row"><div class="step-num">2</div><div><h4>Chọn phòng khám gần nhà</h4><p>Dựa trên khoảng cách mô phỏng từ khu vực bạn ở</p></div></div>
        <div class="step-row"><div class="step-num">3</div><div><h4>Chọn chuyên khoa + bác sĩ</h4><p>Gợi ý theo triệu chứng bạn mô tả</p></div></div>
        <div class="step-row"><div class="step-num">4</div><div><h4>Chọn ngày & khung giờ</h4><p>Hệ thống tự kiểm tra trùng lịch theo thời gian thực</p></div></div>
        <div class="step-row"><div class="step-num">5</div><div><h4>Xác nhận & nhận email nhắc lịch</h4><p>Email thật được gửi tới hộp thư của bạn</p></div></div>
      </div>
    </div>
    <div class="feature-grid">
      <div class="feature-card"><span class="ic">📍</span><h4>Phòng khám gần nhà</h4><p>Sắp xếp theo khoảng cách mô phỏng để bạn chọn nơi gần và thuận tiện nhất.</p></div>
      <div class="feature-card"><span class="ic">🩺</span><h4>Đúng chuyên khoa</h4><p>Gợi ý chuyên khoa và bác sĩ phù hợp dựa trên triệu chứng bạn nhập vào.</p></div>
      <div class="feature-card"><span class="ic">📖</span><h4>Cẩm nang sức khỏe</h4><p>Tra cứu bệnh học thường gặp và lịch tiêm chủng để chủ động chăm sóc bản thân.</p></div>
      <div class="feature-card"><span class="ic">💬</span><h4>Tư vấn tự động 24/7</h4><p>Trợ lý ảo trả lời nhanh khi chưa có nhân viên trực, hỗ trợ ngay cả ngoài giờ hành chính.</p></div>
    </div>
  </div>`;
}

/* -------------------------------- CLINICS ---------------------------------- */
function renderClinics(){
  const district=state.booking.district;
  const ranked=[...CLINICS].sort((a,b)=>(META.distMatrix[district][a.id]-META.distMatrix[district][b.id]));
  return `
  <div class="container">
    <div class="section-head">
      <div class="eyebrow">Hệ thống phòng khám</div>
      <h2>Phòng khám &amp; địa chỉ</h2>
      <p>Chọn khu vực của bạn để xem khoảng cách mô phỏng và địa chỉ chi tiết từng phòng khám.</p>
    </div>
    <div class="filters">
      <select onchange="state.booking.district=this.value;render();">
        ${META.districts.map(d=>`<option value="${d}" ${d===district?"selected":""}>Khu vực: ${d}</option>`).join("")}
      </select>
    </div>
    <div class="grid-3">
      ${ranked.map(c=>`
      <div class="card clinic">
        <div class="clinic-top"><h3 style="margin:0;font-size:1.05rem;">${c.name}</h3><span class="dist-pill">${META.distMatrix[district][c.id].toFixed(1)} km</span></div>
        <div class="addr">📍 <span>${c.address}</span></div>
        <div class="addr">☎️ <span>${c.phone}</span></div>
        <div class="addr">🕒 <span>${c.hours}</span></div>
        <div class="tag-row">${c.specialties.map(s=>`<span class="tag">${s}</span>`).join("")}</div>
        <a class="btn btn-line btn-sm" style="margin-top:8px;align-self:flex-start;" target="_blank" href="https://www.google.com/maps/search/${encodeURIComponent(c.address)}">Xem bản đồ ↗</a>
      </div>`).join("")}
    </div>
  </div>`;
}

/* -------------------------------- DOCTORS ----------------------------------- */
function renderDoctors(){
  return `
  <div class="container">
    <div class="section-head">
      <div class="eyebrow">Đội ngũ y bác sĩ</div>
      <h2>Danh sách bác sĩ</h2>
      <p>Đầy đủ thông tin học vị, kinh nghiệm, lịch làm việc và phòng khám công tác để bạn lựa chọn.</p>
    </div>
    <div class="filters">
      <select id="docSpecFilter" onchange="renderDoctorList()">
        <option value="">Tất cả chuyên khoa</option>
        ${META.specialties.map(s=>`<option value="${s}">${s}</option>`).join("")}
      </select>
      <select id="docClinicFilter" onchange="renderDoctorList()">
        <option value="">Tất cả phòng khám</option>
        ${CLINICS.map(c=>`<option value="${c.id}">${c.name}</option>`).join("")}
      </select>
      <input id="docSearch" placeholder="Tìm theo tên bác sĩ..." oninput="renderDoctorList()">
    </div>
    <div class="grid-2" id="docListWrap"></div>
  </div>`;
}
function renderDoctorList(){
  const spec=document.getElementById("docSpecFilter")?.value||"";
  const cl=document.getElementById("docClinicFilter")?.value||"";
  const q=(document.getElementById("docSearch")?.value||"").toLowerCase();
  const list=DOCTORS.filter(d=>(!spec||d.specialty===spec)&&(!cl||d.clinic===cl)&&d.name.toLowerCase().includes(q));
  const wrap=document.getElementById("docListWrap");
  if(!wrap)return;
  wrap.innerHTML = list.length? list.map(d=>{
    const c=clinicById(d.clinic);
    return `
    <div class="card doctor-card">
      <div class="avatar" style="background:${avatarColor(d.id)}">${initials(d.name)}</div>
      <div>
        <h3 style="margin-bottom:2px;">${d.name}</h3>
        <div class="doctor-meta">${d.specialty} · ${d.exp} năm kinh nghiệm · <span class="rating">★ ${d.rating}</span></div>
        <p class="doctor-bio">${d.bio}</p>
        <div class="sched">🏥 ${c?c.name:"—"}<br>📅 Lịch khám: ${d.days.join(", ")} · ${d.hours}<br>☎️ ${d.phone}</div>
        <button class="btn btn-primary btn-sm" style="margin-top:10px;" onclick="quickBookDoctor('${d.id}')">Đặt lịch với bác sĩ này</button>
      </div>
    </div>`;
  }).join("") : `<div class="empty">Không tìm thấy bác sĩ phù hợp.</div>`;
}
function quickBookDoctor(id){
  const d=doctorById(id);
  state.booking.doctorId=id; state.booking.specialty=d.specialty; state.booking.clinicId=d.clinic; state.booking.time=null;
  goTab("booking");
}

/* -------------------------------- BOOKING ----------------------------------- */
function renderBooking(){
  const b=state.booking;
  const step = !b.clinicId?1 : !b.specialty?2 : !b.doctorId?2 : !b.date?3 : !b.time?3 : 4;
  const steps=[["1","Phòng khám"],["2","Chuyên khoa & bác sĩ"],["3","Ngày & giờ"],["4","Xác nhận"]];
  return `
  <div class="container">
    <div class="section-head">
      <div class="eyebrow">Đặt lịch khám</div>
      <h2>Đặt lịch hẹn khám sức khỏe</h2>
      <p>Đăng nhập với tài khoản <b>${CURRENT_USER.name}</b> (${CURRENT_USER.email}). Hệ thống tự động kiểm tra trùng lịch với server và đề xuất khung giờ thay thế nếu cần.</p>
    </div>
    <div class="stepper">
      ${steps.map((s,i)=>`<div class="st ${i+1<step?"done":i+1===step?"now":""}"><div class="dot">${i+1<step?"✓":s[0]}</div><div class="lbl">${s[1]}</div></div>`).join("")}
    </div>
    <div class="booking-panel" id="bookingPanel">${bookingStepBody(step)}</div>
  </div>`;
}
function bookingStepBody(step){
  const b=state.booking;
  if(step===1){
    const ranked=[...CLINICS].sort((a,b2)=>(META.distMatrix[b.district][a.id]-META.distMatrix[b.district][b2.id]));
    return `
    <div class="field">
      <label>Khu vực nhà bạn</label>
      <select onchange="state.booking.district=this.value;render();">
        ${META.districts.map(d=>`<option value="${d}" ${d===b.district?"selected":""}>${d}</option>`).join("")}
      </select>
    </div>
    <div class="field"><label>Chọn phòng khám gần bạn nhất</label>
      <div class="pick-list">
        ${ranked.map(c=>`
        <div class="pick-item ${b.clinicId===c.id?"selected":""}" onclick="pickClinic('${c.id}')">
          <div class="l"><b>${c.name}</b><span>${c.address}</span></div>
          <span class="dist-pill">${META.distMatrix[b.district][c.id].toFixed(1)} km</span>
        </div>`).join("")}
      </div>
    </div>`;
  }
  if(step===2){
    const c=clinicById(b.clinicId);
    const docsHere=DOCTORS.filter(d=>d.clinic===c.id && (!b.specialty || d.specialty===b.specialty));
    return `
    <div class="alert info">🏥 Phòng khám đã chọn: <b>${c.name}</b> — ${c.address} &nbsp; <a href="#" onclick="state.booking.clinicId=null;render();return false;" style="color:var(--primary-dark);font-weight:700;">Đổi</a></div>
    <div class="field">
      <label>Mô tả triệu chứng (tùy chọn, để được gợi ý chuyên khoa)</label>
      <input id="symptomInput" placeholder="VD: đau bụng, ho kéo dài, đau lưng..." value="${b.symptom||""}" oninput="onSymptomInput(this.value)">
      <div id="symptomHint"></div>
    </div>
    <div class="field"><label>Chuyên khoa</label>
      <select onchange="state.booking.specialty=this.value;state.booking.doctorId=null;render();">
        <option value="">— Chọn chuyên khoa —</option>
        ${c.specialties.map(s=>`<option value="${s}" ${b.specialty===s?"selected":""}>${s}</option>`).join("")}
      </select>
    </div>
    ${b.specialty?`
    <div class="field"><label>Chọn bác sĩ</label>
      <div class="pick-list">
        ${docsHere.length? docsHere.map(d=>`
        <div class="pick-item ${b.doctorId===d.id?"selected":""}" onclick="pickDoctor('${d.id}')">
          <div class="l"><b>${d.name}</b><span>${d.exp} năm KN · ★ ${d.rating} · Lịch: ${d.days.join(", ")} (${d.hours})</span></div>
        </div>`).join("") : `<div class="empty">Phòng khám này chưa có bác sĩ chuyên khoa đã chọn.</div>`}
      </div>
    </div>`:""}
    `;
  }
  if(step===3){
    const d=doctorById(b.doctorId);
    return `
    <div class="alert info">🩺 Bác sĩ: <b>${d.name}</b> (${d.specialty}) — Lịch làm việc: ${d.days.join(", ")} · ${d.hours}</div>
    <div class="field"><label>Chọn ngày khám</label>
      <input type="date" id="dateInput" value="${b.date}" min="${new Date().toISOString().slice(0,10)}" onchange="onDateChange(this.value)">
    </div>
    <div id="slotArea"></div>
    `;
  }
  if(step===4){
    const d=doctorById(b.doctorId), c=clinicById(b.clinicId);
    return `
    <div class="alert ok">✅ Vui lòng kiểm tra lại thông tin và xác nhận để hoàn tất đặt lịch.</div>
    <div class="card" style="margin-bottom:18px;background:var(--bg);">
      <b>${d.name}</b> — ${d.specialty}<br>
      🏥 ${c.name}, ${c.address}<br>
      📅 ${b.date} (${weekdayVN(b.date)}) · 🕐 ${b.time}
    </div>
    <div class="field-row">
      <div class="field"><label>Họ và tên</label><input id="pName" value="${CURRENT_USER.name}"></div>
      <div class="field"><label>Số điện thoại</label><input id="pPhone" placeholder="09xx xxx xxx" value="${CURRENT_USER.phone||""}"></div>
    </div>
    <div class="field"><label>Email nhận xác nhận / nhắc lịch</label><input value="${CURRENT_USER.email}" disabled style="opacity:.7;"></div>
    <div class="field"><label>Triệu chứng / lý do khám</label><textarea id="pSymptom" rows="2" placeholder="Mô tả ngắn gọn...">${b.symptom||""}</textarea></div>
    <div id="bookErrArea"></div>
    <button class="btn btn-primary" id="confirmBtn" onclick="confirmBooking()">Xác nhận đặt lịch</button>
    <button class="btn btn-line" onclick="state.booking.time=null;render();" style="margin-left:8px;">← Quay lại chọn giờ</button>
    `;
  }
}
function pickClinic(id){state.booking.clinicId=id;state.booking.specialty=null;state.booking.doctorId=null;render();}
function pickDoctor(id){state.booking.doctorId=id;state.booking.date="";state.booking.time=null;render();}
function onSymptomInput(v){
  state.booking.symptom=v;
  const hit=matchSymptom(v);
  const hint=document.getElementById("symptomHint");
  if(hit && hint){
    hint.innerHTML=`<div class="alert info" style="margin-top:8px;">Gợi ý chuyên khoa phù hợp: <b>${hit[1]}</b> &nbsp;<a href="#" style="color:var(--primary-dark);font-weight:700;" onclick="state.booking.specialty='${hit[1]}';render();return false;">Chọn ngay</a></div>`;
  } else if(hint){ hint.innerHTML=""; }
}
async function onDateChange(v){
  state.booking.date=v; state.booking.time=null;
  await renderSlotArea();
}
async function renderSlotArea(){
  const area=document.getElementById("slotArea");
  if(!area)return;
  const b=state.booking;
  if(!b.date){area.innerHTML="";return;}
  area.innerHTML=`<div class="empty"><span class="spinner"></span> Đang tải khung giờ trống...</div>`;
  try{
    const r = await api(`/appointments/slots?doctorId=${b.doctorId}&date=${b.date}`);
    if(!r.workDay){
      const d=doctorById(b.doctorId);
      area.innerHTML=`<div class="alert warn">⚠️ Bác sĩ không làm việc vào ${r.weekday} (${b.date}). Vui lòng chọn ngày khác trong lịch: ${d.days.join(", ")}.</div>`;
      return;
    }
    const takenCount = r.slots.filter(s=>!s.available).length;
    area.innerHTML = `
      <div class="field"><label>Khung giờ trống</label>
      <div class="slot-grid">
        ${r.slots.map(s=>`<div class="slot ${s.available?"free":"taken"} ${b.time===s.time?"selected":""}" ${s.available?`onclick="pickSlot('${s.time}')"`:""}>${s.time}</div>`).join("")}
      </div>
      ${takenCount? `<div class="alert warn" style="margin-top:12px;">⏱️ ${takenCount} khung giờ đã có người đặt (gạch ngang). Hệ thống lấy dữ liệu trực tiếp từ server nên luôn chính xác theo thời gian thực.</div>`:""}
      </div>`;
  }catch(e){
    area.innerHTML=`<div class="alert err">❌ ${e.message}</div>`;
  }
}
function pickSlot(t){ state.booking.time=t; render(); }

async function confirmBooking(){
  const btn=document.getElementById("confirmBtn");
  const name=document.getElementById("pName").value.trim();
  const phone=document.getElementById("pPhone").value.trim();
  const symptom=document.getElementById("pSymptom").value.trim();
  const errArea=document.getElementById("bookErrArea");
  errArea.innerHTML="";
  if(!name||!phone){toast("Vui lòng nhập đầy đủ họ tên và số điện thoại.");return;}
  const b=state.booking;
  btn.disabled=true; btn.innerHTML=`<span class="spinner"></span> Đang xử lý...`;
  try{
    const r = await api("/appointments", { method:"POST", body:{
      doctorId:b.doctorId, clinicId:b.clinicId, date:b.date, time:b.time, symptom, patientName:name, patientPhone:phone,
    }});
    toast(`✅ Đặt lịch thành công! Mã lịch hẹn: ${r.appointment.id}. ${r.email.sent ? "Email xác nhận thật đã được gửi tới "+CURRENT_USER.email+"." : "(Server chưa cấu hình SMTP nên email chỉ được ghi log, xem README để bật gửi email thật.)"}`);
    state.booking={district:b.district,clinicId:null,specialty:null,doctorId:null,date:"",time:null,symptom:""};
    goTab("history");
  }catch(e){
    if(e.status===409 && e.payload && e.payload.suggestions){
      errArea.innerHTML = `<div class="alert warn">⚠️ ${e.message} Gợi ý khung giờ trống khác cùng ngày: ${
        e.payload.suggestions.length
          ? e.payload.suggestions.map(t=>`<button class="btn btn-ghost btn-sm" style="margin:4px 4px 0 0;" onclick="state.booking.time='${t}';render();">${t}</button>`).join("")
          : "Không còn khung giờ trống trong ngày này, vui lòng chọn ngày khác."
      }</div>`;
      state.booking.time=null;
    } else {
      errArea.innerHTML = `<div class="alert err">❌ ${e.message}</div>`;
    }
    btn.disabled=false; btn.innerHTML="Xác nhận đặt lịch";
  }
}

/* -------------------------------- HISTORY ----------------------------------- */
async function renderHistory(){
  return `<div class="container"><div id="histWrap"><div class="empty"><span class="spinner"></span> Đang tải lịch sử đặt lịch...</div></div></div>`;
}
async function loadHistory(){
  const wrap=document.getElementById("histWrap");
  if(!wrap)return;
  try{
    const list = await api("/appointments/mine");
    wrap.innerHTML = `
      <div class="section-head">
        <div class="eyebrow">Tài khoản của bạn</div>
        <h2>Lịch sử đặt lịch</h2>
        <p>Toàn bộ lịch hẹn bạn đã đặt, lấy trực tiếp từ server — không bị mất khi tải lại trang hoặc đăng nhập lại trên máy khác.</p>
      </div>
      ${list.length===0 ? `<div class="empty">Bạn chưa có lịch hẹn nào. <a href="#" onclick="goTab('booking');return false;" style="color:var(--primary);font-weight:700;">Đặt lịch ngay →</a></div>` :
      list.map(a=>`
      <div class="hist-card">
        <div>
          <div style="margin-bottom:6px;"><b>${a.id}</b> &nbsp; <span class="hist-status ${a.status==='Đã hủy'?'cancelled':'confirmed'}">${a.status}</span></div>
          <div style="font-size:.9rem;"><b>${a.doctorName}</b> · ${a.doctorSpecialty}</div>
          <div style="font-size:.85rem;color:var(--ink-soft);">🏥 ${a.clinicName} — ${a.clinicAddress}</div>
          <div style="font-size:.85rem;color:var(--ink-soft);">📅 ${a.date} (${weekdayVN(a.date)}) · 🕐 ${a.time}</div>
          ${a.symptom?`<div style="font-size:.85rem;color:var(--ink-soft);">📝 ${a.symptom}</div>`:""}
        </div>
        ${a.status!=='Đã hủy' ? `<button class="btn btn-danger btn-sm" onclick="cancelAppt('${a.id}')">Hủy lịch</button>` : ""}
      </div>`).join("")}
    `;
  }catch(e){
    wrap.innerHTML = `<div class="alert err">❌ ${e.message}</div>`;
  }
}
async function cancelAppt(id){
  if(!confirm("Bạn chắc chắn muốn hủy lịch hẹn này?"))return;
  try{
    await api(`/appointments/${id}`, { method:"DELETE" });
    toast("Đã hủy lịch hẹn.");
    loadHistory();
  }catch(e){ toast(e.message, true); }
}

/* -------------------------------- HANDBOOK ----------------------------------- */
function renderHandbook(){
  return `
  <div class="container">
    <div class="section-head">
      <div class="eyebrow">Cẩm nang sức khỏe</div>
      <h2>Bệnh học thường gặp &amp; Lịch tiêm chủng</h2>
      <p>Thông tin tổng hợp mang tính tham khảo, giúp bạn nhận biết sớm dấu hiệu bệnh và biết khi nào cần đi khám.</p>
    </div>
    <div class="alert warn">⚠️ Nội dung dưới đây chỉ mang tính chất tham khảo chung, <b>không thay thế chẩn đoán của bác sĩ</b>. Lịch tiêm chủng cụ thể cần tuân theo hướng dẫn của Bộ Y tế và cơ sở tiêm chủng.</div>
    <h3 style="margin-top:28px;">📕 Bệnh học thường gặp</h3>
    <div id="accDiseases">
      ${HANDBOOK.diseases.map((d,i)=>`
      <div class="acc" id="dis-${i}">
        <div class="acc-head" onclick="toggleAcc('dis-${i}')"><h4>${d.name} <span class="pill-tag" style="margin-left:8px;">${d.tag}</span></h4><span class="chev">+</span></div>
        <div class="acc-body">
          <div class="hb-block"><b>Triệu chứng</b><p>${d.symptoms}</p></div>
          <div class="hb-block"><b>Phòng ngừa</b><p>${d.prevent}</p></div>
          <div class="hb-block"><b>Khi nào cần khám bác sĩ</b><p>${d.seeDoctor}</p></div>
        </div>
      </div>`).join("")}
    </div>
    <h3 style="margin-top:32px;">💉 Lịch tiêm chủng cho trẻ em (tham khảo)</h3>
    <table class="vax-table">
      <tr><th>Độ tuổi</th><th>Vắc xin khuyến cáo</th></tr>
      ${HANDBOOK.vaxChild.map(v=>`<tr><td>${v.age}</td><td>${v.vax}</td></tr>`).join("")}
    </table>
    <h3 style="margin-top:32px;">💉 Vắc xin khuyến cáo cho người lớn</h3>
    <div class="grid-2">
      ${HANDBOOK.vaxAdult.map(v=>`<div class="card"><h4>${v.name}</h4><p style="margin:0;font-size:.85rem;">${v.note}</p></div>`).join("")}
    </div>
  </div>`;
}
function toggleAcc(id){document.getElementById(id).classList.toggle("open");}

/* -------------------------------- PRICING ----------------------------------- */
function renderPricing(){
  const cats=[...new Set(PACKAGES.map(p=>p.cat))];
  return `
  <div class="container">
    <div class="section-head">
      <div class="eyebrow">Chi phí khám chữa bệnh</div>
      <h2>Bảng giá &amp; Gói dịch vụ khám</h2>
      <p>Giá tham khảo giúp bạn ước lượng chi phí trước khi đến khám. Giá thực tế có thể thay đổi tùy tình trạng bệnh lý.</p>
    </div>
    <div class="filters">
      <select id="pkgCatFilter" onchange="renderPkgList()">
        <option value="">Tất cả nhóm dịch vụ</option>
        ${cats.map(c=>`<option value="${c}">${c}</option>`).join("")}
      </select>
    </div>
    <div class="grid-3" id="pkgList"></div>
    <h3 style="margin-top:40px;">Giá khám theo chuyên khoa (phí khám lẻ)</h3>
    <table class="feeTable">
      <tr><th>Chuyên khoa</th><th>Phí khám</th></tr>
      ${META.consultFee.map(f=>`<tr><td>${f.spec}</td><td class="amt">${fmtVND(f.fee)}</td></tr>`).join("")}
    </table>
  </div>`;
}
function renderPkgList(){
  const cat=document.getElementById("pkgCatFilter")?.value||"";
  const wrap=document.getElementById("pkgList");
  const list=PACKAGES.filter(p=>!cat||p.cat===cat);
  wrap.innerHTML=list.map(p=>`
  <div class="price-card">
    <div class="cat">${p.cat}</div>
    <h3 style="margin-bottom:0;">${p.name}</h3>
    <div class="amt">${fmtVND(p.price)}</div>
    <ul>${p.includes.map(i=>`<li>${i}</li>`).join("")}</ul>
    <div class="suit">👤 Phù hợp: ${p.suit}</div>
    <button class="btn btn-primary btn-sm" style="margin-top:14px;" onclick="goTab('booking')">Đặt gói này</button>
  </div>`).join("");
}

/* ----------------------------- ACCOUNT / ADMIN -------------------------------- */
function renderAccount(){
  if(CURRENT_USER){
    return `
    <div class="container">
      <div class="section-head"><div class="eyebrow">Tài khoản</div><h2>Xin chào, ${CURRENT_USER.name}</h2></div>
      <div class="card" style="max-width:480px;">
        <p>Vai trò: <b>${CURRENT_USER.role==="admin"?"Quản trị viên":"Bệnh nhân"}</b></p>
        <p>Email: ${CURRENT_USER.email}</p>
        <button class="btn btn-line" onclick="goTab('history')">Xem lịch sử đặt lịch</button>
        ${CURRENT_USER.role==="admin"?`<button class="btn btn-primary" onclick="goTab('admin')" style="margin-left:8px;">Vào trang Quản trị →</button>`:""}
        <button class="btn btn-danger" onclick="logout()" style="margin-left:8px;">Đăng xuất</button>
      </div>
    </div>`;
  }
  return `
  <div class="container">
    <div class="section-head"><div class="eyebrow">Tài khoản</div><h2>Đăng nhập / Đăng ký</h2><p>Bạn cần đăng nhập để đặt lịch khám và xem lịch sử đặt lịch của mình.</p></div>
    ${state.loginMsg?`<div class="alert warn">🔒 ${state.loginMsg}</div>`:""}
    <div class="auth-wrap">
      <div class="auth-card">
        <h3>Đăng nhập</h3>
        <div class="field"><label>Email</label><input id="loginEmail" placeholder="ban@email.com"></div>
        <div class="field"><label>Mật khẩu</label><input id="loginPass" type="password" placeholder="••••••••" onkeydown="if(event.key==='Enter')doLogin()"></div>
        <div id="loginErr"></div>
        <button class="btn btn-primary" id="loginBtn" onclick="doLogin()">Đăng nhập</button>
        <div class="hint">🛡️ Tài khoản demo Quản trị viên: xem trong file <b>.env</b> (mặc định <b>admin@dainamcare.vn</b> / <b>Admin@123</b>)</div>
      </div>
      <div class="auth-card">
        <h3>Đăng ký tài khoản bệnh nhân</h3>
        <div class="field"><label>Họ và tên</label><input id="regName" placeholder="Nguyễn Văn A"></div>
        <div class="field"><label>Email</label><input id="regEmail" placeholder="ban@email.com"></div>
        <div class="field"><label>Số điện thoại</label><input id="regPhone" placeholder="09xx xxx xxx"></div>
        <div class="field"><label>Mật khẩu</label><input id="regPass" type="password" placeholder="Tối thiểu 6 ký tự"></div>
        <div id="regErr"></div>
        <button class="btn btn-ghost" id="regBtn" onclick="doRegister()">Tạo tài khoản</button>
      </div>
    </div>
  </div>`;
}
async function doLogin(){
  const email=document.getElementById("loginEmail").value.trim();
  const pass=document.getElementById("loginPass").value;
  const errEl=document.getElementById("loginErr"); errEl.innerHTML="";
  if(!email||!pass){errEl.innerHTML=`<div class="alert err">Vui lòng nhập email và mật khẩu.</div>`;return;}
  const btn=document.getElementById("loginBtn"); btn.disabled=true;
  try{
    const r = await api("/auth/login", { method:"POST", body:{ email, password: pass } });
    setSession(r.token, r.user);
    toast(`Xin chào ${r.user.name}!`);
    state.loginMsg="";
    goTab(r.user.role==="admin"?"admin":"booking");
  }catch(e){
    errEl.innerHTML = `<div class="alert err">❌ ${e.message}</div>`;
  }finally{ btn.disabled=false; }
}
async function doRegister(){
  const name=document.getElementById("regName").value.trim();
  const email=document.getElementById("regEmail").value.trim();
  const phone=document.getElementById("regPhone").value.trim();
  const pass=document.getElementById("regPass").value;
  const errEl=document.getElementById("regErr"); errEl.innerHTML="";
  const btn=document.getElementById("regBtn"); btn.disabled=true;
  try{
    const r = await api("/auth/register", { method:"POST", body:{ name, email, phone, password: pass } });
    setSession(r.token, r.user);
    toast("Tạo tài khoản thành công! Bạn có thể đặt lịch ngay.");
    goTab("booking");
  }catch(e){
    errEl.innerHTML = `<div class="alert err">❌ ${e.message}</div>`;
  }finally{ btn.disabled=false; }
}
function logout(){ setSession(null,null); toast("Đã đăng xuất."); goTab("home"); }

async function renderAdmin(){
  if(!(CURRENT_USER && CURRENT_USER.role==="admin")) return renderAccount();
  return `<div class="container"><div id="adminWrap"><div class="empty"><span class="spinner"></span> Đang tải dữ liệu quản trị...</div></div></div>`;
}
async function loadAdmin(){
  const wrap=document.getElementById("adminWrap");
  if(!wrap)return;
  try{
    const [appts, users] = await Promise.all([ api("/admin/appointments"), api("/admin/users") ]);
    wrap.innerHTML = `
      <div class="section-head"><div class="eyebrow">Quản trị hệ thống</div><h2>Trang quản trị viên</h2><p>Xóa trực tiếp dữ liệu lịch hẹn, bác sĩ, phòng khám hoặc tài khoản người dùng. Dữ liệu lưu thật trên server (file data/db.json).</p></div>

      <h3>Lịch hẹn (${appts.length})</h3>
      <table class="admin-table">
        <tr><th>Mã</th><th>Bệnh nhân</th><th>Bác sĩ</th><th>Ngày giờ</th><th>Trạng thái</th><th>Email</th><th></th></tr>
        ${appts.map(a=>`<tr>
          <td>${a.id}</td><td>${a.patientName}</td><td>${doctorById(a.doctorId)?.name||a.doctorId}</td>
          <td>${a.date} ${a.time}</td><td>${a.status}</td><td>${a.patientEmail}</td>
          <td><button class="btn btn-danger btn-sm" onclick="adminDelete('appointments','${a.id}')">Xóa</button></td>
        </tr>`).join("")}
      </table>

      <h3 style="margin-top:30px;">Bác sĩ (${DOCTORS.length})</h3>
      <table class="admin-table">
        <tr><th>Mã</th><th>Tên</th><th>Chuyên khoa</th><th>Phòng khám</th><th></th></tr>
        ${DOCTORS.map(d=>`<tr>
          <td>${d.id}</td><td>${d.name}</td><td>${d.specialty}</td><td>${clinicById(d.clinic)?.name||"—"}</td>
          <td><button class="btn btn-danger btn-sm" onclick="adminDelete('doctors','${d.id}')">Xóa</button></td>
        </tr>`).join("")}
      </table>

      <h3 style="margin-top:30px;">Phòng khám (${CLINICS.length})</h3>
      <table class="admin-table">
        <tr><th>Mã</th><th>Tên</th><th>Địa chỉ</th><th></th></tr>
        ${CLINICS.map(c=>`<tr>
          <td>${c.id}</td><td>${c.name}</td><td>${c.address}</td>
          <td><button class="btn btn-danger btn-sm" onclick="adminDelete('clinics','${c.id}')">Xóa</button></td>
        </tr>`).join("")}
      </table>

      <h3 style="margin-top:30px;">Người dùng đã đăng ký (${users.length})</h3>
      <table class="admin-table">
        <tr><th>Email</th><th>Tên</th><th>Vai trò</th><th></th></tr>
        ${users.map(u=>`<tr>
          <td>${u.email}</td><td>${u.name}</td><td>${u.role}</td>
          <td>${u.role!=='admin'?`<button class="btn btn-danger btn-sm" onclick="adminDelete('users','${u.id}')">Xóa</button>`:""}</td>
        </tr>`).join("")}
      </table>
    `;
  }catch(e){
    wrap.innerHTML = `<div class="alert err">❌ ${e.message}</div>`;
  }
}
async function adminDelete(type,id){
  if(!confirm("Bạn chắc chắn muốn xóa mục này khỏi hệ thống? Hành động này không thể hoàn tác."))return;
  try{
    await api(`/admin/${type}/${id}`, { method:"DELETE" });
    toast("Đã xóa thành công.");
    if(type==="doctors") DOCTORS = await api("/doctors");
    if(type==="clinics") CLINICS = await api("/clinics");
    loadAdmin();
  }catch(e){ toast(e.message, true); }
}

/* ------------------------------- AFTER RENDER --------------------------------- */
function afterRenderHooks(){
  if(state.tab==="doctors") renderDoctorList();
  if(state.tab==="pricing") renderPkgList();
  if(state.tab==="booking" && state.booking.clinicId && state.booking.doctorId && state.booking.date && !state.booking.time) renderSlotArea();
  if(state.tab==="history") loadHistory();
  if(state.tab==="admin") loadAdmin();
}

/* ===================================================================
   CHATBOT CSKH TỰ ĐỘNG (rule-based, chạy phía trình duyệt)
=================================================================== */
const CHAT_QUICK=["Tôi cần khám gì?","Phí khám bao nhiêu?","Cách đặt lịch?","Giờ làm việc?"];
let chatHistory=[];
function toggleChat(){
  const win=document.getElementById("chatWin");
  win.classList.toggle("open");
  if(win.classList.contains("open") && chatHistory.length===0){
    pushBotMsg("Xin chào 👋 Mình là trợ lý ảo của Đại Nam Care. Hiện chưa có nhân viên trực tuyến, mình sẽ hỗ trợ bạn trước nhé! Bạn đang cần khám gì hoặc có câu hỏi gì không?");
    renderChatQuick();
  }
}
function renderChatQuick(){
  document.getElementById("chatQuick").innerHTML=CHAT_QUICK.map(q=>`<button onclick="sendChat('${q.replace(/'/g,"\\'")}')">${q}</button>`).join("");
}
function pushBotMsg(t){chatHistory.push({who:"bot",text:t});renderChatBody();}
function pushUserMsg(t){chatHistory.push({who:"user",text:t});renderChatBody();}
function renderChatBody(){
  const body=document.getElementById("chatBody");
  body.innerHTML=chatHistory.map(m=>`<div class="msg ${m.who}">${m.text}</div>`).join("");
  body.scrollTop=body.scrollHeight;
}
function sendChat(preset){
  const input=document.getElementById("chatInput");
  const text=preset||input.value.trim();
  if(!text)return;
  pushUserMsg(text);
  if(!preset) input.value="";
  setTimeout(()=>pushBotMsg(botReply(text)),400);
}
function botReply(text){
  const t=normVN(text);
  if(t.includes("phi")||t.includes("gia")||t.includes("bao nhieu tien")){
    return "Phí khám chuyên khoa dao động từ 150.000đ - 300.000đ tùy chuyên khoa, ngoài ra hệ thống có nhiều gói khám tổng quát từ 650.000đ. Bạn có thể xem chi tiết tại mục <b>Bảng giá &amp; Gói khám</b> trên thanh menu nhé!";
  }
  if(t.includes("dat lich")||t.includes("cach dat")||t.includes("booking")){
    return "Để đặt lịch, trước tiên bạn cần <b>đăng nhập hoặc đăng ký tài khoản</b>, sau đó vào mục <b>Đặt lịch khám</b>, chọn phòng khám gần nhà → chọn chuyên khoa và bác sĩ → chọn ngày giờ. Hệ thống sẽ tự kiểm tra trùng lịch giúp bạn!";
  }
  if(t.includes("gio lam viec")||t.includes("may gio")||t.includes("mo cua")){
    return "Mỗi phòng khám có giờ làm việc riêng, đa số mở cửa từ 07:30 đến 17:30 các ngày trong tuần, một số phòng khám mở cả Chủ nhật đến 19:00-20:00. Xem chi tiết tại mục <b>Phòng khám</b>.";
  }
  if(t.includes("tiem chung")||t.includes("vaccine")||t.includes("vac xin")){
    return "Bạn có thể tra cứu lịch tiêm chủng cho trẻ em và người lớn tại mục <b>Cẩm nang sức khỏe</b>. Nếu cần tư vấn tiêm chủng cụ thể, hãy đặt lịch với bác sĩ Nhi khoa hoặc Nội tổng quát nhé.";
  }
  const hit=matchSymptom(t);
  if(hit){
    return `Với triệu chứng bạn mô tả, mình gợi ý bạn nên đặt lịch khám chuyên khoa <b>${hit[1]}</b>. Bạn có thể bấm vào mục <b>Đặt lịch khám</b> để chọn bác sĩ ${hit[1]} gần bạn nhất nhé!`;
  }
  if(t.includes("cam on")||t.includes("thanks")||t.includes("thank")){
    return "Không có gì, chúc bạn nhiều sức khỏe! Nếu cần hỗ trợ thêm cứ nhắn cho mình nhé 💚";
  }
  return "Cảm ơn bạn đã liên hệ. Hiện chưa có nhân viên CSKH trực tuyến, mình đã ghi nhận câu hỏi này. Bạn có thể nói rõ hơn triệu chứng hoặc nhu cầu khám của mình (VD: đau bụng, khám tổng quát, hỏi về giá...) để mình hỗ trợ chính xác hơn nhé.";
}

/* ----------------------------------- INIT ------------------------------------- */
bootstrap();
