/**
 * constants.js — Dữ liệu tham chiếu KHÔNG đổi theo người dùng (không cần lưu DB):
 * danh sách chuyên khoa, quận/huyện, khoảng cách mô phỏng, bảng giá, cẩm nang sức khỏe...
 */
const SPECIALTIES = ["Nội tổng quát","Tim mạch","Nhi khoa","Da liễu","Sản phụ khoa","Tai Mũi Họng","Mắt","Cơ xương khớp","Tiêu hóa","Thần kinh","Răng Hàm Mặt","Ung bướu","Tâm lý - Tâm thần"];

const DISTRICTS = ["Cầu Giấy","Ba Đình","Đống Đa","Thanh Xuân","Hà Đông","Hai Bà Trưng","Hoàng Mai","Long Biên","Tây Hồ","Nam Từ Liêm"];

const DIST_MATRIX = {
"Cầu Giấy":{CL01:0.8,CL02:4.5,CL03:5.2,CL04:6.0,CL05:9.5},
"Ba Đình":{CL01:4.3,CL02:0.9,CL03:3.8,CL04:7.5,CL05:11.0},
"Đống Đa":{CL01:5.0,CL02:3.6,CL03:1.0,CL04:4.2,CL05:8.0},
"Thanh Xuân":{CL01:5.8,CL02:7.2,CL03:4.0,CL04:0.7,CL05:5.5},
"Hà Đông":{CL01:9.0,CL02:10.8,CL03:7.6,CL04:5.0,CL05:0.6},
"Hai Bà Trưng":{CL01:6.5,CL02:4.8,CL03:3.0,CL04:5.5,CL05:9.8},
"Hoàng Mai":{CL01:8.5,CL02:7.5,CL03:5.5,CL04:6.8,CL05:7.0},
"Long Biên":{CL01:9.5,CL02:6.0,CL03:7.0,CL04:11.0,CL05:15.0},
"Tây Hồ":{CL01:4.0,CL02:3.0,CL03:6.0,CL04:9.0,CL05:13.0},
"Nam Từ Liêm":{CL01:3.0,CL02:6.0,CL03:7.5,CL04:4.5,CL05:7.0},
};

const SYMPTOM_MAP = [
["đau ngực","Tim mạch"],["tim","Tim mạch"],["huyết áp","Tim mạch"],["khó thở","Tim mạch"],
["ho ","Tai Mũi Họng"],["đau họng","Tai Mũi Họng"],["nghẹt mũi","Tai Mũi Họng"],["viêm xoang","Tai Mũi Họng"],["đau tai","Tai Mũi Họng"],
["mụn","Da liễu"],["nám","Da liễu"],["ngứa da","Da liễu"],["dị ứng da","Da liễu"],
["đau bụng","Tiêu hóa"],["dạ dày","Tiêu hóa"],["tiêu chảy","Tiêu hóa"],["trào ngược","Tiêu hóa"],["gan","Tiêu hóa"],
["đau đầu","Thần kinh"],["mất ngủ","Thần kinh"],["chóng mặt","Thần kinh"],["tê tay","Thần kinh"],
["đau lưng","Cơ xương khớp"],["đau khớp","Cơ xương khớp"],["thoát vị","Cơ xương khớp"],["loãng xương","Cơ xương khớp"],
["đau răng","Răng Hàm Mặt"],["sâu răng","Răng Hàm Mặt"],["niềng răng","Răng Hàm Mặt"],
["mờ mắt","Mắt"],["cận thị","Mắt"],["đau mắt","Mắt"],
["mang thai","Sản phụ khoa"],["thai kỳ","Sản phụ khoa"],["kinh nguyệt","Sản phụ khoa"],["phụ khoa","Sản phụ khoa"],
["trẻ em","Nhi khoa"],["trẻ sốt","Nhi khoa"],["bé bị","Nhi khoa"],
["lo âu","Tâm lý - Tâm thần"],["trầm cảm","Tâm lý - Tâm thần"],["stress","Tâm lý - Tâm thần"],["căng thẳng","Tâm lý - Tâm thần"],
["ung thư","Ung bướu"],["khối u","Ung bướu"],["bướu","Ung bướu"],
["mệt mỏi","Nội tổng quát"],["khám tổng quát","Nội tổng quát"],["sốt","Nội tổng quát"],
];

