"""Đóng gói: thư mục offline + file zip + PDF (ghép từ ảnh chụp trạng thái cuối của từng slide).
   python3 package.py <thư mục ảnh chụp s01.png … s11.png (từ: node qa.js <dir> still)>
Kết quả nằm ở thư mục cha (thuyet-trinh/duong-phu-hanh/):
   Duong_phu_hanh_offline.zip   giải nén → mở index.html (chạy không cần mạng)
   Duong_phu_hanh_slides.pdf    11 trang 1920×1080
"""
import glob, os, shutil, sys, tempfile
from PIL import Image

shots = sys.argv[1]
here = os.path.dirname(os.path.abspath(__file__))
out = os.path.dirname(here)
os.chdir(here)

fs = sorted(glob.glob(os.path.join(shots, 's[0-9][0-9].png')))
assert len(fs) == 11, fs
ims = [Image.open(f).convert('RGB') for f in fs]
pdf = os.path.join(out, 'Duong_phu_hanh_slides.pdf')
ims[0].save(pdf, save_all=True, append_images=ims[1:], resolution=144, quality=90)

tmp = tempfile.mkdtemp()
off = os.path.join(tmp, 'Duong_phu_hanh')
os.makedirs(off)
for d in ['vendor', 'fonts']:
    shutil.copytree(d, os.path.join(off, d))
os.makedirs(os.path.join(off, 'img'))
for f in sorted(os.listdir('img')):
    if f.endswith('.jpg') or f == 'NGUON.md':
        shutil.copy(os.path.join('img', f), os.path.join(off, 'img', f))
shutil.copy('app.js', off)
shutil.copy('deck.html', os.path.join(off, 'index.html'))
shutil.copy(pdf, off)
open(os.path.join(off, 'HUONG_DAN.txt'), 'w', encoding='utf-8').write(
    'Dương phụ hành (Câu 4–6) · slide HTML\n\n'
    'Mở file index.html bằng Chrome hoặc Edge (không cần mạng).\n'
    'Bấm chuột / chạm / dấu cách / →: slide sau · ← / chuột phải / vuốt sang phải: slide trước\n'
    'F: toàn màn hình · R: chạy lại hiệu ứng của slide đang xem\n'
    'Bấm khi hiệu ứng đang chạy: hiện xong ngay, bấm lần nữa để sang slide.\n'
    'Thêm #5 vào cuối đường dẫn để mở thẳng slide 5.\n')
zp = shutil.make_archive(os.path.join(out, 'Duong_phu_hanh_offline'), 'zip', tmp, 'Duong_phu_hanh')
shutil.rmtree(tmp)
print('pdf', len(ims), 'trang,', os.path.getsize(pdf) // 1024, 'KB · zip', os.path.getsize(zp) // 1024, 'KB')
