# Tóm tắt các bài thuyết trình đã làm (đọc file này thay cho lịch sử chat)

Cập nhật: 28/11/2026. Mọi thứ nằm trên nhánh `ccr-32dbab14-4ki8g2` của repo `hirokasumi-bit/chatbox-bi-n-o`, trong thư mục `thuyet-trinh/`.

## Người dùng
- Sinh viên sư phạm (Khoa Lý – Hoá, ĐHSP – ĐHĐN), trả lời bằng tiếng Việt, muốn giao việc rồi duyệt.
- Thích được hỏi vài câu trước khi làm việc lớn. Đã khen phong cách thiết kế của cả hai bộ slide.
- Luôn kiểm tra kỹ kết quả: phải tự soát hình trước khi giao (lỗi lần trước: vòng khoanh lệch trên bản online).

## 1. Bài 28 – Lipid (KHTN 9) · PowerPoint
- Thư mục: `thuyet-trinh/bai-28-lipid/` → `Bai28_Lipid.pptx` (66 slide, trình chiếu) + `Bai28_Lipid.pdf` (nộp) + `nguon/` (mã sinh slide).
- Dùng cho: thi nghiệp vụ sư phạm. Nhóm báo cáo **26SKT2**, Trường ĐHSP – ĐHĐN, Khoa Lý – Hoá.
- Phong cách: xanh lá đậm + vàng dầu ăn, bong bóng trôi (Morph), chữ Cambria/Calibri, nền tối cho bìa và đầu chương.
- Thứ tự: chào mừng (logo trường + khoa) → trò chơi Tiếp sức đồng đội (chào mừng, luật, 60 s, 120 s, đáp án) → giới thiệu bài → mục tiêu → I. Lipid → II. Chất béo (PHT 2, 3, 4 ngay sau slide mở phần II, rồi học theo trạm, phản ứng xà phòng hoá có Morph) → ứng dụng & sức khoẻ → vận dụng → trò chơi "Hỏi xoay đáp xoáy" 8 câu (bấm chọn đáp án, đồng hồ 15 s) → về nhà → nguồn ảnh → cảm ơn.
- Đã sửa theo ý người dùng: "cồn 90°" ở câu 7; câu 6 và câu 8 chuyển sang trắc nghiệm; bỏ slide video.
- Ảnh: lấy từ file Word/SGK/mẫu; ảnh thiếu tải từ Wikimedia Commons (có slide ghi tác giả + giấy phép).
- Cách dựng: pptxgenjs (`build.js`, `lib.js`) → `apply_theme.js` của skill pptx → `animate.py` chèn Morph, hiệu ứng, nút bấm kích hoạt → kiểm tra bằng `validate.py` + LibreOffice → PDF.

## 2. Eco-Polis · "The Sea God Returns" · slide HTML rối giấy
- Link online: https://claude.ai/artifact/6L8tq68Bwbd33SuXshSmU1 (đang chia sẻ "ai có link cũng xem được").
- Thư mục: `thuyet-trinh/eco-polis-sea-god/` → `The_Sea_God_Returns_offline.zip` (giải nén, mở `index.html`), `The_Sea_God_Returns_slides.pdf` (40 trang), `nguon/` (mã nguồn).
- Bối cảnh: thi pitch thành phố tương lai, nhóm 6 lớp 11A4 THPT Lê Quý Đôn. Thành phố **Eco-Polis – The Cliff City** (tạp chí 21 trang + tờ rời nhà đầu tư). Kịch bản tiếng Anh: Sơn Tinh – Thủy Tinh năm 2050, 6 cảnh, 4 "đòn tấn công" (lũ, mất điện, chặn đường, sạt lở), cuối là làm hoà + kêu gọi đầu tư STEM Dollars, rồi Q&A.
- Vai: Nguyên = Sơn Tinh/Thị trưởng · Huy = Kiến trúc sư · Bách = Kỹ sư năng lượng · Linh = Mỵ Nương (dẫn chuyện) · Hưng = Thủy Tinh · Khang = Chỉ huy an toàn.
- Phong cách (theo yêu cầu): sân khấu kịch đỏ – đen, rèm vén hai bên và phía trên; rối giấy vẽ tay gắn que; nhân vật truyền thuyết vẽ giống hình phổ biến trên mạng; chỉ hiệu ứng âm thanh (không nhạc, không giọng đọc).
- Quy tắc quan trọng: **khi kỹ sư hoặc chỉ huy an toàn nói** → sân khấu mờ, rối người nói hiện to bên trái, bảng bên phải phóng to ảnh mô hình 3D (tạp chí) và khoanh đúng kết cấu đang nói + số liệu.
- 40 nhịp bấm; phím: → / dấu cách / chuột = tiếp, ← lùi, F toàn màn hình, N ai nói, M âm thanh.
- Mã nguồn: `art.js` (vẽ SVG nhân vật, rèm, thành phố), `app.js` (danh sách nhịp `BEATS`, bảng kỹ sư `OV`, âm thanh tổng hợp WebAudio), `deck.html` (bản offline), `sea_god_returns.html` (bản đăng online: không có thẻ html/head/body, GSAP từ cdnjs).
- Toạ độ khoanh trong `OV` là tỉ lệ (0–1) trên ảnh `img/cutaway.jpg` (2048×1530).