const PACKAGES = [
{id:"GK01",name:"Khám tư vấn 1 chuyên khoa",price:250000,cat:"Khám lẻ",includes:["Khám lâm sàng với 1 bác sĩ chuyên khoa","Kê đơn nếu cần"],suit:"Người có triệu chứng cụ thể, cần khám nhanh"},
{id:"GK02",name:"Gói khám sức khỏe Cơ bản",price:650000,cat:"Tổng quát",includes:["Khám nội tổng quát","Xét nghiệm máu cơ bản","Tổng phân tích nước tiểu","Đo huyết áp"],suit:"Khám sức khỏe định kỳ hàng năm"},
{id:"GK03",name:"Gói khám sức khỏe Nâng cao",price:1450000,cat:"Tổng quát",includes:["Khám nội tổng quát","Xét nghiệm máu chuyên sâu","Siêu âm ổ bụng","Điện tim","X-quang ngực"],suit:"Người trên 35 tuổi, cần tầm soát sớm"},
{id:"GK04",name:"Gói khám sức khỏe Chuyên sâu",price:3200000,cat:"Tổng quát",includes:["Toàn bộ gói Nâng cao","Nội soi dạ dày","Siêu âm tim","Xét nghiệm chỉ điểm ung thư cơ bản"],suit:"Người có yếu tố nguy cơ, tiền sử gia đình"},
{id:"GK05",name:"Gói khám Tim mạch chuyên sâu",price:1200000,cat:"Chuyên khoa",includes:["Khám chuyên khoa tim mạch","Điện tim","Siêu âm tim","Xét nghiệm mỡ máu"],suit:"Người có tiền sử huyết áp, tim mạch"},
{id:"GK06",name:"Gói khám Tiêu hóa - Gan mật",price:1350000,cat:"Chuyên khoa",includes:["Khám chuyên khoa tiêu hóa","Siêu âm ổ bụng","Nội soi dạ dày","Xét nghiệm men gan"],suit:"Người đau bụng, trào ngược kéo dài"},
{id:"GK07",name:"Gói khám Tiền hôn nhân",price:1800000,cat:"Chuyên khoa",includes:["Khám sức khỏe tổng quát","Xét nghiệm nội tiết","Sàng lọc bệnh lây truyền","Tư vấn di truyền"],suit:"Cặp đôi chuẩn bị kết hôn"},
{id:"GK08",name:"Gói khám Thai sản trọn gói",price:2500000,cat:"Sản phụ khoa",includes:["4 lần khám thai định kỳ","Siêu âm 2D/4D theo mốc","Xét nghiệm sàng lọc trước sinh"],suit:"Phụ nữ mang thai"},
{id:"GK09",name:"Gói khám Nhi - Tư vấn tiêm chủng",price:450000,cat:"Nhi khoa",includes:["Khám nhi tổng quát","Tư vấn lịch tiêm chủng theo độ tuổi","Đánh giá dinh dưỡng"],suit:"Trẻ từ 0-6 tuổi"},
{id:"GK10",name:"Gói Tầm soát ung thư cơ bản",price:2900000,cat:"Tầm soát",includes:["Xét nghiệm chỉ điểm ung thư","Siêu âm ổ bụng","X-quang phổi","Khám chuyên khoa ung bướu"],suit:"Người trên 40 tuổi hoặc có tiền sử gia đình"},
{id:"GK11",name:"Gói khám sức khỏe Doanh nghiệp",price:550000,cat:"Tổng quát",includes:["Khám nội tổng quát","Xét nghiệm máu cơ bản","X-quang ngực","Áp dụng cho đoàn từ 20 người"],suit:"Doanh nghiệp tổ chức khám định kỳ"},
{id:"GK12",name:"Tư vấn khám online",price:99000,cat:"Khám lẻ",includes:["Tư vấn từ xa qua video call","15 phút với bác sĩ chuyên khoa"],suit:"Người cần tư vấn nhanh trước khi đến khám"},
];

const CONSULT_FEE = [
{spec:"Nội tổng quát",fee:150000},{spec:"Tim mạch",fee:250000},{spec:"Nhi khoa",fee:180000},
{spec:"Da liễu",fee:200000},{spec:"Sản phụ khoa",fee:220000},{spec:"Tai Mũi Họng",fee:180000},
{spec:"Mắt",fee:180000},{spec:"Cơ xương khớp",fee:220000},{spec:"Tiêu hóa",fee:220000},
{spec:"Thần kinh",fee:250000},{spec:"Răng Hàm Mặt",fee:200000},{spec:"Ung bướu",fee:300000},
{spec:"Tâm lý - Tâm thần",fee:300000},
];

