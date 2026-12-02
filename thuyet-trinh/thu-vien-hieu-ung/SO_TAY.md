# Sổ tay hiệu ứng trình chiếu (Phòng thí nghiệm hiệu ứng)

Sổ này ghi lại những gì đã học được về slide đẹp và hiệu ứng ảo, để các phiên làm việc sau đọc lại và dùng ngay.
Mỗi hiệu ứng có một demo chạy được trong `demos/`. Danh mục nằm ở `effects.js`, trang xem ở `index.html`.

**Cách dùng khi làm bài thuyết trình mới:** người dùng nói "dùng #04 cho phần mở đầu". Mở `demos/04-*.html`, chép phần `transition` và CSS liên quan sang bộ slide mới. Mọi demo cùng chạy trên khung `lib/stage.js`: sân khấu 1920×1080, chuyển slide bằng `Stage.init({ transition(from, to, dir, info) { return timeline } })`.

---

## 1. Nguyên tắc chung rút ra

### Nhịp thời gian
- Chuyển cả màn hình: **1,1–1,5 s**. Ngắn hơn 0,8 s nhìn giật, dài hơn 1,8 s thì người xem sốt ruột.
- Nội dung slide mới vào **sau 0,4–0,6 s**, khi khung đã gần đúng chỗ. Cái gì đến trước, cái gì đến sau phải rõ ràng.
- Đi ra nhanh hơn đi vào. Ra: 0,4–0,5 s, `power2.in` / `power3.in`. Vào: 0,8–1,2 s, `expo.out` / `power3.out`.
- Stagger (giãn cách): dòng chữ 0,08–0,12 s · từ 0,03–0,05 s · kí tự 0,015–0,02 s · thẻ, ô 0,05–0,08 s.

### Chọn ease (kiểu tăng tốc)
| Chuyển động | Ease | Ví dụ |
|---|---|---|
| Máy quay di chuyển, phóng to cả cảnh | `expo.inOut` | #01 Morph, #04 Dive, #02 Iris |
| Quét ngang, đẩy khối | `power4` (= `power4.out`) | #03 Dải màu |
| Xoay 3D (cửa, lập phương) | `power3.inOut` | #05, #06 |
| Nhãn nhỏ bật ra | `back.out(1.6–2)` | #09 nhãn sơ đồ, #07 kí tự |
| Bánh xe nặng dừng dần | `power4.out` dài 2 s | #10 |

