/**
 * "Kiến thức phổ thông": the topics of each grade (1 → 12) following the
 * Vietnamese general education programme 2018 (Chương trình GDPT 2018, Bộ GD&ĐT).
 * Each unit is a chapter; items are its lessons / key ideas. Content is Vietnamese.
 * Physics and chemistry in grades 6–9 belong to the integrated subject
 * Khoa học tự nhiên (KHTN); grades 4–5 study them inside "Khoa học".
 */
export type CurSubject = 'math' | 'cs' | 'science' | 'physics' | 'chemistry';

export interface CurUnit {
  title: string;
  items: string[];
}

export interface CurCourse {
  grade: number;
  subject: CurSubject;
  /** Name of the school subject for that grade (e.g. "KHTN 8 – phần Hóa học"). */
  name: string;
  units: CurUnit[];
}

const u = (title: string, items: string): CurUnit => ({ title, items: items.split(';').map((s) => s.trim()).filter(Boolean) });
const c = (grade: number, subject: CurSubject, name: string, units: CurUnit[]): CurCourse => ({ grade, subject, name, units });

export const CURRICULUM: CurCourse[] = [
  /* ------------------------------- TOÁN ------------------------------- */
  c(1, 'math', 'Toán 1', [
    u('Các số từ 0 đến 10', 'Đếm, đọc, viết các số; So sánh số, dấu >, <, =; Mấy và mấy (tách, gộp số)'),
    u('Làm quen với một số hình phẳng', 'Hình vuông, hình tròn, hình tam giác, hình chữ nhật; Xếp, ghép hình'),
    u('Phép cộng, phép trừ trong phạm vi 10', 'Phép cộng; Phép trừ; Bảng cộng, bảng trừ trong phạm vi 10'),
    u('Làm quen với một số hình khối', 'Khối lập phương, khối hộp chữ nhật; Vị trí, định hướng trong không gian'),
    u('Các số trong phạm vi 100', 'Số có hai chữ số; Chục và đơn vị; So sánh số có hai chữ số; Bảng các số từ 1 đến 100'),
    u('Độ dài và đo độ dài', 'Dài hơn, ngắn hơn; Đơn vị đo độ dài xăng-ti-mét; Thực hành đo độ dài'),
    u('Phép cộng, phép trừ (không nhớ) trong phạm vi 100', 'Cộng, trừ số có hai chữ số với số có một chữ số; Cộng, trừ số có hai chữ số'),
    u('Thời gian, giờ và lịch', 'Xem giờ đúng trên đồng hồ; Các ngày trong tuần'),
  ]),
  c(2, 'math', 'Toán 2', [
    u('Ôn tập và bổ sung', 'Số hạng, tổng; Số bị trừ, số trừ, hiệu; Tia số, số liền trước, số liền sau'),
    u('Phép cộng, phép trừ trong phạm vi 20', 'Phép cộng (qua 10); Phép trừ (qua 10); Bài toán về thêm, bớt một số đơn vị'),
    u('Làm quen với khối lượng, dung tích', 'Nặng hơn, nhẹ hơn; Ki-lô-gam; Lít'),
    u('Phép cộng, phép trừ (có nhớ) trong phạm vi 100', 'Cộng, trừ có nhớ số có hai chữ số; Bài toán nhiều hơn, ít hơn'),
    u('Hình phẳng, hình khối', 'Điểm, đoạn thẳng; Đường thẳng, đường cong, đường gấp khúc; Hình tứ giác; Khối trụ, khối cầu'),
    u('Ngày – giờ, giờ – phút, ngày – tháng', 'Xem đồng hồ; Xem lịch'),
    u('Phép nhân, phép chia', 'Thừa số, tích; Số bị chia, số chia, thương; Bảng nhân 2, bảng nhân 5; Bảng chia 2, bảng chia 5'),
    u('Các số trong phạm vi 1000', 'Đơn vị, chục, trăm, nghìn; Số có ba chữ số; So sánh các số có ba chữ số'),
    u('Độ dài và đơn vị đo độ dài, tiền Việt Nam', 'Đề-xi-mét, mét, ki-lô-mét; Giới thiệu tiền Việt Nam'),
    u('Phép cộng, phép trừ trong phạm vi 1000', 'Cộng, trừ không nhớ và có nhớ số có ba chữ số'),
    u('Làm quen với yếu tố thống kê, xác suất', 'Thu thập, phân loại, kiểm đếm số liệu; Biểu đồ tranh; Chắc chắn, có thể, không thể'),
  ]),
  c(3, 'math', 'Toán 3', [
    u('Bảng nhân, bảng chia', 'Bảng nhân, bảng chia 3, 4, 6, 7, 8, 9; Một phần mấy; Bài toán giải bằng hai bước tính'),
    u('Làm quen với hình phẳng, hình khối', 'Điểm ở giữa, trung điểm của đoạn thẳng; Hình tròn: tâm, bán kính, đường kính; Góc vuông, góc không vuông; Hình tam giác, hình tứ giác, hình chữ nhật, hình vuông; Khối lập phương, khối hộp chữ nhật'),
    u('Phép nhân, phép chia trong phạm vi 100 và 1000', 'Nhân số có hai, ba chữ số với số có một chữ số; Phép chia hết, phép chia có dư; Biểu thức số, tính giá trị biểu thức'),
    u('Một số đơn vị đo', 'Mi-li-mét; Gam; Mi-li-lít; Nhiệt độ, độ C'),
    u('Các số đến 10 000 và 100 000', 'Số có bốn, năm chữ số; So sánh; Làm tròn số; Số La Mã'),
    u('Chu vi và diện tích', 'Chu vi hình tam giác, tứ giác, chữ nhật, vuông; Diện tích, xăng-ti-mét vuông; Diện tích hình chữ nhật, hình vuông'),
    u('Cộng, trừ, nhân, chia trong phạm vi 100 000', 'Phép cộng, trừ; Nhân, chia số có năm chữ số với số có một chữ số'),
    u('Thời gian, tiền và thống kê', 'Xem đồng hồ chính xác đến phút; Tháng – năm; Tiền Việt Nam; Bảng số liệu thống kê; Khả năng xảy ra của một sự kiện'),
  ]),
  c(4, 'math', 'Toán 4', [
    u('Số có nhiều chữ số', 'Hàng và lớp; Số có sáu chữ số, lớp triệu; So sánh, làm tròn số; Dãy số tự nhiên'),
    u('Góc và đơn vị đo góc', 'Đo góc, đơn vị độ; Góc nhọn, góc tù, góc bẹt'),
    u('Đường thẳng vuông góc, song song', 'Hai đường thẳng vuông góc; Hai đường thẳng song song; Hình bình hành, hình thoi'),
    u('Một số đơn vị đo đại lượng', 'Yến, tạ, tấn; Đề-xi-mét vuông, mét vuông, mi-li-mét vuông; Giây, thế kỉ'),
    u('Phép tính với số tự nhiên', 'Cộng, trừ số có nhiều chữ số; Nhân với số có một, hai chữ số; Chia cho số có một, hai chữ số; Tính chất giao hoán, kết hợp, phân phối'),
    u('Biểu thức chứa chữ và bài toán điển hình', 'Biểu thức chứa một, hai, ba chữ; Trung bình cộng; Tìm hai số khi biết tổng và hiệu'),
    u('Phân số', 'Khái niệm phân số; Tính chất cơ bản; Rút gọn, quy đồng mẫu số; So sánh phân số; Cộng, trừ, nhân, chia phân số'),
    u('Thống kê và xác suất', 'Dãy số liệu thống kê; Biểu đồ cột; Số lần xuất hiện của một sự kiện'),
  ]),
  c(5, 'math', 'Toán 5', [
    u('Ôn tập và bổ sung về phân số', 'Phân số thập phân; Hỗn số; Ôn tập phép tính với phân số'),
    u('Số thập phân', 'Khái niệm, đọc, viết số thập phân; So sánh; Làm tròn số thập phân; Viết số đo đại lượng dưới dạng số thập phân'),
    u('Phép tính với số thập phân', 'Cộng, trừ, nhân, chia số thập phân; Nhân, chia nhẩm với 10, 100, 0,1, 0,01'),
    u('Tỉ số và tỉ số phần trăm', 'Tỉ số; Tìm hai số khi biết tổng (hiệu) và tỉ số; Tỉ lệ bản đồ; Tỉ số phần trăm và ứng dụng'),
    u('Hình phẳng', 'Hình tam giác, diện tích hình tam giác; Hình thang, diện tích hình thang; Đường tròn, chu vi và diện tích hình tròn'),
    u('Hình khối và thể tích', 'Hình hộp chữ nhật, hình lập phương, hình trụ; Diện tích xung quanh, toàn phần; Xăng-ti-mét khối, đề-xi-mét khối, mét khối; Thể tích hình hộp chữ nhật, hình lập phương'),
    u('Số đo thời gian, vận tốc', 'Cộng, trừ, nhân, chia số đo thời gian; Vận tốc, quãng đường, thời gian của chuyển động đều'),
    u('Thống kê và xác suất', 'Biểu đồ hình quạt tròn; Tỉ số mô tả số lần lặp lại của một khả năng'),
  ]),
  c(6, 'math', 'Toán 6', [
    u('Tập hợp các số tự nhiên', 'Tập hợp; Ghi số tự nhiên, hệ thập phân; Phép tính, lũy thừa với số mũ tự nhiên; Thứ tự thực hiện phép tính'),
    u('Tính chia hết trong tập số tự nhiên', 'Dấu hiệu chia hết cho 2, 5, 3, 9; Số nguyên tố, hợp số, phân tích ra thừa số nguyên tố; Ước chung, ƯCLN; Bội chung, BCNN'),
    u('Số nguyên', 'Tập hợp số nguyên; Thứ tự; Cộng, trừ, nhân, chia hết số nguyên; Quy tắc dấu ngoặc'),
    u('Một số hình phẳng trong thực tiễn', 'Tam giác đều, hình vuông, lục giác đều; Hình chữ nhật, hình thoi, hình bình hành, hình thang cân; Chu vi và diện tích'),
    u('Tính đối xứng của hình phẳng', 'Hình có trục đối xứng; Hình có tâm đối xứng; Đối xứng trong thực tiễn'),
    u('Phân số', 'Mở rộng phân số, phân số bằng nhau; So sánh phân số, hỗn số dương; Phép tính với phân số; Hai bài toán về phân số'),
    u('Số thập phân', 'Số thập phân; Tính toán với số thập phân; Làm tròn và ước lượng; Tỉ số và tỉ số phần trăm'),
    u('Những hình hình học cơ bản', 'Điểm, đường thẳng; Điểm nằm giữa hai điểm, tia; Đoạn thẳng, độ dài đoạn thẳng, trung điểm; Góc, số đo góc'),
    u('Dữ liệu và xác suất thực nghiệm', 'Thu thập, phân loại dữ liệu; Bảng thống kê, biểu đồ tranh, biểu đồ cột (kép); Kết quả có thể và sự kiện; Xác suất thực nghiệm'),
  ]),
  c(7, 'math', 'Toán 7', [
    u('Số hữu tỉ', 'Tập hợp số hữu tỉ; Cộng, trừ, nhân, chia; Lũy thừa với số mũ tự nhiên; Quy tắc chuyển vế'),
    u('Số thực', 'Số thập phân vô hạn tuần hoàn; Số vô tỉ, căn bậc hai số học; Số thực, giá trị tuyệt đối'),
    u('Góc và đường thẳng song song', 'Góc ở vị trí đặc biệt, tia phân giác; Hai đường thẳng song song và dấu hiệu nhận biết; Tiên đề Euclid; Định lí và chứng minh định lí'),
    u('Tam giác bằng nhau', 'Tổng các góc trong tam giác; Các trường hợp bằng nhau của tam giác (c.c.c, c.g.c, g.c.g); Tam giác cân; Đường trung trực của đoạn thẳng'),
    u('Thu thập và biểu diễn dữ liệu', 'Thu thập, phân loại dữ liệu; Biểu đồ hình quạt tròn; Biểu đồ đoạn thẳng'),
    u('Tỉ lệ thức và đại lượng tỉ lệ', 'Tỉ lệ thức; Tính chất dãy tỉ số bằng nhau; Đại lượng tỉ lệ thuận; Đại lượng tỉ lệ nghịch'),
    u('Biểu thức đại số và đa thức một biến', 'Biểu thức đại số; Đa thức một biến, nghiệm của đa thức; Cộng, trừ, nhân, chia đa thức một biến'),
    u('Làm quen với biến cố và xác suất', 'Biến cố chắc chắn, không thể, ngẫu nhiên; Xác suất của biến cố'),
    u('Quan hệ giữa các yếu tố trong tam giác', 'Quan hệ giữa góc và cạnh đối diện, bất đẳng thức tam giác; Đường vuông góc và đường xiên; Sự đồng quy của ba đường trung tuyến, phân giác, trung trực, đường cao'),
    u('Một số hình khối trong thực tiễn', 'Hình hộp chữ nhật, hình lập phương; Hình lăng trụ đứng tam giác, tứ giác; Diện tích xung quanh, thể tích'),
  ]),
  c(8, 'math', 'Toán 8', [
    u('Đa thức', 'Đơn thức, đa thức nhiều biến; Cộng, trừ, nhân, chia đa thức'),
    u('Hằng đẳng thức đáng nhớ và ứng dụng', 'Hiệu hai bình phương, bình phương một tổng (hiệu); Lập phương một tổng (hiệu); Tổng, hiệu hai lập phương; Phân tích đa thức thành nhân tử'),
    u('Tứ giác', 'Tứ giác; Hình thang cân; Hình bình hành; Hình chữ nhật; Hình thoi, hình vuông'),
    u('Định lí Thalès', 'Định lí Thalès trong tam giác; Đường trung bình của tam giác; Tính chất đường phân giác'),
    u('Dữ liệu và biểu đồ', 'Thu thập, phân loại dữ liệu; Mô tả và biểu diễn dữ liệu; Phân tích số liệu thống kê dựa vào biểu đồ'),
    u('Phân thức đại số', 'Phân thức, tính chất cơ bản; Cộng, trừ, nhân, chia phân thức'),
    u('Phương trình bậc nhất và hàm số bậc nhất', 'Phương trình bậc nhất một ẩn; Giải bài toán bằng cách lập phương trình; Khái niệm hàm số, đồ thị; Hàm số bậc nhất $y = ax + b$, hệ số góc'),
    u('Mở đầu về tính xác suất của biến cố', 'Kết quả thuận lợi; Xác suất lí thuyết và xác suất thực nghiệm'),
    u('Tam giác đồng dạng', 'Các trường hợp đồng dạng của tam giác; Định lí Pythagore và ứng dụng; Hình đồng dạng'),
    u('Một số hình khối trong thực tiễn', 'Hình chóp tam giác đều; Hình chóp tứ giác đều; Diện tích xung quanh, thể tích'),
  ]),
  c(9, 'math', 'Toán 9', [
    u('Phương trình và hệ hai phương trình bậc nhất hai ẩn', 'Phương trình bậc nhất hai ẩn; Giải hệ bằng phương pháp thế, cộng đại số; Giải bài toán bằng cách lập hệ phương trình'),
    u('Phương trình và bất phương trình bậc nhất một ẩn', 'Phương trình quy về bậc nhất (tích, chứa ẩn ở mẫu); Bất đẳng thức và tính chất; Bất phương trình bậc nhất một ẩn'),
    u('Căn bậc hai và căn bậc ba', 'Căn bậc hai, căn thức bậc hai; Khai căn một tích, một thương; Biến đổi đơn giản biểu thức chứa căn; Căn bậc ba'),
    u('Hệ thức lượng trong tam giác vuông', 'Tỉ số lượng giác của góc nhọn; Hệ thức giữa cạnh và góc; Giải tam giác vuông'),
    u('Đường tròn', 'Mở đầu về đường tròn; Cung và dây; Độ dài cung, diện tích hình quạt, hình vành khuyên; Vị trí tương đối của đường thẳng và đường tròn, tiếp tuyến; Vị trí tương đối của hai đường tròn'),
    u('Hàm số $y = ax^2$ và phương trình bậc hai một ẩn', 'Hàm số $y = ax^2$ và đồ thị; Phương trình bậc hai, công thức nghiệm; Định lí Viète; Giải bài toán bằng cách lập phương trình'),
    u('Tần số và tần số tương đối', 'Bảng, biểu đồ tần số; Bảng, biểu đồ tần số tương đối; Tần số ghép nhóm'),
    u('Xác suất của biến cố trong mô hình đơn giản', 'Phép thử và không gian mẫu; Xác suất của biến cố'),
    u('Đường tròn ngoại tiếp, nội tiếp', 'Góc nội tiếp; Đường tròn ngoại tiếp, nội tiếp tam giác; Tứ giác nội tiếp; Đa giác đều, phép quay'),
    u('Một số hình khối trong thực tiễn', 'Hình trụ, hình nón; Hình cầu; Diện tích, thể tích'),
  ]),
  c(10, 'math', 'Toán 10', [
    u('Mệnh đề và tập hợp', 'Mệnh đề, mệnh đề chứa biến, phủ định; Tập hợp, các phép toán trên tập hợp'),
    u('Bất phương trình và hệ bất phương trình bậc nhất hai ẩn', 'Bất phương trình bậc nhất hai ẩn; Hệ và miền nghiệm; Ứng dụng tìm giá trị lớn nhất, nhỏ nhất'),
    u('Hệ thức lượng trong tam giác', 'Giá trị lượng giác của góc từ $0^\\circ$ đến $180^\\circ$; Định lí côsin, định lí sin; Giải tam giác, công thức diện tích'),
    u('Vectơ', 'Khái niệm vectơ; Tổng, hiệu, tích vectơ với một số; Vectơ trong mặt phẳng tọa độ; Tích vô hướng'),
    u('Các số đặc trưng của mẫu số liệu không ghép nhóm', 'Số gần đúng, sai số; Số trung bình, trung vị, tứ phân vị, mốt; Khoảng biến thiên, phương sai, độ lệch chuẩn'),
    u('Hàm số, đồ thị và ứng dụng', 'Hàm số và đồ thị; Hàm số bậc hai, parabol; Dấu của tam thức bậc hai; Giải bất phương trình bậc hai; Phương trình quy về phương trình bậc hai'),
    u('Phương pháp tọa độ trong mặt phẳng', 'Tọa độ của vectơ; Phương trình đường thẳng; Vị trí tương đối, góc, khoảng cách; Đường tròn; Ba đường conic (elip, hypebol, parabol)'),
    u('Đại số tổ hợp', 'Quy tắc cộng, quy tắc nhân; Hoán vị, chỉnh hợp, tổ hợp; Nhị thức Newton'),
    u('Tính xác suất theo định nghĩa cổ điển', 'Biến cố và định nghĩa cổ điển của xác suất; Thực hành tính xác suất'),
  ]),
  c(11, 'math', 'Toán 11', [
    u('Hàm số lượng giác và phương trình lượng giác', 'Giá trị lượng giác của góc lượng giác; Công thức lượng giác; Hàm số lượng giác; Phương trình lượng giác cơ bản'),
    u('Dãy số, cấp số cộng và cấp số nhân', 'Dãy số; Cấp số cộng; Cấp số nhân'),
    u('Số đặc trưng xu thế trung tâm của mẫu số liệu ghép nhóm', 'Mẫu số liệu ghép nhóm; Số trung bình, trung vị, tứ phân vị, mốt'),
    u('Quan hệ song song trong không gian', 'Đường thẳng và mặt phẳng; Hai đường thẳng song song; Đường thẳng và mặt phẳng song song; Hai mặt phẳng song song; Phép chiếu song song'),
    u('Giới hạn, hàm số liên tục', 'Giới hạn của dãy số; Giới hạn của hàm số; Hàm số liên tục'),
    u('Hàm số mũ và hàm số logarit', 'Lũy thừa với số mũ thực; Logarit; Hàm số mũ, hàm số logarit; Phương trình, bất phương trình mũ và logarit'),
    u('Quan hệ vuông góc trong không gian', 'Hai đường thẳng vuông góc; Đường thẳng vuông góc với mặt phẳng; Phép chiếu vuông góc, góc giữa đường thẳng và mặt phẳng; Hai mặt phẳng vuông góc; Khoảng cách; Thể tích'),
    u('Các quy tắc tính xác suất', 'Biến cố giao, biến cố độc lập; Công thức cộng xác suất; Công thức nhân xác suất cho hai biến cố độc lập'),
    u('Đạo hàm', 'Định nghĩa và ý nghĩa của đạo hàm; Các quy tắc tính đạo hàm; Đạo hàm cấp hai'),
  ]),
  c(12, 'math', 'Toán 12', [
    u('Ứng dụng đạo hàm để khảo sát và vẽ đồ thị hàm số', 'Tính đơn điệu và cực trị; Giá trị lớn nhất, nhỏ nhất; Đường tiệm cận; Khảo sát và vẽ đồ thị; Ứng dụng giải bài toán thực tế'),
    u('Vectơ và hệ trục tọa độ trong không gian', 'Vectơ trong không gian; Hệ trục tọa độ; Biểu thức tọa độ của các phép toán vectơ'),
    u('Số đặc trưng đo mức độ phân tán của mẫu số liệu ghép nhóm', 'Khoảng biến thiên, khoảng tứ phân vị; Phương sai, độ lệch chuẩn'),
    u('Nguyên hàm và tích phân', 'Nguyên hàm; Tích phân; Ứng dụng hình học của tích phân (diện tích, thể tích)'),
    u('Phương pháp tọa độ trong không gian', 'Phương trình mặt phẳng; Phương trình đường thẳng; Công thức tính góc; Phương trình mặt cầu'),
    u('Xác suất có điều kiện', 'Xác suất có điều kiện; Công thức xác suất toàn phần; Công thức Bayes'),
  ]),

  /* ------------------------------ TIN HỌC ------------------------------ */
  c(3, 'cs', 'Tin học 3', [
    u('Máy tính và em', 'Thông tin và xử lí thông tin; Các thành phần cơ bản của máy tính; Làm việc với máy tính: tư thế ngồi, chuột, bàn phím'),
    u('Mạng máy tính và Internet', 'Xem tin tức, giải trí trên Internet; Thông tin trên trang web'),
    u('Tổ chức lưu trữ, tìm kiếm thông tin', 'Sắp xếp để dễ tìm kiếm; Sơ đồ hình cây, tổ chức thông tin trong máy tính'),
    u('Đạo đức, pháp luật và văn hóa trong môi trường số', 'Bảo vệ thông tin cá nhân và gia đình'),
    u('Ứng dụng tin học', 'Làm quen với phần mềm trình chiếu; Luyện gõ bàn phím đúng cách; Phần mềm học tập'),
    u('Giải quyết vấn đề với sự trợ giúp của máy tính', 'Thực hiện công việc theo các bước; Nhiệm vụ của em và sự trợ giúp của máy tính'),
  ]),
  c(4, 'cs', 'Tin học 4', [
    u('Máy tính và em', 'Phần cứng và phần mềm; Gõ bàn phím đúng cách'),
    u('Mạng máy tính và Internet', 'Thông tin trên trang web; Tìm kiếm thông tin trên Internet'),
    u('Tổ chức lưu trữ, tìm kiếm thông tin', 'Tổ chức cây thư mục; Thao tác với tệp và thư mục'),
    u('Đạo đức, pháp luật và văn hóa trong môi trường số', 'Bản quyền sử dụng phần mềm'),
    u('Ứng dụng tin học', 'Tạo bài trình chiếu; Định dạng, hiệu ứng; Soạn thảo văn bản tiếng Việt'),
    u('Giải quyết vấn đề với sự trợ giúp của máy tính (Scratch)', 'Làm quen với Scratch; Tạo chương trình đơn giản; Sự kiện, lệnh lặp'),
  ]),
  c(5, 'cs', 'Tin học 5', [
    u('Máy tính và em', 'Những việc máy tính có thể làm; Em có thể làm gì với máy tính'),
    u('Mạng máy tính và Internet', 'Tìm kiếm thông tin trên website; Thông tin có ích và có hại'),
    u('Tổ chức lưu trữ, tìm kiếm thông tin', 'Cây thư mục; Tìm kiếm tệp và thư mục'),
    u('Đạo đức, pháp luật và văn hóa trong môi trường số', 'Bảo vệ thông tin cá nhân khi dùng Internet; Tôn trọng bản quyền'),
    u('Ứng dụng tin học', 'Soạn thảo văn bản: định dạng, chèn hình ảnh, bảng; Thiết kế sản phẩm số đơn giản'),
    u('Lập trình trực quan (Scratch)', 'Biến và kiểu dữ liệu đơn giản; Cấu trúc rẽ nhánh; Cấu trúc lặp; Chạy thử và sửa lỗi chương trình'),
  ]),
  c(6, 'cs', 'Tin học 6', [
    u('Máy tính và cộng đồng', 'Thông tin và dữ liệu; Xử lí thông tin; Biểu diễn thông tin bằng bit, đơn vị đo dung lượng'),
    u('Mạng máy tính và Internet', 'Mạng máy tính; Internet và lợi ích'),
    u('Tổ chức lưu trữ, tìm kiếm và trao đổi thông tin', 'Mạng thông tin toàn cầu (WWW); Máy tìm kiếm; Thư điện tử'),
    u('Đạo đức, pháp luật và văn hóa trong môi trường số', 'An toàn thông tin trên Internet'),
    u('Ứng dụng tin học', 'Sơ đồ tư duy; Định dạng văn bản; Trình bày thông tin ở dạng bảng; Tìm kiếm và thay thế'),
    u('Giải quyết vấn đề với sự trợ giúp của máy tính', 'Thuật toán và mô tả thuật toán; Cấu trúc tuần tự, rẽ nhánh, lặp; Chương trình máy tính'),
  ]),
  c(7, 'cs', 'Tin học 7', [
    u('Máy tính và cộng đồng', 'Thiết bị vào – ra; Phần mềm máy tính, hệ điều hành; Quản lí dữ liệu trong máy tính'),
    u('Tổ chức lưu trữ, tìm kiếm và trao đổi thông tin', 'Mạng xã hội và một số kênh trao đổi thông tin'),
    u('Đạo đức, pháp luật và văn hóa trong môi trường số', 'Văn hóa ứng xử qua phương tiện truyền thông số'),
    u('Ứng dụng tin học', 'Bảng tính điện tử: công thức, hàm SUM, AVERAGE, MAX, MIN, COUNT; Định dạng bảng tính; Phần mềm trình chiếu nâng cao'),
    u('Giải quyết vấn đề với sự trợ giúp của máy tính', 'Thuật toán tìm kiếm tuần tự; Thuật toán tìm kiếm nhị phân; Thuật toán sắp xếp (nổi bọt, chọn)'),
  ]),
  c(8, 'cs', 'Tin học 8', [
    u('Máy tính và cộng đồng', 'Lịch sử phát triển của máy tính'),
    u('Tổ chức lưu trữ, tìm kiếm và trao đổi thông tin', 'Đặc điểm của thông tin trong môi trường số; Thông tin với giải quyết vấn đề'),
    u('Đạo đức, pháp luật và văn hóa trong môi trường số', 'Đạo đức và văn hóa trong sử dụng công nghệ kĩ thuật số'),
    u('Ứng dụng tin học', 'Bảng tính: địa chỉ tương đối, tuyệt đối, sắp xếp, lọc, biểu đồ; Soạn thảo nâng cao: danh sách, đầu trang, chân trang; Phần mềm chỉnh sửa ảnh'),
    u('Giải quyết vấn đề với sự trợ giúp của máy tính', 'Biến, hằng, biểu thức trong chương trình; Cấu trúc điều khiển; Chạy thử và tìm lỗi'),
    u('Hướng nghiệp với tin học', 'Tin học và ngành nghề'),
  ]),
  c(9, 'cs', 'Tin học 9', [
    u('Máy tính và cộng đồng', 'Thế giới thiết bị số; Vai trò của máy tính trong đời sống'),
    u('Tổ chức lưu trữ, tìm kiếm và trao đổi thông tin', 'Đánh giá chất lượng thông tin khi giải quyết vấn đề'),
    u('Đạo đức, pháp luật và văn hóa trong môi trường số', 'Một số vấn đề pháp lí về sử dụng dịch vụ Internet'),
    u('Ứng dụng tin học', 'Bảng tính: hàm điều kiện IF, COUNTIF, SUMIF; Xác thực dữ liệu; Phần mềm làm video'),
    u('Giải quyết vấn đề với sự trợ giúp của máy tính', 'Giải quyết vấn đề bằng máy tính; Mô phỏng; Thuật toán, chương trình và kiểm thử'),
    u('Hướng nghiệp với tin học', 'Một số nghề trong lĩnh vực tin học'),
  ]),
  c(10, 'cs', 'Tin học 10', [
    u('Máy tính và xã hội tri thức', 'Thông tin và xử lí thông tin; Biểu diễn thông tin, hệ nhị phân, dữ liệu logic; Vai trò của thiết bị thông minh, Internet of Things'),
    u('Mạng máy tính và Internet', 'Mạng máy tính trong cuộc sống; Thực hành sử dụng dịch vụ trên Internet'),
    u('Đạo đức, pháp luật và văn hóa trong môi trường số', 'Ứng xử trên mạng; Bản quyền, Luật Công nghệ thông tin'),
    u('Ứng dụng tin học', 'Phần mềm thiết kế đồ họa (Inkscape)'),
    u('Giải quyết vấn đề với sự trợ giúp của máy tính (Python)', 'Ngôn ngữ lập trình bậc cao và Python; Biến, kiểu dữ liệu, lệnh gán; Câu lệnh rẽ nhánh if; Lệnh lặp for, while; Hàm và tham số; Kiểu danh sách (list); Xâu kí tự (string); Kiểm thử và gỡ lỗi chương trình'),
    u('Hướng nghiệp với tin học', 'Nhóm nghề thiết kế và lập trình'),
  ]),
  c(11, 'cs', 'Tin học 11', [
    u('Máy tính và xã hội tri thức', 'Hệ điều hành; Phần mềm nguồn mở; Bên trong máy tính'),
    u('Tổ chức lưu trữ, tìm kiếm và trao đổi thông tin', 'Lưu trữ và chia sẻ tệp tin trên Internet; Tìm kiếm và trao đổi thông tin'),
    u('Giới thiệu các hệ cơ sở dữ liệu', 'Lưu trữ dữ liệu và khai thác thông tin; Cơ sở dữ liệu quan hệ; Hệ quản trị CSDL, ngôn ngữ SQL'),
    u('Kĩ thuật lập trình (định hướng Khoa học máy tính)', 'Dữ liệu mảng một chiều, hai chiều; Thuật toán tìm kiếm; Thuật toán sắp xếp; Độ phức tạp thời gian của thuật toán; Kiểm thử và đánh giá chương trình; Lập trình mô-đun, thiết kế chương trình'),
    u('Ứng dụng tin học (định hướng Tin học ứng dụng)', 'Phần mềm chỉnh sửa ảnh; Phần mềm làm video'),
  ]),
  c(12, 'cs', 'Tin học 12', [
    u('Máy tính và xã hội tri thức', 'Giới thiệu trí tuệ nhân tạo (AI); Ứng dụng và cảnh báo về AI'),
    u('Mạng máy tính và Internet', 'Thiết bị mạng; Giao thức mạng TCP/IP; Kết nối và chia sẻ tài nguyên'),
    u('Đạo đức, pháp luật và văn hóa trong môi trường số', 'Giao tiếp an toàn trên Internet; Ứng xử văn minh trong môi trường số'),
    u('Ứng dụng tin học', 'Tạo trang web với HTML; Định dạng bằng CSS; Bảng, biểu mẫu, đa phương tiện trên web'),
    u('Giải quyết vấn đề với sự trợ giúp của máy tính (định hướng KHMT)', 'Học máy; Khoa học dữ liệu; Mô phỏng trong giải quyết vấn đề'),
    u('Hướng nghiệp với tin học', 'Nhóm nghề quản trị, an toàn thông tin; Nhóm nghề ứng dụng tin học'),
  ]),

  /* ------------------------- KHOA HỌC (lớp 4–5) ------------------------- */
  c(4, 'science', 'Khoa học 4', [
    u('Chất', 'Tính chất của nước, nước và ô nhiễm; Không khí: thành phần, vai trò, ô nhiễm không khí'),
    u('Năng lượng', 'Ánh sáng và sự truyền ánh sáng, vật trong suốt, bóng của vật; Âm thanh và sự lan truyền âm thanh; Nhiệt độ, vật dẫn nhiệt và cách nhiệt'),
    u('Thực vật và động vật', 'Nhu cầu sống của thực vật, động vật; Chăm sóc cây trồng, vật nuôi'),
    u('Nấm', 'Nấm có lợi và nấm có hại'),
    u('Con người và sức khỏe', 'Các nhóm chất dinh dưỡng; Chế độ ăn uống cân bằng; Phòng tránh đuối nước'),
    u('Sinh vật và môi trường', 'Chuỗi thức ăn; Vai trò của thực vật trong chuỗi thức ăn'),
  ]),
  c(5, 'science', 'Khoa học 5', [
    u('Chất', 'Thành phần và vai trò của đất; Ô nhiễm, xói mòn đất; Hỗn hợp và dung dịch; Sự biến đổi trạng thái và biến đổi hóa học của chất'),
    u('Năng lượng', 'Vai trò của năng lượng; Năng lượng điện, mạch điện đơn giản, vật dẫn điện; Sử dụng năng lượng điện an toàn, tiết kiệm; Năng lượng chất đốt, mặt trời, gió, nước chảy'),
    u('Thực vật và động vật', 'Sự sinh sản của thực vật có hoa; Sự sinh sản và phát triển của động vật'),
    u('Vi khuẩn', 'Vi khuẩn có ích và gây bệnh'),
    u('Con người và sức khỏe', 'Sự sinh sản và các giai đoạn phát triển của con người; Tuổi dậy thì; Phòng tránh bị xâm hại'),
    u('Sinh vật và môi trường', 'Vai trò của môi trường; Bảo vệ môi trường'),
  ]),

  /* --------------------------- VẬT LÝ (KHTN, Lý) --------------------------- */
  c(6, 'physics', 'KHTN 6 – phần Vật lý', [
    u('Mở đầu: đo lường', 'An toàn trong phòng thực hành; Sử dụng kính lúp, kính hiển vi; Đo chiều dài, khối lượng, thời gian; Thang nhiệt độ Celsius, đo nhiệt độ'),
    u('Lực', 'Lực và biểu diễn lực; Lực tiếp xúc và lực không tiếp xúc; Ma sát; Khối lượng và trọng lượng; Biến dạng của lò xo'),
    u('Năng lượng và cuộc sống', 'Các dạng năng lượng; Sự chuyển hóa năng lượng; Năng lượng hao phí; Năng lượng tái tạo, tiết kiệm năng lượng'),
    u('Trái Đất và bầu trời', 'Chuyển động nhìn thấy của Mặt Trời; Các hình dạng nhìn thấy của Mặt Trăng; Hệ Mặt Trời và Ngân Hà'),
  ]),
  c(7, 'physics', 'KHTN 7 – phần Vật lý', [
    u('Tốc độ', 'Tốc độ chuyển động; Đo tốc độ; Đồ thị quãng đường – thời gian; Tốc độ và an toàn giao thông'),
    u('Âm thanh', 'Mô tả sóng âm; Độ to và độ cao của âm; Phản xạ âm, chống ô nhiễm tiếng ồn'),
    u('Ánh sáng', 'Năng lượng ánh sáng, tia sáng, vùng tối; Sự phản xạ ánh sáng; Ảnh của vật qua gương phẳng'),
    u('Từ', 'Nam châm; Từ trường, từ trường Trái Đất; Nam châm điện'),
  ]),
  c(8, 'physics', 'KHTN 8 – phần Vật lý', [
    u('Khối lượng riêng và áp suất', 'Khối lượng riêng; Áp suất trên một bề mặt; Áp suất chất lỏng, áp suất khí quyển; Lực đẩy Archimedes'),
    u('Tác dụng làm quay của lực', 'Moment lực; Đòn bẩy và ứng dụng'),
    u('Điện', 'Hiện tượng nhiễm điện; Dòng điện, nguồn điện; Mạch điện đơn giản; Tác dụng của dòng điện; Cường độ dòng điện và hiệu điện thế'),
    u('Nhiệt', 'Năng lượng nhiệt và nội năng; Đo năng lượng nhiệt; Dẫn nhiệt, đối lưu, bức xạ nhiệt; Sự nở vì nhiệt'),
  ]),
  c(9, 'physics', 'KHTN 9 – phần Vật lý', [
    u('Năng lượng cơ học', 'Động năng, thế năng; Cơ năng; Công và công suất'),
    u('Ánh sáng', 'Khúc xạ ánh sáng; Phản xạ toàn phần; Lăng kính, màu sắc ánh sáng; Thấu kính, ảnh tạo bởi thấu kính; Kính lúp'),
    u('Điện', 'Điện trở, định luật Ohm; Đoạn mạch nối tiếp và song song; Năng lượng của dòng điện và công suất điện'),
    u('Điện từ', 'Cảm ứng điện từ; Nguyên tắc tạo ra dòng điện xoay chiều; Tác dụng của dòng điện xoay chiều'),
    u('Năng lượng với cuộc sống', 'Vòng năng lượng trên Trái Đất; Năng lượng hóa thạch và năng lượng tái tạo'),
  ]),
  c(10, 'physics', 'Vật lý 10', [
    u('Mở đầu', 'Đối tượng nghiên cứu của vật lý; Vấn đề an toàn; Sai số trong phép đo'),
    u('Mô tả chuyển động', 'Độ dịch chuyển và quãng đường; Tốc độ và vận tốc; Đồ thị độ dịch chuyển – thời gian'),
    u('Chuyển động biến đổi', 'Gia tốc; Chuyển động thẳng biến đổi đều; Sự rơi tự do; Chuyển động ném'),
    u('Ba định luật Newton', 'Tổng hợp và phân tích lực; Định luật I, II, III Newton; Trọng lực, lực căng; Lực ma sát; Lực cản và lực nâng; Lực đẩy Archimedes'),
    u('Moment lực, cân bằng', 'Moment lực; Điều kiện cân bằng của vật'),
    u('Năng lượng, công và công suất', 'Năng lượng và công; Công suất, hiệu suất; Động năng, thế năng; Định luật bảo toàn cơ năng'),
    u('Động lượng', 'Động lượng; Định luật bảo toàn động lượng; Va chạm'),
    u('Chuyển động tròn', 'Động học của chuyển động tròn đều; Gia tốc hướng tâm, lực hướng tâm'),
    u('Biến dạng của vật rắn', 'Biến dạng kéo, nén; Định luật Hooke'),
  ]),
  c(11, 'physics', 'Vật lý 11', [
    u('Dao động', 'Dao động điều hòa; Mô tả dao động bằng đồ thị; Vận tốc, gia tốc; Năng lượng trong dao động điều hòa; Dao động tắt dần, dao động cưỡng bức, cộng hưởng'),
    u('Sóng', 'Mô tả sóng; Sóng dọc và sóng ngang; Sóng điện từ; Giao thoa sóng kết hợp; Sóng dừng; Đo tốc độ truyền âm'),
    u('Điện trường', 'Lực tương tác giữa các điện tích (định luật Coulomb); Điện trường; Điện trường đều; Điện thế và thế năng điện; Tụ điện và điện dung'),
    u('Dòng điện, mạch điện', 'Cường độ dòng điện; Điện trở, định luật Ohm; Nguồn điện, suất điện động và điện trở trong; Năng lượng điện, công suất điện'),
  ]),
  c(12, 'physics', 'Vật lý 12', [
    u('Vật lý nhiệt', 'Cấu trúc của chất, sự chuyển thể; Nội năng, định luật I của nhiệt động lực học; Thang nhiệt độ, nhiệt kế; Nhiệt dung riêng, nhiệt nóng chảy riêng, nhiệt hóa hơi riêng'),
    u('Khí lí tưởng', 'Mô hình động học phân tử chất khí; Định luật Boyle, định luật Charles; Phương trình trạng thái khí lí tưởng; Áp suất khí theo mô hình động học phân tử, động năng phân tử'),
    u('Từ trường', 'Từ trường, lực từ tác dụng lên dây dẫn mang dòng điện; Cảm ứng từ; Từ thông, hiện tượng cảm ứng điện từ; Máy phát điện xoay chiều; Điện từ trường, sóng điện từ'),
    u('Vật lý hạt nhân và phóng xạ', 'Cấu trúc hạt nhân; Độ hụt khối, năng lượng liên kết; Phản ứng phân hạch và nhiệt hạch; Hiện tượng phóng xạ, định luật phóng xạ, chu kì bán rã'),
    u('Chuyên đề học tập', 'Dòng điện xoay chiều; Ứng dụng vật lý trong y học; Vật lý lượng tử: photon, hiệu ứng quang điện, lưỡng tính sóng – hạt'),
  ]),

  /* -------------------------- HÓA HỌC (KHTN, Hóa) -------------------------- */
  c(6, 'chemistry', 'KHTN 6 – phần Hóa học', [
    u('Chất quanh ta', 'Sự đa dạng của chất; Các thể của chất và sự chuyển thể; Oxygen và không khí'),
    u('Một số vật liệu, nguyên liệu, nhiên liệu, lương thực – thực phẩm', 'Vật liệu thông dụng; Nhiên liệu và an ninh năng lượng; Nguyên liệu; Lương thực – thực phẩm'),
    u('Hỗn hợp, tách chất ra khỏi hỗn hợp', 'Hỗn hợp, chất tinh khiết; Dung dịch, huyền phù, nhũ tương; Tách chất ra khỏi hỗn hợp (lọc, cô cạn, chiết)'),
  ]),
  c(7, 'chemistry', 'KHTN 7 – phần Hóa học', [
    u('Nguyên tử, nguyên tố hóa học', 'Nguyên tử: cấu tạo (proton, neutron, electron); Nguyên tố hóa học, kí hiệu; Sơ lược về bảng tuần hoàn'),
    u('Phân tử, liên kết hóa học', 'Phân tử, đơn chất, hợp chất; Giới thiệu liên kết ion và liên kết cộng hóa trị; Hóa trị và công thức hóa học; Phần trăm nguyên tố trong hợp chất'),
  ]),
  c(8, 'chemistry', 'KHTN 8 – phần Hóa học', [
    u('Phản ứng hóa học', 'Biến đổi vật lí và biến đổi hóa học; Phản ứng hóa học và năng lượng; Mol, khối lượng mol, thể tích mol chất khí; Tỉ khối chất khí; Dung dịch và nồng độ (C%, $C_M$); Định luật bảo toàn khối lượng, phương trình hóa học; Tính theo phương trình hóa học, hiệu suất; Tốc độ phản ứng và chất xúc tác'),
    u('Một số hợp chất thông dụng', 'Acid; Base; Thang pH; Oxide; Muối; Phân bón hóa học'),
  ]),
  c(9, 'chemistry', 'KHTN 9 – phần Hóa học', [
    u('Kim loại và phi kim', 'Tính chất chung của kim loại; Dãy hoạt động hóa học; Tách kim loại, sử dụng hợp kim; Sự khác nhau cơ bản giữa phi kim và kim loại'),
    u('Giới thiệu chất hữu cơ, hydrocarbon và nguồn nhiên liệu', 'Hợp chất hữu cơ; Alkane; Alkene; Nguồn nhiên liệu'),
    u('Ethylic alcohol, acetic acid', 'Ethylic alcohol; Acetic acid'),
    u('Lipid, carbohydrate, protein, polymer', 'Lipid, chất béo; Glucose và saccharose; Tinh bột và cellulose; Protein; Polymer'),
    u('Khai thác tài nguyên từ vỏ Trái Đất', 'Sơ lược hóa học vỏ Trái Đất; Khai thác đá vôi, công nghiệp silicate; Khai thác nhiên liệu hóa thạch; Nguồn carbon, chu trình carbon, khí nhà kính'),
  ]),
  c(10, 'chemistry', 'Hóa học 10', [
    u('Cấu tạo nguyên tử', 'Thành phần của nguyên tử; Nguyên tố hóa học, đồng vị; Cấu trúc lớp vỏ electron, orbital, cấu hình electron'),
    u('Bảng tuần hoàn và định luật tuần hoàn', 'Cấu tạo bảng tuần hoàn; Xu hướng biến đổi tính chất (bán kính, độ âm điện, tính kim loại – phi kim); Định luật tuần hoàn'),
    u('Liên kết hóa học', 'Quy tắc octet; Liên kết ion; Liên kết cộng hóa trị, liên kết σ và π; Liên kết hydrogen và tương tác van der Waals'),
    u('Phản ứng oxi hóa – khử', 'Số oxi hóa; Chất oxi hóa, chất khử; Lập phương trình phản ứng oxi hóa – khử bằng thăng bằng electron'),
    u('Năng lượng hóa học', 'Enthalpy tạo thành; Biến thiên enthalpy chuẩn của phản ứng; Tính $\\Delta_r H$ theo enthalpy tạo thành và năng lượng liên kết'),
    u('Tốc độ phản ứng', 'Tốc độ phản ứng, định luật tác dụng khối lượng; Các yếu tố ảnh hưởng: nồng độ, nhiệt độ (hệ số Van\'t Hoff), diện tích bề mặt, chất xúc tác'),
    u('Nguyên tố nhóm VIIA (halogen)', 'Tính chất vật lí, hóa học của đơn chất halogen; Hydrogen halide, hydrohalic acid; Ion halide'),
  ]),
  c(11, 'chemistry', 'Hóa học 11', [
    u('Cân bằng hóa học', 'Phản ứng thuận nghịch, hằng số cân bằng $K_C$; Nguyên lí Le Chatelier; Thuyết Brønsted – Lowry về acid – base; pH, chất chỉ thị; Chuẩn độ acid – base; Sự thủy phân của ion'),
    u('Nitrogen và sulfur', 'Đơn chất nitrogen; Ammonia và muối ammonium; Một số hợp chất của nitrogen với oxygen, nitric acid; Sulfur và sulfur dioxide; Sulfuric acid và muối sulfate'),
    u('Đại cương về hóa học hữu cơ', 'Hợp chất hữu cơ, phương pháp tách biệt và tinh chế; Phổ hồng ngoại (IR); Công thức phân tử, phổ khối lượng (MS); Cấu tạo hóa học, đồng phân'),
    u('Hydrocarbon', 'Alkane; Alkene và alkyne; Arene (hydrocarbon thơm)'),
    u('Dẫn xuất halogen, alcohol, phenol', 'Dẫn xuất halogen; Alcohol; Phenol'),
    u('Hợp chất carbonyl, carboxylic acid', 'Aldehyde và ketone; Carboxylic acid'),
  ]),
  c(12, 'chemistry', 'Hóa học 12', [
    u('Ester – lipid', 'Ester; Lipid, chất béo; Xà phòng và chất giặt rửa'),
    u('Carbohydrate', 'Glucose, fructose; Saccharose, maltose; Tinh bột, cellulose'),
    u('Hợp chất chứa nitrogen', 'Amine; Amino acid và peptide; Protein và enzyme'),
    u('Polymer', 'Đại cương về polymer; Chất dẻo, vật liệu composite; Tơ, cao su, keo dán'),
    u('Pin điện và điện phân', 'Thế điện cực chuẩn của kim loại; Pin Galvani, sức điện động chuẩn; Điện phân và ứng dụng'),
    u('Đại cương về kim loại', 'Cấu tạo và liên kết trong kim loại; Tính chất vật lí, hóa học; Kim loại trong tự nhiên, phương pháp tách kim loại; Hợp kim, sự ăn mòn kim loại'),
    u('Nguyên tố nhóm IA và IIA', 'Kim loại kiềm và hợp chất; Kim loại nhóm IIA, nước cứng'),
    u('Sơ lược kim loại chuyển tiếp dãy thứ nhất và phức chất', 'Đặc điểm kim loại chuyển tiếp dãy thứ nhất; Phức chất: khái niệm, dạng hình học, ứng dụng'),
  ]),
];

export const CUR_SUBJECT_LABEL: Record<CurSubject, { vi: string; en: string; zh: string }> = {
  math: { vi: 'Toán học', en: 'Mathematics', zh: '数学' },
  cs: { vi: 'Tin học', en: 'Computer science', zh: '信息技术' },
  science: { vi: 'Khoa học', en: 'Science', zh: '科学' },
  physics: { vi: 'Vật lý', en: 'Physics', zh: '物理' },
  chemistry: { vi: 'Hóa học', en: 'Chemistry', zh: '化学' },
};

export function coursesOf(grade: number): CurCourse[] {
  return CURRICULUM.filter((x) => x.grade === grade);
}