const DISEASES = [
{name:"Cảm cúm (Cúm mùa)",tag:"Hô hấp",symptoms:"Sốt, ớn lạnh, đau đầu, đau mỏi cơ, ho, nghẹt mũi, mệt mỏi toàn thân, thường khởi phát đột ngột.",prevent:"Tiêm vắc xin cúm hằng năm, rửa tay thường xuyên, giữ ấm cơ thể, hạn chế tiếp xúc gần với người đang có triệu chứng.",seeDoctor:"Khi sốt cao trên 39°C kéo dài quá 3 ngày, khó thở, đau ngực hoặc có bệnh nền mạn tính."},
{name:"Sốt xuất huyết Dengue",tag:"Truyền nhiễm",symptoms:"Sốt cao đột ngột, đau đầu dữ dội, đau sau hốc mắt, đau cơ khớp, phát ban, có thể kèm chảy máu cam hoặc chân răng.",prevent:"Diệt muỗi và loăng quăng quanh nhà, ngủ màn, mặc quần áo dài tay, đậy kín các dụng cụ chứa nước.",seeDoctor:"Khi sốt không hạ sau 2 ngày dùng thuốc, đau bụng vùng gan, nôn nhiều, chảy máu bất thường - cần đi khám ngay."},
{name:"Tăng huyết áp",tag:"Tim mạch",symptoms:"Thường không có triệu chứng rõ ràng ở giai đoạn đầu; có thể gặp đau đầu, hoa mắt, chóng mặt, hồi hộp đánh trống ngực.",prevent:"Giảm muối trong khẩu phần ăn, tập thể dục đều đặn, hạn chế rượu bia và thuốc lá, kiểm soát cân nặng, đo huyết áp định kỳ.",seeDoctor:"Khi huyết áp đo được trên 140/90 mmHg nhiều lần hoặc có triệu chứng đau đầu dữ dội, nhìn mờ, đau ngực."},
{name:"Đái tháo đường type 2",tag:"Nội tiết",symptoms:"Khát nước nhiều, tiểu nhiều, sụt cân không rõ nguyên nhân, mệt mỏi, vết thương lâu lành, nhìn mờ.",prevent:"Duy trì cân nặng hợp lý, ăn uống cân bằng, hạn chế đường và tinh bột tinh chế, vận động thể chất thường xuyên.",seeDoctor:"Khi có các triệu chứng nghi ngờ ở trên hoặc có yếu tố nguy cơ (thừa cân, tiền sử gia đình) nên xét nghiệm đường huyết định kỳ."},
{name:"Viêm dạ dày - Trào ngược dạ dày thực quản",tag:"Tiêu hóa",symptoms:"Ợ nóng, ợ chua, đau rát vùng thượng vị, buồn nôn, cảm giác nghẹn khi nuốt, thường nặng hơn sau ăn hoặc khi nằm.",prevent:"Ăn đúng giờ, tránh đồ ăn cay nóng nhiều dầu mỡ, không nằm ngay sau khi ăn, hạn chế rượu bia, cà phê, thuốc lá.",seeDoctor:"Khi triệu chứng kéo dài trên 2 tuần, sụt cân, nôn ra máu hoặc đi ngoài phân đen."},
{name:"Thoái hóa cột sống - Đau lưng mạn tính",tag:"Cơ xương khớp",symptoms:"Đau âm ỉ vùng thắt lưng hoặc cổ, cứng khớp vào buổi sáng, đau tăng khi vận động hoặc ngồi lâu, có thể lan xuống chân hoặc tay.",prevent:"Giữ tư thế đúng khi ngồi và mang vác, tập các bài tập tăng cường cơ lưng bụng, tránh ngồi một chỗ quá lâu.",seeDoctor:"Khi đau kéo dài trên 1 tuần không giảm, tê yếu chân tay, mất kiểm soát đại tiểu tiện - cần khám cấp cứu."},
{name:"Viêm da cơ địa",tag:"Da liễu",symptoms:"Da khô, ngứa, đỏ, có thể nổi mụn nước hoặc bong tróc, thường tái phát theo đợt, hay gặp ở trẻ nhỏ.",prevent:"Dưỡng ẩm da đều đặn, tránh xà phòng có tính tẩy mạnh, mặc vải cotton thoáng mát, hạn chế gãi.",seeDoctor:"Khi vùng da tổn thương lan rộng, có dấu hiệu nhiễm trùng (sưng, mủ) hoặc ngứa ảnh hưởng giấc ngủ."},
{name:"Rối loạn lo âu - Trầm cảm",tag:"Tâm lý",symptoms:"Lo lắng quá mức kéo dài, mất hứng thú với hoạt động thường ngày, rối loạn giấc ngủ, khó tập trung, mệt mỏi kéo dài.",prevent:"Duy trì lối sống lành mạnh, ngủ đủ giấc, chia sẻ với người thân, hạn chế áp lực kéo dài, tập thể dục đều.",seeDoctor:"Khi các triệu chứng kéo dài trên 2 tuần, ảnh hưởng công việc - sinh hoạt, hoặc có ý nghĩ tiêu cực cần được hỗ trợ ngay."},
{name:"Hen phế quản (Hen suyễn)",tag:"Hô hấp",symptoms:"Khò khè, khó thở, nặng ngực, ho nhiều về đêm hoặc khi gắng sức, triệu chứng thường tái phát theo đợt.",prevent:"Tránh các tác nhân dị ứng (bụi, phấn hoa, lông thú), không hút thuốc, tuân thủ thuốc dự phòng theo chỉ định.",seeDoctor:"Khi lên cơn khó thở không đáp ứng thuốc cắt cơn, môi tím tái - cần cấp cứu ngay."},
{name:"Viêm xoang mạn tính",tag:"Hô hấp",symptoms:"Nghẹt mũi kéo dài, chảy dịch mũi sau, đau nhức vùng mặt, giảm khứu giác, ho kéo dài, đặc biệt về sáng.",prevent:"Vệ sinh mũi bằng nước muối sinh lý, tránh khói bụi và không khí ô nhiễm, điều trị dứt điểm viêm mũi dị ứng.",seeDoctor:"Khi triệu chứng kéo dài trên 12 tuần hoặc kèm sốt cao, đau nhức dữ dội vùng mặt."},
];