## 3. "Tôi có một ước mơ" (Văn bản 2, Ngữ văn) · slide HTML kiểu bảo tàng
- Link: https://claude.ai/artifact/9Z4d3uc4UKNNHKEPVncbz6 · thư mục `thuyet-trinh/toi-co-mot-uoc-mo/` (zip offline, PDF 14 trang, `nguon/`).
- Nội dung = 4 trang vở viết tay của người dùng (Câu 1–3), **giữ y nguyên từng chữ**; chỗ chưa đọc chắc hiện ô vàng có dấu "?" (class `unk` trong `deck.html`).
- Phong cách học từ video TikTok Neu Web Studio (Figma Smart Animate, "history museum"): xanh rêu tối + cẩm thạch, lớp tán lá phía trước, cột Đài Lincoln, tượng Lincoln, ảnh MLK 1963 (tách nền bằng rembg), chuyển sang bình minh ở phần "giấc mơ".
- 14 nhịp; camera mỗi nhịp khai báo trong mảng `B` của `app.js`.

## 4. Kinh tế và môi trường TP.HCM (Giáo dục địa phương, Nhóm 7) · slide HTML điện ảnh
- Link: (xem tin nhắn bàn giao) · thư mục `thuyet-trinh/kinh-te-moi-truong-tphcm/` (zip offline, PDF 19 trang, `nguon/`).
- Nội dung = Google Doc của nhóm (7 phần), giữ nguyên chữ. Tên bài: "Tác động của các hoạt động kinh tế đến môi trường tự nhiên ở Thành phố Hồ Chí Minh".
- Phong cách học từ video TikTok "Figma final boss" (Neu Web Studio): bay xuyên đường hầm nhiều lớp, dải chéo quét ngang + chữ khổng lồ sau vật thể tách nền, phóng qua "cửa sổ", lật khối 3D, tán lá mở, các thẻ lắp ghép isometric.
- Toàn bộ slide sinh từ mảng `HTML` trong `nguon/app.js`; chuyển cảnh khai báo bằng `data-tr` (tunnel, bands, window, flip, leaves, flash).
- Ảnh: Wikimedia Commons (ghi nguồn ở slide cuối, chi tiết trong `nguon/credits.json`) + ảnh trong Doc của nhóm.

## 5. Eco-Polis VR · xem bản đồ Living City bằng kính VR Box
- Thư mục: `thuyet-trinh/eco-polis-vr/` (trang web chạy được ngay) + `thuyet-trinh/eco-polis-vr_offline.zip`. Hướng dẫn: `eco-polis-vr/HUONG_DAN.md`.
- Link HTTPS: https://raw.githack.com/HiroKasumi-bit/chatbox-bi-n-o/ccr-32dbab14-4ki8g2/thuyet-trinh/eco-polis-vr/index.html
- Dữ liệu: `city.json` = file `EcoPolis_Project_LivingCity_1.json` của người dùng (4002 vật, 65 mô hình, crisis "cave"). Mô hình + ảnh nền tải từ `ecopolis3d.netlify.app`.
- Kỹ thuật: three.js r160 local, InstancedMesh chia 4 góc, 2 hình cạnh nhau (StereoCamera), cảm biến `deviceorientation` (cần https hoặc localhost), vòng 9 điểm đến hiện khi cúi xuống (nhìn 1,5 s), chạm = bay tới trước, nhìn công trình hiện `details`.
- Artifact claude.ai không đọc được cảm biến xoay → phải mở bằng link https hoặc localhost.