### Mẹo làm hiệu ứng "đắt"
- **Chuyển động ngược chiều (counter-motion):** khung chạy một hướng, ruột bên trong chạy ngược lại và hơi xoay (±6°). Tạo cảm giác có quán tính, có chiều sâu. (Codrops Blocks, Slide parallax)
- **Làm tối mặt đang rời đi** (`brightness 100% → 30%` hoặc một lớp đen `opacity 0 → .7`): bán được cảm giác 3D, như ánh sáng đổi khi vật quay.
- **Máy quay lùi giữa chừng:** khi xoay khối, cho cả cảnh `scale 1 → 0.8 → 1` (yoyo). Người xem thấy được toàn khối rồi lại sát vào.
- **Một khoảnh khắc chính mỗi lần chuyển.** Đừng để chữ, nền, hình cùng làm trò một lúc.
- **Màu nền đổi mạnh giữa các phần** làm chuyển cảnh rõ ràng hơn (#02, #06).
- **Trạng thái nghỉ phải đẹp và đầy đủ.** Dùng `gsap.from()` / `fromTo()` cho phần vào, để CSS giữ trạng thái cuối. Khi nhảy thẳng tới slide (nút Phát lại, chụp ảnh đại diện) mọi thứ vẫn hiện đủ.
- **Tôn trọng `prefers-reduced-motion`:** khung tự đổi sang mờ chéo (crossfade) 0,45 s.

### Bài học từ người dùng (1/12/2026): tránh kiểu "AI slop"
Người dùng chê bộ "Dương phụ hành" bản 1 là "AI slop": hạt sáng bay lơ lửng, biển/trăng/thuyền tự vẽ trông giả, ô kính mờ vuông chứa chữ, hiệu ứng "nổ" (loé trắng, rung, tách màu đỏ-xanh, bụi bung). Cách sửa được khen hơn:
- **Ảnh chụp thật** (Wikimedia Commons, NASA, ESO) thay cho cảnh vẽ bằng mã. Chỉ thêm chuyển động rất nhẹ: trôi chậm (Ken Burns 3–4 % trong 16 s), mặt nước gợn trong shader.
- **Chữ đặt thẳng trên nền tối** (nửa màn hình tối, hoặc lớp phủ tối mờ dần), không bọc trong ô/khung kính.
- **Học hiệu ứng từ video TikTok về slide** (tải bằng yt-dlp từng link `tiktok.com/@user/video/<id>`, tách khung bằng ffmpeg): những kiểu "thật" và được xem nhiều là
  - ảnh tràn màn hình thu lại thành nửa khung, chữ hiện ở nửa còn lại (PowerPoint crop + Morph, @jacobppt);
  - chữ tiêu đề nằm sau vật thể tách nền (Machu Picchu, nhà hát Opera – @jacobppt);
  - số chương lăn dọc như đồng hồ đo (@lourrutia.ppt);
  - phóng vào một chi tiết rồi chi tiết thành cảnh mới (@webloved);
  - nền ảnh phóng chậm trong khi thẻ trượt vào (Figma Smart Animate, @ux.edward).
- **Bấm chuột ở đâu cũng là sang slide** (như PowerPoint). Đừng chia "nửa trái = lùi": người trình bày hay bấm vào chữ bên trái rồi bị lùi. Nút trên thanh điều khiển phải không giữ tiêu điểm (`pointerdown` → `preventDefault`, `click` → `blur()`), nếu không bấm dấu cách sau đó sẽ kích hoạt lại nút ◀.

### Chữ tiếng Việt
Font Google có bộ kí tự tiếng Việt (đã kiểm ngày 28/11/2026):

- **Có:** Anton, Be Vietnam Pro, Bricolage Grotesque, Space Grotesk, JetBrains Mono, Playfair Display, Fraunces, Big Shoulders Display, Unbounded, Oswald, Montserrat, Lexend, Inter Tight, Archivo, Barlow Condensed, Roboto Flex, Noto Serif Display, Cormorant Garamond, Bungee, Plus Jakarta Sans, Saira Condensed, Manrope, Epilogue, Literata, Newsreader, Encode Sans Expanded, Chakra Petch, Major Mono Display, IBM Plex Mono, Space Mono, Kanit, Philosopher, Pattaya, Pacifico, Dancing Script, Lobster, Exo 2.
- **Không có** (chữ có dấu sẽ lẫn font khác, tránh dùng): Syne, Instrument Serif, DM Serif Display, Host Grotesk, Bebas Neue, Rubik, Archivo Black, Bodoni Moda, Sora, Red Hat Display.

Khe che chữ (mask) phải chừa thêm khoảng `.08em` phía dưới để không cụt dấu nặng, dấu hỏi.

---

## 2. Bẫy kỹ thuật đã gặp (đừng lặp lại)
1. **Tween `filter` từ trạng thái "none"** thì GSAP nội suy từ 0, nên màn hình tối đen ngay khung đầu. Luôn viết `fromTo(el, { filter: "brightness(1)" }, { filter: "brightness(0.4)" })`.
2. **Căn giữa sân khấu 1920×1080 bằng `display:grid; place-items:center`** sẽ lệch, vì cột lưới nở theo phần tử. Đúng: `position:absolute; left:50%; top:50%; transform: translate(-50%,-50%) scale(k)`.
3. **Trùng tên lớp** giữa thanh điều khiển và demo (`.lbl` của nhãn sơ đồ làm phình nút). Lớp của khung chung phải có tiền tố (`hud-…`). Lớp trong SVG nên viết kèm id cha (`#diagram .lbl`).
4. **Dấu vectơ kết hợp U+20D7 (a⃗)** không có trong phần lớn font, hiện ra ô vuông. Vẽ mũi tên bằng CSS: `.vec::before` (thân) + `.vec::after` (đầu tam giác bằng border).
5. **`cloneNode(true)` không chép hình đã vẽ trên canvas.** Hiệu ứng tách bản sao (#05 Cửa) chỉ dùng cho slide HTML/SVG/ảnh.
6. **Flip với `scale: true`:** hai trạng thái phải cùng tỉ lệ khung (2 dòng → 2 dòng), nếu không chữ bị bóp méo giữa chừng. Đừng lồng chữ trong một khung đổi tỉ lệ: đặt chữ làm "anh em" của khung, mỗi thứ có `data-flip-id` riêng.
7. **SplitText phải chạy sau `document.fonts.ready`**, nếu không chỗ ngắt dòng sai.
8. **Kiểm thử bằng Playwright:** `page.evaluate(() => gsap.globalTimeline.time(t))` trả về đối tượng timeline làm Playwright treo khi tuần tự hoá. Bọc trong ngoặc nhọn để không trả về gì.
9. **Chụp đúng khoảnh khắc của hiệu ứng:** gọi `Stage.next()`, `gsap.globalTimeline.pause()`, rồi `time(t0 + giây)`. Không cần chờ thời gian thật. Hiệu ứng chạy bằng `requestAnimationFrame` riêng (WebGL) thì cách này không bắt được.
11. **Lớp của khung chung trùng lớp của demo:** `.note`, `.hint` ở khung chung từng làm vỡ demo #17 và #09. Mọi lớp của `lib/stage.*` giờ đều có tiền tố `hud-`. Demo cứ dùng tên ngắn thoải mái.
12. **Chụp khoảnh khắc bằng cách tua `globalTimeline`** có thể cho khung hình cuối sai với hiệu ứng dùng mảnh (#18), dù chạy thật vẫn đúng. Khi nghi ngờ, chạy thật rồi kiểm tra trạng thái các slide.
13. **Trang đăng trên claude.ai tự thêm `img{max-width:100%}`.** Ảnh trong khung phóng to phải có `max-width:none` (đã đặt sẵn trong `lib/stage.css`).

14. **WebGL nói chung:**
    - Tạo context với `preserveDrawingBuffer: true` để chụp ảnh màn hình được.
    - Ảnh khác lũy thừa 2 (1600×900) phải dùng `CLAMP_TO_EDGE` và không mipmap.
    - Lật ảnh khi nạp (`UNPACK_FLIP_Y_WEBGL`) vì gốc toạ độ WebGL ở góc dưới.
15. **Module + importmap:** thẻ `<script type="importmap">` phải đứng trước mọi `<script type="module">`. Module chạy được `await` ngay ở cấp ngoài cùng, như `await fetch(...)` rồi mới dựng cảnh.
16. **Lấy hạt từ chữ trên canvas:** phải `await document.fonts.load("400 300px Anton")` trước khi `fillText`, nếu không sẽ lấy hình của font dự phòng.
17. **Gemini tạo ảnh qua proxy của máy chủ không dùng được** (401). Ảnh đẹp miễn phí bản quyền nên lấy ảnh NASA trên Wikimedia Commons (phạm vi công cộng).
18. **Thẻ `<mark>` có sẵn nền vàng** do trình duyệt tự thêm. Muốn tự tô dạ quang bằng `background-image` thì phải đặt `background-color: transparent`.
19. **Không đặt CSS `transition: transform` trên phần tử GSAP đang điều khiển.** Hai bên tranh nhau làm tween bị dừng giữa chừng: các thẻ ở #36 kẹt lưng chừng khi chia bài. Lật, xoay bằng GSAP luôn.
20. **Phần tử tương tác trong slide** (nút, thẻ, thanh trượt, công tắc, vùng kéo) phải `stopPropagation()` cả `pointerdown` lẫn `pointerup`, nếu không khung chung hiểu là chạm để sang slide.

---

## 3. Danh mục hiệu ứng

### #01 · Smart Animate (Morph) · `demos/01-smart-animate.html`
- **Ý tưởng:** vật cùng tên trên 2 slide tự bay, đổi cỡ sang vị trí mới. Đây là Figma Smart Animate, PowerPoint Morph, Reveal.js Auto-Animate.
- **Cách làm:** `data-flip-id` giống nhau → `Flip.getState(cũ)` → hiện slide mới → `Flip.from(state, { targets: mới, duration: 1.15, ease: "expo.inOut", scale: true })`. Vật chỉ có ở slide mới thì `from {autoAlpha:0, y:40}` lúc 0,55 s.
- **Nguồn:** Figma Help (Smart animate ghép vật theo tên lớp), Reveal.js auto-animate, GSAP Flip docs.

### #02 · Mở bằng vòng tròn · `demos/02-mo-vong-tron.html`
- **Ý tưởng:** slide sau mở ra bằng vòng tròn từ đúng điểm chạm, kèm vành sáng ở mép. Slide cũ lùi và tối đi.
- **Cách làm:** `clip-path: circle(r at x y)`. r tween 0 → khoảng cách tới góc xa nhất, 1,1 s `expo.inOut`. Đổi toạ độ chạm sang toạ độ sân khấu: `(clientX − rect.left) / scale`.
- **Nguồn:** circular reveal (Material), Codrops PageTransitions.

### #03 · Dải màu quét · `demos/03-dai-mau-quet.html`
- **Ý tưởng:** 3 dải màu ùa vào che kín, rồi rút đi lần lượt (dải cuối rút trước), slide mới theo sau.
- **Thông số chép từ Codrops #12:**
  - Pha 1 (0,4 s `power2.in`): slide cũ `xPercent −100`, ruột của nó `+75` và xoay −6°.
  - Pha 2: mỗi dải rút cách nhau 0,2 s (`power4`, 1,2 s).
  - Slide mới vào cùng dải cuối, ruột chạy ngược và xoay về 0.
- **Nguồn:** github.com/codrops/SlideshowAnimations (demo 12).

### #04 · Lặn vào khung · `demos/04-lan-vao-khung.html`
- **Ý tưởng:** slide sau là ảnh nhỏ trong một khung của slide hiện tại. Máy quay lao vào khung. Hợp với đi từ vĩ mô đến vi mô (Powers of Ten).
- **Cách làm:**
  - Khung (x, y, w = 1920·s).
  - Slide sau: `transformOrigin 0 0; x, y, scale s → 0, 0, 1`.
  - Slide hiện tại: `0, 0, 1 → −x/s, −y/s, 1/s`.
  - Cùng thời lượng và ease nên hai lớp luôn khớp nhau (đã chứng minh bằng đại số).
  - Mở khung: `clip-path inset(50%…) → inset(0 … round 24/s px)`.
- **Thông số:** mở 0,6 s `power3.out`, lao 1,4 s `expo.inOut` từ 0,45 s.
- **Nguồn:** Codrops demo 25 "Dive" (SMALL = 0.2).

### #05 · Cửa mở hai cánh · `demos/05-cua-mo.html`
- **Ý tưởng:** slide tách hai cánh cửa quay quanh mép ngoài, như cửa đình mở. Slide sau `scale 1.25 → 1`.
- **Cách làm:**
  - 2 bản sao của slide: `clip-path inset(0 50% 0 0)` gốc trái, `inset(0 0 0 50%)` gốc phải.
  - `rotationY ±92`, `transformPerspective 2400`, `brightness 100% → 30%`, 1,3 s `power3.inOut`.
- **Nguồn:** Codrops demo 30 "Doors". Hoạ tiết nền vẽ phỏng bố cục mặt trống đồng (sao 14 cánh, vành đồng tâm).

### #06 · Khối lập phương · `demos/06-khoi-lap-phuong.html`
- **Ý tưởng:** 2 slide là 2 mặt kề của khối lập phương, khối xoay 90°.
- **Cách làm:**
  - `transformOrigin: "50% 50% -960px"` (tâm xoay nằm sau màn hình nửa chiều rộng), `transformPerspective 2400`.
  - Cũ `rotationY 0 → −90·dir`, mới `90·dir → 0`, 1,3 s `power3.inOut`.
  - Máy quay lùi: `scale 0.8` yoyo 0,65 s.
  - Mô phỏng hạt (rắn / lỏng / khí) bằng canvas.
- **Nguồn:** Codrops demo 32 "Cube" (PULL 0.8, PERSPECTIVE 2400). Nội dung KHTN 6.

### #07 · Chữ trồi lên · `demos/07-chu-troi-dong.html`
- **Ba kiểu:**
  - Dòng trồi từ khe: `SplitText lines + mask: "lines"`, `yPercent 110 → 0`, `expo.out` 1,1 s, stagger 0,12.
  - Từ hiện từ mờ: `words`, `blur(14px) y30 → rõ`, `power3.out` 0,9 s, stagger 0,04.
  - Kí tự lật 3D: `chars`, `rotationX −90`, `transformPerspective 600`, gốc ở chân chữ, `back.out(1.6)`, stagger 0,018.
- **Nguồn:** GSAP SplitText (bản 3.13+ có `mask`, `autoSplit`), Codrops TextBlockTransitions, TextCharacterAnimations (19 kiểu, 2026).

### #08 · Chữ giải mã · `demos/08-chu-giai-ma.html`
- **Cách làm:** `scrambleText: { text, chars: "ΔΣΩπλμ∫∞√≈∂∇", revealDelay: 0.25, speed: 0.5 }`. Bắt đầu từ chuỗi rỗng. Dòng có `<sub>`/`<sup>` thì giải mã chữ thường rồi trả HTML gốc khi xong.
- **Nguồn:** GSAP ScrambleTextPlugin, Codrops TypeShuffleAnimation.

### #09 · Vẽ sơ đồ bằng nét · `demos/09-ve-so-do.html`
- **Ý tưởng:** sơ đồ là một lớp dùng chung cho nhiều slide, chia nhóm `data-step`. Tới slide nào thì vẽ thêm nhóm đó, lùi lại thì xoá.
- **Cách làm:** `fromTo(path, {drawSVG: "0%"}, {drawSVG: "100%"})`. Xoá: `drawSVG: "100% 100%"`.
- **Toạ độ theo tỉ lệ thật:** 1 cm = 20 px. Thấu kính f = 10 cm, d = 30 cm cho d' = 15 cm. Ba tia gặp nhau đúng tại B'.
- **Nguồn:** GSAP DrawSVGPlugin. Nội dung SGK Vật lí 11.

### #10 · Số cuộn · `demos/10-so-cuon.html`
- **Cách làm:**
  - Mỗi ô là một khung `overflow:hidden` chứa dải 0–9 lặp 3 vòng. Quay tới `y = −(20 + n)·h`.
  - Ô bên phải dừng trước (delay tăng 0,09 s mỗi ô), 2,2 s `power4.out`.
  - Số kiểu Việt Nam: dấu phẩy thập phân, khoảng trắng tách nhóm, phần thập phân tô đỏ.

### #11 · Đường hầm · `demos/11-duong-ham.html`
- **Ý tưởng:** slide cũ lao về phía trước (`scale 2 + blur 14px`), các vòng hầm nở lần lượt, bay xuyên qua chúng tới slide mới.
- **Cách làm:**
  - Mỗi vòng là `radial-gradient` có tâm trong suốt bán kính `--r` và một viền sáng 16 px.
  - Tween biến CSS: `to(rings, {"--r": "1500px", stagger: .24})`.
  - Viền lấy màu nhấn của slide đích, nếu không thì các vòng tối lẫn vào nhau.
- **Nguồn:** bộ slide TP.HCM (học từ TikTok Neu Web Studio).

### #12 · Chữ khổng lồ sau vật · `demos/12-chu-sau-vat.html`
- **Ý tưởng:** chữ to nằm sau, vật thể SVG đè phía trước (kiểu bìa tạp chí), đổi cảnh bằng 3 dải chéo.
- **Cách làm:**
  - Dải: rộng 3600 px, `skewX(-16deg)`, `x 2500 → −4100`, 1,2 s `power2.inOut`, stagger 0,1.
  - Hiện slide mới đúng lúc dải giữa che kín (0,7 s).
  - Chữ `x 420 → 0` chạy chậm hơn vật thể, tạo parallax.
- **Mẹo:** không cần ảnh tách nền. Vẽ vật bằng SVG có `drop-shadow` là đủ tạo chiều sâu.

### #13 · Lật từ xa · `demos/13-lat-tu-xa.html`
- **Cách làm (Codrops 13):**
  - Slide cũ `yPercent −100·dir`.
  - Slide mới `from {rotationX: 140, scale: .1, z: −1000, autoAlpha: 0}`, `transformPerspective 1500`, bắt đầu ở 0,1 s.
  - Ruột slide mới `scale 1.8 → 1` ở 0,17 s, tất cả 1,2 s `power3.inOut`.

### #14 · Rèm sân khấu · `demos/14-rem-san-khau.html`
- **Ý tưởng:** rèm nhung khép, đổi cảnh, mở ra. Khi mở, rèm **nén ngang** (`scaleX 1 → .22` từ mép ngoài) thay vì trượt cả tấm, nên các nếp dồn lại như rèm thật.
- **Cách làm:** nếp rèm bằng `repeating-linear-gradient`, viền rèm trên bằng `repeating-radial-gradient`, đèn rọi bằng `conic-gradient` làm mờ.
- **Nguồn:** bộ slide The Sea God Returns.

### #15 · Lá chắn khép mở · `demos/15-la-chan.html`
- **Cách làm (Codrops 15):**
  - Hai tấm phủ màn hình: tấm dưới `yPercent 100 → 50`, tấm trên `−100 → −50` (0,8 s `power3.inOut`).
  - Đổi slide, rồi hai tấm lùi `±100` (1,1 s `expo`).
  - Slide cũ và mới cùng trạng thái `scale 1.1, rotation 2·dir` ở giữa chừng.

### #16 · Khe mở · `demos/16-khe-mo.html`
- **Cách làm (Codrops 23):**
  - Khe là `polygon` 4 đỉnh `band(trên, dưới, nghiêng)`: `band(50,50,5·dir) → band(39,61,0)` (0,8 s `power3.out`), rồi `band(0,100,0)` (1 s `power4.inOut`, từ 0,55 s).
  - Ruột slide mới `scale 1.4 → 1`. Slide cũ `brightness 35%`.

### #17 · Cắt chéo · `demos/17-cat-cheo.html`
- **Cách làm (Codrops 27):**
  - `Stage.util.pieces(from, [polygon trái, polygon phải])` với đường cắt từ 62% trên xuống 38% dưới.
  - Mảnh trái `x 24%, y −100%`, mảnh phải ngược lại (trễ 0,06 s), 1,2 s `power4.inOut`.
- **Mẹo:** kẻ sẵn một đường mảnh trùng đúng đường cắt (SVG line toạ độ 1190,4 → 729,6) như báo trước nhát chém.

### #18 · Bốn mảnh ghép · `demos/18-bon-manh.html`
- **Cách làm (Codrops 28):**
  - 4 mảnh `inset(…49.5%…)` (chồng mép 1% để không hở khe).
  - Vị trí xa `xPercent, yPercent = ±50`, 1,2 s `expo.inOut`.
  - Tiến: mảnh của slide mới bay vào. Lùi: mảnh của slide cũ bay ra.
- **Mẹo:** dùng cho slide bố cục lưới 2×2 thì đường ghép trùng đường lưới.

### #19 · Bản lề rơi · `demos/19-ban-le-roi.html`
- **Cách làm (Codrops 29):** `transformOrigin` góc dưới trái (tiến) hoặc dưới phải (lùi), `rotation 90·dir`, `power3.in` 1,1 s (nhanh dần như vật rơi), slide cũ `zIndex` cao.

### #20 · Cột dâng · `demos/20-cot-dang.html`
- **Cách làm (Codrops 26):**
  - 5 mảnh cột `inset(0 (100−(i+1)·20)% 0 i·20%)`.
  - Mỗi cột `yPercent 100·dir → 0`, 1,1 s `expo.inOut`, trễ `|i − 2| × 0,09 s` (giữa trước).

### #21 · Chuyển cảnh WebGL (65 kiểu) · `demos/21-chuyen-canh-webgl.html`
- **Ý tưởng:** ảnh nền vẽ bằng WebGL, chuyển ảnh bằng shader. Chữ vẫn là HTML phía trên.
- **Thư viện tự viết** `lib/gltransition.js`: nạp hàm `vec4 transition(vec2 uv)` của gl-transitions, tự thêm `getFromColor`, `getToColor`, `progress`, `ratio`. Tham số lấy từ `defaultParams`. Bỏ các kiểu cần `sampler2D` phụ (displacement, luma).
- **Dữ liệu:** `vendor/gl-transitions.json` (gói npm gl-transitions 1.43.0, 67 kiểu, phần lớn MIT; mỗi kiểu ghi tác giả, hiện ở góc slide).
- **Kiểu đẹp nhất cho slide:** crosswarp, Dreamy, GlitchMemories, InvertedPageCurl, Swirl, WaterDrop, burn, cube, doorway, kaleidoscope, morph, pixelize, ripple, wind, CrossZoom, directionalwarp, hexagonalize, luminance_melt.
- **Thông số:** `{p: 0 → 1}` 1,6 s `sine.inOut`. Chữ cũ mờ trong 0,3 s đầu, chữ mới vào ở 1,05 s.
- **Ảnh:** NASA (phạm vi công cộng), cắt 1600×900, nguồn ghi trong `img/nasa/NGUON.md`.

### #22 · Tan thành cát · `demos/22-tan-thanh-cat.html` + `lib/cat-bui.js`
- **Cách làm:**
  - Vẽ chữ lên canvas 2D ẩn, `getImageData`, cứ 3 px lấy một hạt: khoảng 13–20 nghìn hạt.
  - Mọi chuyển động nằm trong vertex shader, theo tiến trình `u`: trễ theo x (gió thổi từ trái), bay theo gió + nhiễu, xoáy, nhỏ và mờ dần.
  - Ghép chữ mới = chạy ngược `u: 1 → 0`, bắt đầu từ 0,45 s để không có khoảng trống.
- **Dùng lại:**
  - `new CatBui(canvas).fromText(text, {font, x, y, gradient})`, rồi `draw([{set, u}])`.
  - `fromDraw(paint)` lấy hạt từ bất kì hình nào vẽ bằng canvas 2D.

### #23 · Hạt kết thành hình · `demos/23-hat-ket-hinh.html`
- **Cách làm:**
  - three.js `Points` với `ShaderMaterial`, thuộc tính `position` (điểm đầu), `aTo`, `cFrom`, `cTo`, `aRnd`.
  - Vertex shader: `k = ease(clamp((uT − aRnd·.35)/.65))`, vị trí `mix(đầu, cuối, k)` cộng phồng `sin(π·k)` theo hướng ra ngoài.
  - `AdditiveBlending`, `depthWrite: false`.
  - Các hình: cầu, 3 quỹ đạo elip nghiêng, xoắn kép ADN (2 mạch + cặp base), hành tinh có vành, chữ (lấy mẫu canvas).
- **Thông số:** morph 2,2 s, cả cụm xoay `rotation.y += 0.0025` mỗi khung.

### #24 · Bảng tuần hoàn bay · `demos/24-bang-tuan-hoan-bay.html`
- **Cách làm:** three.js `CSS3DRenderer`. 118 `div` là ô thật, nên chữ sắc nét.
- **Bốn bộ vị trí:**
  - Bảng: cột × 140, hàng × 180.
  - Cầu: `setFromSphericalCoords(800, φ = acos(−1 + 2i/l), θ = √(lπ)·φ)`, mặt hướng ra ngoài bằng `lookAt(vị trí × 2)`.
  - Xoắn ốc: `setFromCylindricalCoords(900, i·0.175 + π, −8i + 450)`.
  - Lưới: 5 × 5 × 5.
- Mỗi ô tween với thời lượng ngẫu nhiên 1,4–2,4 s `expo.inOut`. Màu theo khối s/p/d/f tính từ cột và hàng.
- **Dữ liệu:** `vendor/periodic-table.json`, lấy từ ví dụ three.js r160, chỉ dùng kí hiệu, tên và Z. Bỏ khối lượng vì số trong ví dụ là giá trị cũ.
- **Mẹo:** lớp lưới đứng gần camera quá sẽ to tràn màn hình. Đẩy lùi cả lưới (z − 3000) và đặt camera z = 3400.

### #25 · Nền cực quang · `demos/25-nen-cuc-quang.html`
- **Cách làm:**
  - Fragment shader: fbm 5 lớp + domain warping tạo rèm sáng dọc, thêm tia mảnh và sao lấp lánh.
  - Màu trộn 3 `uniform vec3`. Đổi slide = tween 9 số màu bằng `endArray` (có sẵn trong lõi GSAP).
  - Vẽ ở nửa độ phân giải (960×540) rồi kéo giãn, đủ đẹp vì nền mềm.
- **Chữ vào ra bằng blur:** `fromTo({filter: "blur(10px)"}, {filter: "blur(0px)", clearProps: "filter"})`.

### #26 · Bút dạ quang · `demos/26-but-da-quang.html`
- **Tô dạ quang:** `mark { background-image: linear-gradient(100deg, transparent .5%, màu 2.5%, màu 96%, transparent 99%); background-size: 0% 100% }`, tween `backgroundSize → "100% 100%"`, thêm `box-decoration-break: clone`. Nhớ `background-color: transparent` (mark có nền vàng sẵn).
- **Gạch chân, khoanh tay:**
  - Đo khung chữ bằng `getBoundingClientRect()`, trừ mép sân khấu rồi chia `Stage.scale` để ra toạ độ 1920×1080.
  - Sinh đường SVG (sóng nhẹ hoặc elip lệch đi quá 1 vòng), vẽ bằng DrawSVG.
- **Bố cục:** bài thơ là lớp dùng chung, slide chỉ chứa lời phê. Đi tiếp thì đánh dấu thêm bước mới, lùi lại thì xoá bước đó.

### #27 · Máy chữ · `demos/27-may-chu.html`
- **Cách làm:**
  - Timeline gồm các `call()` thêm từng kí tự, nhịp 0,035–0,075 s; sau dấu câu nghỉ 0,32 s.
  - Gõ nhầm: thêm kí tự sai, chờ 0,28 s, xoá.
  - Con trỏ là khối nhấp nháy CSS `steps(1)`.
- **Lợi ích:** vì là timeline GSAP nên Phát lại, tua đều dùng được.

### #28 · Chữ là cửa sổ · `demos/28-chu-cua-so.html`
- **Cách làm:**
  - SVG `mask` gồm hình chữ nhật trắng khổng lồ và chữ đen. Lớp tối dùng mask này nên chữ thành lỗ thủng nhìn ra ảnh.
  - Tìm điểm sâu trong nét chữ: vẽ chữ trên canvas ẩn, lấy điểm mà cả ô 15×15 quanh nó đều là chữ, gần giữa nhất.
  - Phóng lớp tối quanh điểm đó: `scale 1 → 90`, 1,5 s `power4.in`.
- **Lưu ý:** thuộc tính `fill="var(--x)"` trong SVG không ăn biến CSS, phải ghi màu thật.

### #29 · Chữ theo quỹ đạo · `demos/29-chu-theo-quy-dao.html`
- **Cách làm:**
  - `<textPath href="#orb">`, tween `attr: {startOffset}` để chữ trôi.
  - Hành tinh đi theo phương trình Kepler: `M` tăng đều, giải `M = E − e·sin E` bằng Newton 6 bước. Toạ độ từ tâm: `(a·cos E, b·sin E)`, Mặt Trời ở tiêu điểm `(+a·e, 0)`.
  - 12 hình quạt cùng khoảng thời gian, nên diện tích bằng nhau.
- **Lưu ý:** chữ trên đường khép kín luôn có một đoạn bị ngược. Cho chữ trôi liên tục để không đứng yên ở đoạn ngược.

### #30 · Chữ dao động · `demos/30-chu-dao-dong.html`
- **Cách làm:**
  - Font biến thiên Roboto Flex (có tiếng Việt), mỗi khung đặt `font-variation-settings: "wght" …, "wdth" …` cho từng chữ cái theo `sin(k·x − ωt)`.
  - Độ rộng chạy lệch pha 90° so với độ đậm.
  - Đồ thị `polyline` 200 điểm cùng công thức. Đổi slide = tween tần số f và biên độ A.
- **Link font:** `family=Roboto+Flex:opsz,wdth,wght@8..144,25..151,100..1000` (trục viết theo thứ tự chữ cái).

### #31 · Biểu đồ tự vẽ · `demos/31-bieu-do-tu-ve.html`
- **Cột:** `scaleY 0 → 1` với `svgOrigin` ở đáy cột (dùng `getBBox()`), số chạy bằng tween `{v}` và `toLocaleString("vi-VN")`.
- **Tròn:** mỗi phần là một `circle` với `stroke-dasharray: cung, phần còn lại` và `stroke-dashoffset: −tổng các phần trước`. Tween `stroke-dasharray` từ `0 C`, các phần nối tiếp nhau.
- **Đường:** DrawSVG cho `polyline`, chấm và nhãn hiện đúng lúc đầu bút đi qua (thời điểm = hoành độ / chiều dài × thời lượng).
- **Số liệu đã kiểm:**
  - Tốc độ âm: không khí 340, nước 1500, thép 6100 m/s (SGK Vật lí 7).
  - Không khí: 78% nitrogen, 21% oxygen, 1% khí khác (KHTN 6).
  - CO₂ Mauna Loa (NOAA, tải file thật tháng 11/2026): 1960 316,91 · 1970 325,68 · 1980 338,76 · 1990 354,45 · 2000 369,71 · 2010 390,10 · 2020 414,21 · 2025 427,35 ppm.

### #32 · Lưới bento · `demos/32-luoi-bento.html`
- **Cách làm:**
  - Một lưới CSS Grid dùng chung, mỗi slide là một `grid-template-areas` (L0–L3) và một thẻ được mở.
  - `Flip.getState(cards)`, đổi class, rồi `Flip.from(state, {duration: 1, ease: "power3.inOut", stagger: .03, nested: true})`.
  - Thẻ mở hiện thêm đoạn giải thích, thẻ thu nhỏ chỉ còn tiêu đề.
- **Màu chữ trên nền trắng:** dùng tông đậm (#2f4fd6, #c4471c, #0b7d60, #6d3fd6, #a86a00, #c02556) để đủ độ tương phản.

### #33 · Dòng thời gian · `demos/33-dong-thoi-gian.html`
- **Cách làm:**
  - Băng rộng 9000 px, mỗi mốc cách 1400 px. Chuyển slide = tween `x` của băng (1,4 s `expo.inOut`), lớp sao nền đi `0,3 ×` quãng đường.
  - Mốc mới: chữ trồi lên, mô hình vẽ lại bằng DrawSVG.
- **Mẹo:** gọi GSAP với danh sách rỗng sẽ hiện cảnh báo "target not found". Kiểm tra `length` trước khi thêm tween.

### #34 · Chuyển cảnh ảnh (12 kiểu) · `demos/34-chuyen-canh-anh.html`
- **Dựng lại thông số Codrops** (biến thể 1, 2, 3, 5, 7, 8, 9, 10, 14, 16, 24, 31) thành 12 hàm `(a, b, dir) → timeline`, chọn bằng hộp chọn ở góc.
- **Nổi bật:**
  - Lia máy quay: một đối tượng `cam {zoom, pan}`, `onUpdate` đặt lại `xPercent = (vị trí − pan)·zoom` và `scale = zoom` cho cả hai slide; lùi 0,6 → lia → đẩy vào.
  - Mũi tên: `clip-path` 5 đỉnh có mũi nhọn 18%, slide mới theo sau 12%.
  - Tấm màu: 6 tấm khép theo cặp, cách nhau 0,14 s.

### #35 · Bay lên khí quyển · `demos/35-bay-len-khi-quyen.html`
- **Cách làm:**
  - Thế giới cao 5400 px, đổi slide = tween `cam.y`.
  - Mỗi vật có `data-speed`, dịch thêm `(speed − 1)·quãng đường`.
  - Đồng hồ độ cao tween cùng lúc. Chấm trên thước theo thang log.
- **Số liệu (SGK Địa lí 10):**
  - Đối lưu: tới 8 km (cực) / 16 km (xích đạo), khoảng 80% khối lượng không khí.
  - Bình lưu: tới khoảng 50 km, ozone ở 22–25 km.
  - Tầng giữa: 50–80 km.
  - Tầng nhiệt: 80–800 km; ISS ở khoảng 400 km.

### #36 · Thẻ hỏi đáp · `demos/36-the-hoi-dap.html`
- **Cách làm:**
  - Hai mặt `backface-visibility: hidden`, lật bằng GSAP `rotationY`.
  - Thẻ chặn `pointerdown` và `pointerup` (`stopPropagation`) để không bị chuyển slide khi chạm.
  - Có `tabindex`, Enter để lật.

### #37 · Đèn pin soi · `demos/37-den-pin-soi.html`
- **Cách làm:**
  - Lớp tối `radial-gradient(circle at var(--x) var(--y), trong suốt … đen)`.
  - `gsap.quickTo` cho đèn bám tay mượt.
  - Lớp tối chặn sự kiện chạm để kéo tay không thành vuốt slide.
  - Chuyển slide: bán kính đèn 170 → 1400 → 170.

### #38 · Shader tự viết · `demos/38-shader-tu-viet.html`
- **Ba kiểu, đều theo chuẩn gl-transitions và chạy trên `lib/gltransition.js`:**
  - Phòng tối: tẩy về giấy rồi "tráng", chỗ tối lên trước.
  - Hai tông: trộn độ sáng hai ảnh, tô 2 màu, mạnh nhất giữa chừng `sin(π·p)`.
  - Mực loang: ngưỡng trên trường fbm, viền tối.
- **Mẫu hàm nhiễu dùng lại:** `hash`, `vnoise`, `fbm`, `luma` ở đầu file.

### #39 · Chữ lao tới · `demos/39-chu-lao-toi.html`
- **Cách làm:**
  - `perspective: 900px` trên slide. Mỗi cụm: `z −3000 → 0` (0,7 s `expo.out`), giữ, rồi `z +700` (vượt qua mắt), mờ, nhoè.
  - Nền sao: canvas 2D chiếu `x/z`, vẽ vệt từ vị trí cũ đến mới, tween `speed`.

### #40 · Nền điện ảnh · `demos/40-nen-dien-anh.html`
- **Bốn lớp:**
  - Bokeh: canvas, 60 đốm gradient mềm trôi lên.
  - Nhiễu phim: canvas 480×270 vẽ lại mỗi 2 khung, `mix-blend-mode: overlay`, độ mờ 14%.
  - Vệt sáng lọt: 2 `radial-gradient` cam hồng với `screen`, trôi yoyo 9 s.
  - Viền tối.
- **Chuyển cảnh:** chớp sáng `opacity 0 → .85 → 0`.

### #41 · Chữ nhiễu sóng · `demos/41-chu-nhieu-song.html`
- **Cách làm:**
  - 2 lớp chữ sao chép đỏ và xanh, `mix-blend-mode: screen`.
  - Mỗi "cơn nhiễu" là 6–12 bước `set()` cách 0,05 s: lệch `x` ngẫu nhiên, `clip-path: inset(a% 0 b% 0)` chỉ để lộ một dải.
  - Thêm vệt sáng ngang nhấp nháy.
  - Lúc nghỉ, `gsap.delayedCall` ngẫu nhiên gọi cơn nhiễu nhẹ.
- **Nguồn:** Codrops CSS Glitch Effect.

### #42 · Chữ tan chảy · `demos/42-chu-tan-chay.html`
- **Cách làm:**
  - Hai chữ chồng nhau: `blur = min(8/f − 8, 100) px`, `opacity = f^0.4` (chữ cũ dùng 1 − f).
  - Cả khối có bộ lọc SVG `feColorMatrix` với hàng alpha `0 0 0 255 −140`, cắt ngưỡng chỗ nhoè thành mép sắc nên trông như chất lỏng dính nhau.
- **Lưu ý:** chữ phải một màu.

### #43 · Sóng nhiệt, gợn nước · `demos/43-song-nhiet.html`
- **Cách làm:**
  - `feTurbulence` (tần số y lớn hơn x để rung ngang) + `feDisplacementMap`. Tween `attr: {baseFrequency}` qua lại.
  - Chỉ áp lên vùng cần rung.
  - Phản chiếu mặt hồ: `<use>` lật bằng `scale(1, −1)`.
  - Chuyển slide: bộ lọc `#wave`, tween `scale` 0 → 140 → 0.

### #44 · Vòng thẻ 3D · `demos/44-vong-the-3d.html`
- **Cách làm:**
  - Thẻ `rotateY(i·45°) translateZ(760px)`. Xoay khung cha về `−i·45°` theo hướng ngắn nhất.
  - Độ mờ theo `cos` của góc. Kéo tay đổi ra góc, thả thì làm tròn về thẻ gần nhất.
- **Bẫy:** GSAP ghép `translate` trước `rotate`, nên vòng tròn (xoay rồi mới đẩy ra) phải viết `transform` bằng tay.

### #45 · Đồng hồ đếm ngược · `demos/45-dem-nguoc.html`
- **Cách làm:**
  - Vòng: `stroke-dasharray = chu vi`, tween `stroke-dashoffset` đúng số giây, `ease: none`.
  - Âm thanh Web Audio: bíp sin 880 Hz, còi răng cưa 220 Hz. Khởi tạo trong nút bấm vì trình duyệt cấm tự phát.
- **Bẫy:** không bao giờ animate `.stage`, vì nó giữ `transform` co giãn. Muốn rung thì rung slide.

### #46 · Vòng quay may mắn · `demos/46-vong-quay.html`
- **Cách làm:**
  - Ô = hình quạt `path` (cung bán kính 430), chữ `rotate(tâm ô) translate(0, −300)`.
  - Chọn ô thắng trước: `đích = vòng cũ + 6·360 + (360 − tâm ô) + lệch`, 5 s `power4.out`.
  - Ô dưới kim = `floor(((360 − R mod 360) mod 360)/bước)`; đổi ô thì kêu "tách" và lắc kim.
  - Pháo giấy bằng Physics2DPlugin.
- **Đổi nội dung:** sửa `data-items="A|B|C"` của slide.

### #47 · Mô phỏng con lắc · `demos/47-con-lac.html`
- **Cách làm:**
  - Giải `θ'' = −(g/l)·sin θ` bằng RK4, 4 bước con mỗi khung.
  - Đo T bằng hai lần liên tiếp đi qua vị trí cân bằng theo cùng chiều (nội suy thời điểm).
  - Đã kiểm: l = 2 m cho T đo được 2,84 s, công thức cũng 2,84 s.
- **Bàn phím:** thanh trượt chặn chạm. Khung chung đã bỏ qua phím khi đang ở trong `input`.

### #48 · Mạch điện bật tắt · `demos/48-mach-dien.html`
- **Cách làm:**
  - Dòng điện = `path` theo dây, `stroke-dasharray: 1 46` + đầu tròn thành chuỗi chấm, tween `stroke-dashoffset` âm liên tục. Electron là đường vẽ ngược chiều.
  - Công tắc `role="switch"`, xoay cần gạt quanh chốt bằng `svgOrigin`. Đèn sáng bằng gradient và chập chờn nhẹ.

---

## 4. Kho ý tưởng chưa làm (đã học, chờ dựng)

**32 kiểu chuyển cảnh của Codrops Slideshow Animations** (đã xem từng khung hình). Danh sách kèm số demo gốc:

Đã dựng thành mẫu: 12 → #03, 13 → #13, 15 → #15, 23 → #16, 25 → #04, 26 → #20, 27 → #17, 28 → #18, 29 → #19, 30 → #05, 32 → #06.

| Số | Tên | Mô tả |
|---|---|---|
| 1 | Parallax | slide đẩy dọc, ảnh chạy chậm hơn khung |
| 2 | Stretch | ảnh bị kéo dài và nghiêng khi chạy |
| 3 | Inset | slide cũ co lại và ảnh phóng to, slide mới trượt đè lên |
| 4 | Rise | slide cũ co, trôi, mờ; slide mới dâng lên |
| 5 | Fly-off | slide cũ co, nghiêng, bay đi |
| 6 | Wide | đẩy ngang, ảnh kéo giãn bề ngang |
| 7 | Flash | slide mới nở ra từ hư không, loá sáng |
| 8 | Card | ảnh mới bay vào như tấm thẻ dẹt rồi nở đầy màn hình |
| 9 | Spin | slide cũ xoay thu nhỏ tới mất, slide mới xoay vào |
| 10 | Diagonal | vào theo đường chéo |
| 11 | Sweep | một khối màu quét dọc |
| 13 | Flip | slide mới lật vào từ xa |
| 14 | Collapse | slide cũ sập sang ngang, slide mới mở từ phía kia |
| 15 | Shutters | 2 tấm đen khép từ trên dưới rồi mở |
| 16 | Panels | 6 tấm màu khép từ 2 bên theo cặp |
| 17 | Unveil (WebGL) | ảnh bong một góc và cuộn lại như tờ giấy |
| 18 | Darkroom (WebGL) | ảnh bạc màu thành giấy trắng, ảnh mới "tráng" lên như phòng tối |
| 19 | Duotone (WebGL) | ảnh thành bản in 2 màu, hình khối chảy sang ảnh mới |
| 20 | Rearrange (WebGL) | ảnh mới ghép lại từ điểm ảnh của ảnh cũ, mỗi điểm bay tới chỗ cùng độ sáng |
| 21 | Sand (WebGL) | ảnh vỡ thành hạt cát bị gió cuốn |
| 22 | Stir (WebGL) | ảnh hoá lỏng và bị khuấy |
| 23 | Slit | ảnh mới mở ra từ một dải hẹp duỗi thẳng và rộng ra |
| 24 | Pan | máy quay lùi ra, lia sang ảnh mới, đẩy vào |
| 26 | Columns | ảnh mới dâng lên theo 5 cột, cột giữa trước |
| 27 | Split | ảnh cũ cắt chéo, hai nửa trượt lệch nhau |
| 28 | Quadrants | ảnh mới đến thành 4 mảnh bay từ 4 góc khoá lại |
| 29 | Hinge | ảnh cũ ngã qua một góc dưới rồi rơi |
| 31 | Chevron | một mũi tên đỏ quét qua, ảnh mới theo sau |

**Từ các bộ slide đã làm trước** (mã có sẵn trong repo):
- Đường hầm nhiều lớp, dải chéo + chữ khổng lồ sau vật thể, phóng qua "cửa sổ", lật khối, tán lá mở: `thuyet-trinh/kinh-te-moi-truong-tphcm/nguon/app.js`, các kiểu `data-tr`.
- Bảo tàng nhiều lớp parallax + tán lá tiền cảnh: `toi-co-mot-uoc-mo/nguon/`.
- Rèm sân khấu vén, rối giấy: `eco-polis-sea-god/nguon/`.

**Nhóm khác:**
- Chữ hiệu ứng bằng WebGL vẽ đè lên chữ DOM (Codrops TextCharacterAnimations: photocopy, caustics, photon, filament).
- Hạt kết thành chữ/hình (three.js), bảng tuần hoàn bay thành cầu/xoắn ốc (CSS3D).
- Nền lưới gradient chuyển màu, hạt bụi, ánh sáng lọt.
- Biểu đồ tự vẽ, lưới bento ghép lại (Flip).

---

## 5. Nguồn đã học
- github.com/codrops/SlideshowAnimations (32 demo, MIT): đọc mã timeline các demo 12, 25, 30, 32, chụp khung hình cả 32.
- github.com/codrops/TextCharacterAnimations (19 kiểu chữ, GSAP 3.15, 2026), TextBlockTransitions, TypeShuffleAnimation, PageTransitions.
- gsap.com/docs/v3: Flip, SplitText, ScrambleText, DrawSVG. Từ GSAP 3.13 mọi plugin đều miễn phí. Thư viện dùng bản 3.15.0 trong `vendor/gsap/`.
- help.figma.com (Smart animate trong Figma Slides), revealjs.com/auto-animate.
- Codrops (tympanus.net), CodePen và Awwwards bị chặn khi truy cập từ máy chủ này. Thay vào đó đọc mã gốc trên GitHub.
