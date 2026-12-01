"""Chuẩn bị hình cho bộ slide (bản 3: tranh thật thế kỷ 18–19 + ảnh chụp thật).
Hình gốc tải từ Wikimedia Commons nằm ở img/goc/.   Chạy: python3 prep_img.py
Ra: img/<tên>.jpg (≤1920 px), img/NGUON.md (tác giả, năm, giấy phép), img/credits.txt (dòng ghi nguồn ở slide cuối)
"""
import os
from PIL import Image

os.chdir(os.path.dirname(os.path.abspath(__file__)))
G, O = 'img/goc', 'img'

# tên trong slide: (tệp trên Commons, tác giả, tên tác phẩm, năm, giấy phép)
SRC = {
    'passing': ('Ivan Konstantinovich Aivazovsky - Passing Ship on a Moonlit Night.jpg', 'Ivan Aivazovsky', 'Passing Ship on a Moonlit Night', '1868', 'Public domain'),
    'calcutta': ('Thegalleryofhmscalcutta james tissot 1876.jpg', 'James Tissot', 'The Gallery of HMS Calcutta (Portsmouth)', 'khoảng 1876', 'Public domain'),
    'lastevening': ('James Tissot - The Last Evening.jpg', 'James Tissot', 'The Last Evening', '1873', 'Public domain'),
    'redcliff': ('Night Excursion to the Red Cliff, by Huang Shen.jpg', 'Hoàng Thận (Huang Shen)', 'Đêm du Xích Bích (Night Excursion to the Red Cliff)', '1759', 'Public domain'),
    'wind': ('Ivan Konstantinovich Aivazovsky - A Moonlit Night at Sea, 1885.jpg', 'Ivan Aivazovsky', 'A Moonlit Night at Sea', '1885', 'Public domain'),
    'landing': ('Ivan Konstantinovich Aivazovsky - Moonlit Landing, 1895.jpg', 'Ivan Aivazovsky', 'Moonlit Landing', '1895', 'Public domain'),
    'fire': ('Moonlit Night (Aivazovsky).jpg', 'Ivan Aivazovsky', 'Moonlit Night', 'thập niên 1850', 'Public domain'),
    'singapore': ('Atlas pittoresque pl 134.jpg', 'Louis Le Breton (vẽ), Adolphe Bayot (vẽ người)', 'Rade de Sincapour – Atlas pittoresque, Voyage au pôle Sud et dans l\'Océanie, pl. 134', '1846', 'Public domain'),
    'halong': ('Halong Bay junk.jpg', 'aschaf', 'Ảnh: thuyền buồm ở vịnh Hạ Long', '', 'CC BY 2.0'),
    'moonsea': ('Andaman Sea at night, Moonset, Moonlight.jpg', 'Vyacheslav Argenberg', 'Ảnh: biển Andaman đêm trăng', '', 'CC BY 4.0'),
    'moon': ('FullMoon2010.jpg', 'Gregory H. Revera', 'Ảnh: trăng tròn', '2010', 'CC BY-SA 3.0'),
}
LIC = {'CC BY 2.0': 'https://creativecommons.org/licenses/by/2.0', 'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0',
       'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0'}


def save(im, k, q=84):
    if im.width > 1920: im = im.resize((1920, round(im.height * 1920 / im.width)), Image.LANCZOS)
    im.save(f'{O}/{k}.jpg', 'JPEG', quality=q, optimize=True, progressive=True)


for k in SRC:
    if k == 'moon': continue
    save(Image.open(f'{G}/{k}.jpg').convert('RGB'), k)

# mặt trăng: cắt vuông quanh đĩa trăng, chừa nền đen
im = Image.open(f'{G}/moon.jpg').convert('RGB')
x0, y0, x1, y1 = im.convert('L').point(lambda v: 255 if v > 40 else 0).getbbox()
cx, cy, r = (x0 + x1) / 2, (y0 + y1) / 2, max(x1 - x0, y1 - y0) / 2 * 1.18
box = [round(cx - r), round(cy - r), round(cx + r), round(cy + r)]
sq = Image.new('RGB', (box[2] - box[0], box[3] - box[1]), (0, 0, 0)); sq.paste(im, (-box[0], -box[1]))
save(sq.resize((1400, 1400), Image.LANCZOS), 'moon', 86)

md = ['# Nguồn hình (Wikimedia Commons)', '',
      'Tranh thế kỷ 18–19 (phạm vi công cộng) và ảnh chụp thật (giấy phép Creative Commons). Trong slide, hình được cắt khung và phóng to từng chi tiết; ảnh Hạ Long được chỉnh màu thành cảnh đêm.', '']
cred = []
for k, (f, au, ti, yr, lic) in SRC.items():
    page = 'https://commons.wikimedia.org/wiki/File:' + f.replace(' ', '_')
    lic_md = f'[{lic}]({LIC[lic]})' if lic in LIC else lic
    md.append(f'- `{k}`: **{au}**, *{ti}*{", " + yr if yr else ""} · [{f}]({page}) · {lic_md}')
    cred.append(f'{au}{" (" + lic + ")" if lic in LIC else ""}')
open(f'{O}/NGUON.md', 'w').write('\n'.join(md) + '\n')
seen = []
for c in cred:
    if c not in seen: seen.append(c)
open(f'{O}/credits.txt', 'w').write('Hình: ' + ' · '.join(seen) + ' — tranh thuộc phạm vi công cộng, ảnh theo giấy phép ghi bên cạnh; nguồn Wikimedia Commons.')
print('ok', sum(os.path.getsize(f'{O}/{k}.jpg') for k in SRC) // 1024, 'KB')