## 6. Phòng thí nghiệm hiệu ứng (thư viện hiệu ứng slide HTML, học liên tục)
- Link: https://claude.ai/artifact/PjDhx46ZZG8dGfadyRVScE · thư mục `thuyet-trinh/thu-vien-hieu-ung/`.
- **Đọc `thu-vien-hieu-ung/TIEN_DO.md` trước khi làm tiếp** (quy trình + kế hoạch các đợt) và `SO_TAY.md` (nguyên tắc, bẫy kỹ thuật, thông số từng hiệu ứng).
- Mỗi hiệu ứng là `demos/NN-ten.html` chạy trên khung chung `lib/stage.js` (sân khấu 1920×1080, chạm/vuốt, phát lại, tự chạy, bảng "Cách làm"). Danh mục ở `effects.js`.
- Người dùng có thể nói "dùng hiệu ứng #04" khi làm bài mới.

## 7. "Dương phụ hành" (Cao Bá Quát) · Câu 4–6 · slide HTML "Đêm trăng trên biển"
- Link: https://claude.ai/artifact/6GjHrjPMB8EWjZTZG6RzUf (bản 2 = phiên bản 2 của trang) · thư mục `thuyet-trinh/duong-phu-hanh/` → `Duong_phu_hanh_offline.zip`, `Duong_phu_hanh_slides.pdf` (11 trang), `nguon/`.
- Nội dung = Google Doc `1qCPC3m_v5TPyf1lIebjFb-9rpMtFargoWcmc50AQcWg` (Câu 4, 5, 6), **giữ nguyên từng chữ**. Sửa duy nhất (người dùng đồng ý): "Tác giả thể tâm hồn" → "Tác giả thể **hiện** tâm hồn".
- Đã báo người dùng, chưa sửa (chờ quyết): đoạn Câu 5 có "Tâm trạng của **nhân trạng** nhân vật trữ tình" (thừa chữ "nhân trạng"); Câu 4 có `"Tây Dương thiếu phụ y như tuyết"  áo trắng như tuyết` = câu thơ phiên âm (đúng, đã đối chiếu Thi viện) + lời giải nghĩa, chỉ thiếu dấu nối.
- Bản 1 (30/11): shader biển tự vẽ, thuyền SVG, hạt sáng, ô kính → người dùng chê "AI slop" (điểm sáng khó chịu, biển/thuyền/trăng giả, ô kính vuông, hiệu ứng nổ), lùi slide hay bị lố.
- **Bản 3 (1/12, đang dùng, phiên bản 3 của trang):** người dùng nói bản 2 "không hợp", muốn hình khớp từng câu trả lời, nhiều hiệu ứng. Đã chốt: tranh thật thế kỷ 18–19 + ảnh thật, hiệu ứng "nhiều mà tinh tế", chú thích tên tranh + câu thơ gốc (chữ Hán + phiên âm, đối chiếu Thi viện).
  - Bìa: Aivazovsky *Passing Ship on a Moonlit Night* (1868). Câu 4: Tissot *The Gallery of HMS Calcutta* (thiếu phụ áo trắng) cạnh Hoàng Thận *Đêm du Xích Bích* (nhà Nho trên thuyền dưới trăng). Nhà Nho: "tour" trên tranh Tissot – lia tới áo trắng, đôi vợ chồng (*The Last Evening*), cận mặt, người ngả trên ghế – đúng lúc từng câu trích hiện, câu trích được gạch chân, chú thích đổi theo. Nhà thơ: khung trên đôi vợ chồng đắp chăn / khung dưới biển đêm gió lạnh (Aivazovsky 1885) → tới câu kết hoà sang thuyền Hạ Long (thuyền Nam). Câu 5: Aivazovsky *Moonlit Landing* (người trên bờ trông theo tàu). Ý nghĩa: hai khung Tây – Nam trượt vào gặp nhau. Câu 6: bản khắc *Rade de Sincapour* (1846) hiện dần như bản in. Đoạn 12: Aivazovsky *Moonlit Night* (bếp lửa → vầng trăng, "khai sáng"). Đoạn 13–14: lưới 6 ô chi tiết cho 6 cụm trích, ô nào bật ra đúng lúc cụm đó hiện. Kết: phóng ra từ mặt trăng.
  - Kĩ thuật: khung tranh HTML (`clip-path` + ảnh `transform`), khung cùng tên ở 2 slide → biến hình; cấu hình trong mảng `SC` của `nguon/app.js` (frames, tour, uq). Hình là file `nguon/img/*.jpg` (không cần WebGL); đăng online gửi kèm 11 file ảnh qua `files`.
