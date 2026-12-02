"""Chuẩn bị hình cho bản Canva (ảnh tư liệu thật thế kỷ 19, cắt lớp kiểu cắt dán).
Ảnh gốc nằm ở goc/ (tải từ Wikimedia Commons, xem NGUON.md).   Chạy: python3 prep_canva.py
Ra thư mục assets/:
  bg_paper.jpg        nền giấy cũ thật (ảnh chụp tờ giấy cũ), 1920×1080
  couple_backing.png  lớp viền trắng + bóng đổ đặt DƯỚI ảnh đôi vợ chồng đã tách nền bằng Canva
  moon_cut.png        mặt trăng (ảnh chụp 1865) đã cắt khỏi nền đen, có bóng đổ nhẹ
  print_*.png         ảnh in có viền giấy trắng + bóng đổ (thuyền 1856, nhà Nho Nam Kỳ, cảng Singapore 1860)
  tape_*.png          mẩu băng dính giấy
Không phóng to ảnh quá độ phân giải gốc.
"""
import os
import numpy as np
from PIL import Image, ImageFilter, ImageOps
from scipy import ndimage

os.chdir(os.path.dirname(os.path.abspath(__file__)))
G, O = 'goc', 'assets'
os.makedirs(O, exist_ok=True)
rng = np.random.default_rng(7)
SHADOW = (52, 36, 22)


def with_shadow(rgba, margin=48, blur=16, opacity=.34, off=(8, 12)):
    """Đặt ảnh RGBA lên khung trong suốt rộng hơn, thêm bóng đổ mềm phía dưới."""
    w, h = rgba.size
    out = Image.new('RGBA', (w + 2 * margin, h + 2 * margin), (0, 0, 0, 0))
    a = Image.new('L', out.size, 0)
    a.paste(rgba.getchannel('A'), (margin + off[0], margin + off[1]))
    a = a.filter(ImageFilter.GaussianBlur(blur)).point(lambda v: int(v * opacity))
    sh = Image.new('RGBA', out.size, SHADOW + (0,))
    sh.putalpha(a)
    out = Image.alpha_composite(out, sh)
    layer = Image.new('RGBA', out.size, (0, 0, 0, 0))
    layer.paste(rgba, (margin, margin))
    return Image.alpha_composite(out, layer)


def paper_white(size, tone=(247, 242, 231), amp=4):
    """Giấy trắng ngà của viền ảnh in: màu đều + hạt rất nhẹ."""
    w, h = size
    n = rng.normal(0, amp, (h, w, 1))
    base = np.array(tone, float)[None, None, :] + n
    return Image.fromarray(np.clip(base, 0, 255).astype('uint8'), 'RGB')


def sepia(gray):
    return ImageOps.colorize(gray, black=(30, 21, 15), mid=(142, 110, 80), white=(246, 236, 216))


def make_print(img, name, border=.045, max_w=None):
    if max_w and img.width > max_w:
        img = img.resize((max_w, round(img.height * max_w / img.width)), Image.LANCZOS)
    b = round(min(img.size) * border)
    card = paper_white((img.width + 2 * b, img.height + 2 * b))
    card.paste(img, (b, b))
    rgba = card.convert('RGBA')
    out = with_shadow(rgba, margin=50, blur=18, opacity=.36)
    out.save(f'{O}/{name}.png', optimize=True)
    return out.size, b


