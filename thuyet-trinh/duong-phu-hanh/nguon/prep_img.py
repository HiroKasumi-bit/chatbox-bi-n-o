"""Chuẩn bị ảnh cho bộ slide (ảnh gốc tải từ Wikimedia Commons nằm ở img/goc/).
   python3 prep_img.py
Ra:
  img/<tên>.jpg       ảnh nền đã thu về ≤1920 px
  img/junk.png        thuyền buồm tách nền (rembg) và làm tối thành bóng đêm
  img/photos.js       mọi ảnh dạng data URI (WebGL đọc được cả khi mở file offline file://)
  img/NGUON.md        tác giả + giấy phép từng ảnh; credits.txt cho dòng ghi nguồn ở slide cuối
"""
import base64, io, json, os
from PIL import Image

os.chdir(os.path.dirname(os.path.abspath(__file__)))
G, O = 'img/goc', 'img'

SRC = {
    'sky1': ('Milky Way (262681609).jpeg', 'Oliver Griebl', 'CC BY 3.0', 'https://creativecommons.org/licenses/by/3.0'),
    'sky2': ('Milky Way Ii (262683213).jpeg', 'Oliver Griebl', 'CC BY 3.0', 'https://creativecommons.org/licenses/by/3.0'),
    'moonsea': ('Andaman Sea at night, Moonset, Moonlight.jpg', 'Vyacheslav Argenberg', 'CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0'),
    'moonhalo': ('Moonlight Over The Sea (223535943).jpeg', 'Wolfgang Weber', 'CC BY 3.0', 'https://creativecommons.org/licenses/by/3.0'),
    'halong': ('Halong Bay junk.jpg', 'aschaf', 'CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0'),
    'junk': ('Vietnam junk.jpg', 'Bernard Gagnon', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0'),
    'moon': ('FullMoon2010.jpg', 'Gregory H. Revera', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0'),
}


def save_jpg(im, path, q=84):
    im.save(path, 'JPEG', quality=q, optimize=True, progressive=True)


data = {}
for k in ['sky1', 'sky2', 'moonsea', 'moonhalo', 'halong']:
    im = Image.open(f'{G}/{k}.jpg').convert('RGB')
    if im.width > 1920: im = im.resize((1920, round(im.height * 1920 / im.width)), Image.LANCZOS)
    save_jpg(im, f'{O}/{k}.jpg')

# mặt trăng: cắt vuông quanh đĩa trăng, chừa nền đen
try:
    im = Image.open(f'{G}/moon.jpg').convert('RGB')
except Exception:
    print('CHƯA CÓ ẢNH TRĂNG – dùng tạm ảnh đen'); im = Image.new('RGB', (1400, 1400)); im.paste((200, 200, 190), (300, 300, 1100, 1100))
g = im.convert('L').point(lambda v: 255 if v > 40 else 0)
x0, y0, x1, y1 = g.getbbox()
cx, cy, r = (x0 + x1) / 2, (y0 + y1) / 2, max(x1 - x0, y1 - y0) / 2 * 1.18
box = [round(cx - r), round(cy - r), round(cx + r), round(cy + r)]
sq = Image.new('RGB', (box[2] - box[0], box[3] - box[1]), (0, 0, 0)); sq.paste(im, (-box[0], -box[1]))
sq = sq.resize((1400, 1400), Image.LANCZOS)
save_jpg(sq, f'{O}/moon.jpg', 86)

# thuyền: tách nền → bóng tối (giữ chút vân buồm), cắt sát
from rembg import remove, new_session
cut = remove(Image.open(f'{G}/junk.jpg').convert('RGB'), session=new_session('isnet-general-use'))
a = cut.getchannel('A').point(lambda v: 0 if v < 20 else v)
cut.putalpha(a)
cut = cut.crop(a.getbbox())
rgb = cut.convert('RGB').point(lambda v: int(v * .14))
dark = Image.merge('RGBA', (*[ch.point(lambda v, o=o: min(255, v + o)) for ch, o in zip(rgb.split(), (3, 6, 14))], cut.getchannel('A')))
dark = dark.resize((640, round(dark.height * 640 / dark.width)), Image.LANCZOS)
dark.save(f'{O}/junk.png', optimize=True)

for k in ['sky1', 'sky2', 'moonsea', 'moonhalo', 'halong', 'moon']:
    data[k] = 'data:image/jpeg;base64,' + base64.b64encode(open(f'{O}/{k}.jpg', 'rb').read()).decode()
data['junk'] = 'data:image/png;base64,' + base64.b64encode(open(f'{O}/junk.png', 'rb').read()).decode()
open(f'{O}/photos.js', 'w').write('window.PHOTOS = ' + json.dumps(data) + ';\n')

md = ['# Nguồn ảnh (Wikimedia Commons)', '', 'Tất cả là ảnh chụp thật. Trong slide, ảnh được cắt khung, đổi kích thước và chỉnh màu (ảnh Hạ Long ban ngày được chỉnh thành cảnh đêm; thuyền buồm được tách nền và làm tối thành bóng).', '']
cred = []
for k, (f, au, lic, lu) in SRC.items():
    page = 'https://commons.wikimedia.org/wiki/File:' + f.replace(' ', '_')
    md.append(f'- `{k}`: [{f}]({page}) · tác giả **{au}** · giấy phép [{lic}]({lu})')
    cred.append(f'{au} ({lic})')
open(f'{O}/NGUON.md', 'w').write('\n'.join(md) + '\n')
open(f'{O}/credits.txt', 'w').write('Ảnh: ' + ' · '.join(cred) + ' — Wikimedia Commons; đã cắt và chỉnh màu.')
print('photos.js', os.path.getsize(f'{O}/photos.js') // 1024, 'KB ·', 'junk', dark.size)