- Bản 2 (1/12): theo yêu cầu "ảnh chụp thật, bầu trời thật đẹp vĩ đại", chữ không khung (nền tối mờ dần), số câu hiện mờ → rõ, bỏ nổ/loé/rung/tách màu, học hiệu ứng từ video TikTok:
  - Ảnh thật Wikimedia Commons (tác giả + giấy phép trong `nguon/img/NGUON.md`, ghi ở slide cuối): Milky Way ×2 (Oliver Griebl), biển Andaman đêm trăng (Vyacheslav Argenberg), trăng trên biển (Wolfgang Weber), thuyền Hạ Long (aschaf, chỉnh thành đêm), thuyền buồm tách nền (Bernard Gagnon), mặt trăng (Gregory H. Revera).
  - Hiệu ứng học từ TikTok (@jacobppt, @lourrutia.ppt, @webloved, @ux.edward, @chunbuns): ảnh tràn màn hình thu thành nửa khung (crop morph), chữ tiêu đề nằm sau cánh buồm, số câu lăn 4→5→6, phóng ra từ giữa mặt trăng ở slide kết, ảnh trôi chậm (Ken Burns), mặt nước gợn (shader).
  - Điều hướng: bấm chuột/chạm ở đâu cũng là SANG slide (như PowerPoint); lùi = ←, chuột phải, vuốt phải, nút ◀ (nút không giữ tiêu điểm → hết lỗi "lùi lố" do Space/Enter kích hoạt lại nút ◀); giữ phím không chạy liên tục.
  - Gốc lỗi "lùi lố" (có cả ở bản 1): bấm khi hiệu ứng đang ở đoạn cuối → `tl.progress(1)` gọi onComplete gán `tl = null` → `tl.kill()` lỗi → số slide đã đổi mà hình chưa đổi → lần bấm sau nhảy 2 slide. Sửa bằng `stopTl()` (cất tham chiếu trước). `nguon/qa_nav.js` kiểm tra 18 tình huống tiến/lùi.
- Cách dựng: `nguon/build_content.py` (Doc HTML → `content.json`) → `prep_img.py` (hình `img/goc/` → `img/*.jpg`, ghi `img/NGUON.md` + `img/credits.txt`) → `build_html.py` (→ `deck.html` offline + `duong_phu_hanh.html` online; khi đăng online phải gửi kèm `img/*.jpg` qua `files`) → `qa.js <dir> still` (so chữ 15/15, chụp tĩnh) + `qa_live.js <dir> 1 11 0.12 6` (quay chậm hiệu ứng) → `package.py <dir ảnh still>` (PDF + zip). Font offline: `get_fonts.py`.
- Cách xem video TikTok (không cần skill): `pip install yt-dlp`, tìm link `tiktok.com/@user/video/<id>` bằng WebSearch (allowed_domains tiktok.com), tải từng video, `ffmpeg ... tile` để xem khung hình.

## Bài học kỹ thuật (để không lặp lỗi)
- Mặt nạ SVG phóng to hàng chục lần rất nặng (máy không có card đồ hoạ treo luôn) → vẽ bằng canvas 2D (`destination-out`).
- Trang đăng online tự thêm `img{max-width:100%}` → ảnh trong khung phóng to bị méo. Phải đặt `max-width:none` cho ảnh đó, và khi chạy thử thì chèn quy tắc này vào trang để kiểm tra giống bản online.
- GSAP: bật `gsap.ticker.lagSmoothing(0)` để hiệu ứng kết thúc đúng giờ trên máy yếu.
- Kiểm tra: dùng Playwright bấm qua từng nhịp, chụp màn hình, ghép thành bảng xem nhanh (`qa.js`, `sheet.py`, `ovcheck.js`, `pdfcap.js`).
- Wikimedia Commons: chỉ xin ảnh thu nhỏ ở cỡ chuẩn (`Special:FilePath/<tên>?width=1920`, 960, 1280…); xin ảnh gốc hoặc cỡ lạ (2560) sẽ bị chặn "Too many requests" → chờ rồi thử lại; lấy tác giả/giấy phép bằng một lệnh API gộp. Openverse không vào được. TikTok: tải được từng video bằng yt-dlp (trang hashtag thì không).
- WebGL không đọc được ảnh `file://` (bản offline) → nhúng ảnh dạng data URI trong một file .js.
- Link Claude Docs của người dùng phải được chia sẻ mới đọc được; nếu không, nhờ dán nội dung.
- pptxgenjs không cài sẵn toàn cục: `npm install pptxgenjs react-icons react react-dom sharp` trong thư mục làm việc.
- Thư mục scratchpad bị xoá khi phiên kết thúc → mọi thứ cần giữ phải đưa vào repo và push.

## Mẫu tham khảo
- Bộ "Into Aurora Haven" (phiên cũ của người dùng, artifact `KXzbjNYSxJxZgrW3RtH5cK`): slide HTML điện ảnh 1920×1080, 3D three.js + GSAP, trợ lý ảo AURA, có gói offline + PDF + kịch bản.
