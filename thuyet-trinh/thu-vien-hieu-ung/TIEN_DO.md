# Tiến độ "Phòng thí nghiệm hiệu ứng" (đọc file này để làm tiếp)

Yêu cầu của người dùng (28/11/2026): tìm và học những slide đẹp nhất, hiệu ứng ảo nhất. Học liên tục đến khi hết usage.
Đã chốt 3 điều:
- Kết quả là **trang demo + sổ tay**.
- Tập trung **slide HTML**.
- **Chạy đến hết usage**: làm theo đợt khoảng 8–10 hiệu ứng, xong đợt nào thì commit, push và đăng lại trang ngay đợt đó.

**Trang đăng (claude.ai):** https://claude.ai/artifact/PjDhx46ZZG8dGfadyRVScE. Đăng lại bằng cách publish file `scratchpad/pub/index.html` cùng URL này: truyền `url`, hoặc cùng `file_path` nếu vẫn trong phiên này.

## Cách làm một hiệu ứng mới
1. Học từ nguồn: đọc mã gốc. Codrops trên GitHub clone được, `git clone --depth 1 https://github.com/codrops/<repo> /home/user/codrops/<repo>`.
2. Viết `demos/NN-ten.html` dựa trên khung `lib/stage.js` (xem demo bất kì làm mẫu):
   - Có `<template id="cach-lam">` ghi kỹ thuật, thông số và nguồn.
   - Nội dung ưu tiên chủ đề Lý, Hoá, Văn. Số liệu và câu trích dẫn phải đúng, không bịa.
3. Thêm một dòng vào `effects.js` (id, file, cat, name, desc, use, learn, thumb).
4. Chạy máy chủ web: `python3 -m http.server 8802 --directory thuyet-trinh/thu-vien-hieu-ung`.
5. Kiểm tra: chụp các khoảnh khắc chuyển cảnh bằng Playwright, xem có lỗi không.
6. Chụp ảnh đại diện: `NODE_PATH=/opt/node22/lib/node_modules node tools/thumbs.js http://localhost:8802/ NN`.
7. Ghi vào `SO_TAY.md`: mục danh mục, bẫy kỹ thuật mới (nếu có).
8. Đăng lại trang:
   - Chạy `python3 tools/build_artifact.py` để tạo bản trang chính không có thẻ html/head.
   - Publish bản đó kèm `files` (demos, lib, vendor, thumbs, effects.js) lên cùng URL.

## Đã xong
- **Đợt 1 (28/11/2026), 01–10:**
  - 01 Smart Animate (Morph)
  - 02 Mở bằng vòng tròn
  - 03 Dải màu quét
  - 04 Lặn vào khung
  - 05 Cửa mở hai cánh
  - 06 Khối lập phương
  - 07 Chữ trồi lên
  - 08 Chữ giải mã
  - 09 Vẽ sơ đồ bằng nét
  - 10 Số cuộn

- **Đợt 2 (28/11/2026), 11–20:**
  - 11 Đường hầm
  - 12 Chữ khổng lồ sau vật
  - 13 Lật từ xa
  - 14 Rèm sân khấu
  - 15 Lá chắn khép mở
  - 16 Khe mở
  - 17 Cắt chéo
  - 18 Bốn mảnh ghép
  - 19 Bản lề rơi
  - 20 Cột dâng

- **Đợt 3 (28/11/2026), 21–25, WebGL:**
  - 21 Chuyển cảnh WebGL (65 kiểu)
  - 22 Tan thành cát
  - 23 Hạt kết thành hình
  - 24 Bảng tuần hoàn bay
  - 25 Nền cực quang

- **Đợt 4 (28/11/2026), 26–33, chữ và số liệu:**
  - 26 Bút dạ quang
  - 27 Máy chữ
  - 28 Chữ là cửa sổ
  - 29 Chữ theo quỹ đạo
  - 30 Chữ dao động
  - 31 Biểu đồ tự vẽ
  - 32 Lưới bento
  - 33 Dòng thời gian

- **Đợt 5 (29/11/2026), 34–40:**
  - 34 Chuyển cảnh ảnh (12 kiểu Codrops)
  - 35 Bay lên khí quyển
  - 36 Thẻ hỏi đáp
  - 37 Đèn pin soi
  - 38 Shader tự viết
  - 39 Chữ lao tới
  - 40 Nền điện ảnh

- **Đợt 6 (29/11/2026), 41–48:**
  - 41 Chữ nhiễu sóng
  - 42 Chữ tan chảy
  - 43 Sóng nhiệt, gợn nước
  - 44 Vòng thẻ 3D
  - 45 Đồng hồ đếm ngược
  - 46 Vòng quay may mắn
  - 47 Mô phỏng con lắc
  - 48 Mạch điện bật tắt

## Kế hoạch các đợt sau (ưu tiên từ trên xuống)
- **Đợt 2, chuyển cảnh lấy từ bộ slide cũ + Codrops:**
  - Đường hầm nhiều lớp (HCM)
  - Dải chéo + chữ khổng lồ sau vật thể (HCM)
  - Lật thẻ 3D (HCM)
  - Rèm sân khấu (Sea God)
  - Parallax bảo tàng (Ước mơ)
  - Shutters/Panels
  - Slit
  - Split (cắt chéo)
  - Quadrants
  - Hinge
- **Đợt 3, WebGL:**
  - Méo ảnh bằng bản đồ dịch chuyển (displacement)
  - Hạt cát tan (Sand)
  - Phòng tối (Darkroom)
  - Bộ sưu tập gl-transitions (npm `gl-transitions`)
  - Chữ hạt kết thành hình
- **Đợt 4, chữ động:**
  - Bút dạ quang tô chữ
  - Gõ máy chữ
  - Chữ khổng lồ phóng vào một chữ cái
  - Chữ chạy theo đường cong
  - Font biến thiên (variable)
  - Chữ shader kiểu photocopy
- **Đợt 5, 3D và dữ liệu:**
  - Bảng tuần hoàn CSS3D (bảng → cầu → xoắn ốc)
  - Carousel 3D
  - Quả địa cầu
  - Biểu đồ tự vẽ
  - Lưới bento
  - Dòng thời gian
- **Đợt 6, nền và không khí:**
  - Gradient lưới chuyển màu
  - Hạt bụi bokeh
  - Hạt film và ánh sáng lọt
  - Đèn rọi theo chuột

## Ghi chú môi trường
- Codrops (tympanus.net), CodePen, Awwwards bị chặn từ máy chủ; GitHub, gsap.com, threejs.org, unpkg, jsDelivr vào được.
- Khoá API Gemini qua proxy không dùng được (401 ACCESS_TOKEN_TYPE_UNSUPPORTED), không tạo ảnh AI được. Mọi hình đều vẽ bằng mã.