const VAX_CHILD = [
{age:"Sơ sinh (trong 24h đầu)",vax:"Viêm gan B (mũi 1), Lao (BCG)"},
{age:"2 tháng tuổi",vax:"Bạch hầu - Ho gà - Uốn ván - Bại liệt - Hib (mũi 1), Phế cầu (mũi 1), Rota"},
{age:"3 tháng tuổi",vax:"Bạch hầu - Ho gà - Uốn ván - Bại liệt - Hib (mũi 2), Phế cầu (mũi 2)"},
{age:"4 tháng tuổi",vax:"Bạch hầu - Ho gà - Uốn ván - Bại liệt - Hib (mũi 3), Phế cầu (mũi 3)"},
{age:"9 tháng tuổi",vax:"Sởi (mũi 1), Viêm não Nhật Bản (mũi 1)"},
{age:"12-15 tháng tuổi",vax:"Sởi - Quai bị - Rubella (mũi 1), Viêm gan A, Thủy đậu"},
{age:"18-24 tháng tuổi",vax:"Bạch hầu - Ho gà - Uốn ván (nhắc lại), Viêm não Nhật Bản (mũi 2), Sởi - Quai bị - Rubella (mũi 2)"},
{age:"4-6 tuổi",vax:"Bạch hầu - Ho gà - Uốn ván - Bại liệt (nhắc lại), Viêm não Nhật Bản (mũi 3)"},
];
const VAX_ADULT = [
{name:"Cúm mùa",note:"Tiêm nhắc lại mỗi năm 1 lần, đặc biệt khuyến cáo cho người cao tuổi, phụ nữ mang thai, người có bệnh nền."},
{name:"Viêm gan B",note:"3 mũi cơ bản cho người chưa từng tiêm hoặc chưa có miễn dịch, đặc biệt quan trọng với nhân viên y tế."},
{name:"HPV (ngừa ung thư cổ tử cung)",note:"Khuyến cáo cho người từ 9-26 tuổi, hiệu quả cao nhất khi tiêm trước khi có quan hệ tình dục."},
{name:"Phế cầu khuẩn",note:"Khuyến cáo cho người trên 65 tuổi hoặc có bệnh phổi, tim mạch mạn tính."},
{name:"Uốn ván - Bạch hầu (Td)",note:"Tiêm nhắc lại mỗi 10 năm, đặc biệt cần thiết khi có vết thương sâu, bẩn."},
{name:"Sởi - Quai bị - Rubella (MMR)",note:"Cho người chưa từng mắc bệnh hoặc chưa tiêm đủ liều khi nhỏ, đặc biệt quan trọng trước khi mang thai."},
{name:"Vắc xin du lịch (Viêm não Nhật Bản, Thương hàn, Tả...)",note:"Khuyến cáo trước khi đi đến vùng có dịch lưu hành, nên tiêm trước chuyến đi ít nhất 2-4 tuần."},
];

module.exports = { SPECIALTIES, DISTRICTS, DIST_MATRIX, SYMPTOM_MAP, PACKAGES, CONSULT_FEE, DISEASES, VAX_CHILD, VAX_ADULT };