# 1. Nền giấy: ảnh chụp tờ giấy cũ (Old paper7), xoay ngang, cắt giữa, làm sáng nhẹ cho dễ đọc chữ
p = Image.open(f'{G}/paper_old7.jpg').convert('RGB').rotate(90, expand=True)
W, H = p.size
ch = round(W * 1080 / 1920)
p = p.crop((0, (H - ch) // 2, W, (H - ch) // 2 + ch)).resize((1920, 1080), Image.LANCZOS)
arr = np.asarray(p).astype(float)
arr = 255 - (255 - arr) * .78          # sáng hơn ~22%, giữ vân giấy và nếp gấp
p = Image.fromarray(np.clip(arr, 0, 255).astype('uint8'))
p.save(f'{O}/bg_paper.jpg', quality=90, optimize=True, progressive=True)
print('bg', p.size, np.asarray(p).reshape(-1, 3).mean(0).round())

# 2. Đôi vợ chồng: Canva đã tách nền (ảnh MAHcl9vtziY, 1536×1579). Ở đây chỉ dựng lớp viền trắng + bóng
#    từ mặt nạ xem trước của Canva, nới rộng ra để che sai số, đặt dưới ảnh tách nền.
CW, CH = 1536, 1579
m = Image.open(f'{G}/couple_canva_mask_preview.png').getchannel('A').resize((CW, CH), Image.BICUBIC)
mb = np.asarray(m) > 110
mb = ndimage.binary_fill_holes(mb)
dist = ndimage.distance_transform_edt(~mb)
back = (dist <= 26).astype(float)
back = ndimage.gaussian_filter(back, 3.0)
back = np.clip((back - .5) * 6 + .5, 0, 1)                 # mép mượt, chống răng cưa
M = 70
alpha = np.zeros((CH + 2 * M, CW + 2 * M))
alpha[M:M + CH, M:M + CW] = back
# viền trắng có thể tràn ra ngoài khung ảnh gốc: nới thêm phần sát mép
edge = np.zeros_like(alpha)
edge[M:M + CH, M:M + CW] = mb
d2 = ndimage.distance_transform_edt(edge == 0)
alpha = np.maximum(alpha, np.clip((26 - d2) / 2 + .5, 0, 1))
wb = paper_white((CW + 2 * M, CH + 2 * M), tone=(250, 247, 240), amp=2).convert('RGBA')
wb.putalpha(Image.fromarray((alpha * 255).astype('uint8')))
couple_b = with_shadow(wb, margin=40, blur=18, opacity=.40, off=(10, 14))
couple_b.save(f'{O}/couple_backing.png', optimize=True)
print('couple_backing', couple_b.size, '→ ảnh tách nền nằm lệch', M + 40, 'px mỗi chiều (theo tỉ lệ khung', CW, 'px)')

# 3. Mặt trăng (Lewis M. Rutherfurd, New York, 4/3/1865): cắt theo độ sáng, giữ khối lớn nhất (bỏ chữ ký)
mo = Image.open(f'{G}/moon.jpg').convert('RGB')
a = np.asarray(mo).astype(float)
lum = a @ [.3, .55, .15]
mk = lum > 62
mk = ndimage.binary_opening(mk, iterations=2)
lab, n = ndimage.label(mk)
big = lab == (np.bincount(lab.ravel())[1:].argmax() + 1)
big = ndimage.binary_fill_holes(big)
big = ndimage.binary_closing(big, iterations=3)
al = ndimage.gaussian_filter(big.astype(float), 1.2)
ys, xs = np.where(big)
box = (xs.min() - 4, ys.min() - 4, xs.max() + 5, ys.max() + 5)
rgba = mo.convert('RGBA')
rgba.putalpha(Image.fromarray((al * 255).astype('uint8')))
rgba = rgba.crop(box)
# dịu màu vàng một chút cho hợp tông ảnh muối bạc
r, g, b_, A = rgba.split()
rgb = Image.merge('RGB', (r, g, b_))
gray = ImageOps.grayscale(rgb)
rgb = Image.blend(rgb, sepia(gray), .35)
rgba = rgb.convert('RGBA'); rgba.putalpha(A)
if rgba.height > 1800:
    rgba = rgba.resize((round(rgba.width * 1800 / rgba.height), 1800), Image.LANCZOS)
moon = with_shadow(rgba, margin=36, blur=12, opacity=.28, off=(6, 9))
moon.save(f'{O}/moon_cut.png', optimize=True)
print('moon', moon.size)

# 4. Ảnh in có viền
brig = Image.open(f'{G}/brig.jpg').convert('RGB')
print('print_brig', make_print(brig, 'print_brig', border=.04))

man = Image.open(f'{G}/mandarin.jpg').convert('L').crop((54, 58, 1210, 1412))
man = ImageOps.autocontrast(man, cutoff=.3)
print('print_mandarin', make_print(sepia(man), 'print_mandarin', border=.05))

sg = Image.open(f'{G}/singapore.jpg').convert('RGB').crop((6, 4, 1914, 401))
print('print_singapore', make_print(sg, 'print_singapore', border=.07))


# 5. Băng dính giấy (masking tape): ngà vàng, gần đục, hai đầu xé răng cưa nhỏ, bóng rất nhẹ để nổi trên nền giấy
def tape(w, h, name, seed):
    r_ = np.random.default_rng(seed)
    base = np.ones((h, w, 3)) * [224, 206, 166] + r_.normal(0, 4, (h, w, 1))
    base += np.linspace(-8, 8, w)[None, :, None] + r_.normal(0, 2.5, (1, w, 1))   # sọc sợi giấy dọc
    al = np.full((h, w), .86) + r_.normal(0, .025, (h, w))
    for side in (0, 1):
        cut = np.cumsum(r_.normal(0, 1.1, h)); cut = (cut - cut.min()) / (np.ptp(cut) + 1e-6) * 9 + 2
        for y in range(h):
            k = int(cut[y])
            if side == 0: al[y, :k] = 0
            else: al[y, w - k:] = 0
    im = Image.fromarray(np.clip(base, 0, 255).astype('uint8')).convert('RGBA')
    im.putalpha(Image.fromarray((np.clip(al, 0, 1) * 255).astype('uint8')))
    with_shadow(im, margin=10, blur=3, opacity=.22, off=(2, 3)).save(f'{O}/{name}.png', optimize=True)


tape(300, 78, 'tape_a', 1)
tape(230, 70, 'tape_b', 2)
print('ok', sorted(os.listdir(O)))
