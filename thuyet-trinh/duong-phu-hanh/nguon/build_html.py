"""Ráp nội dung Doc (content.json) vào khung deck.src.html.
Ra 2 file:
  deck.html              bản offline / chạy thử (font trong thư mục fonts/, tải bằng get_fonts.py)
  duong_phu_hanh.html    bản đăng online claude.ai: không có thẻ html/head/body, GSAP từ cdnjs, app.js + cat-bui.js nhúng thẳng
"""
import json, re, urllib.parse

src = open('deck.src.html', encoding='utf-8').read()
paras = json.load(open('content.json', encoding='utf-8'))

for i, p in enumerate(paras):
    key = '{{P%d}}' % i
    assert src.count(key) == 1, key
    src = src.replace(key, p['html'])
assert '{{P' not in src

# chữ Hán dùng trong trang → chỉ tải đúng các chữ đó của font Noto Serif TC
han = ''.join(sorted(set(re.findall(r'[㐀-鿿]', src))))
FONT_MAIN = 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&display=swap'
FONT_HAN = 'https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@500;900&display=swap&text=' + urllib.parse.quote(han)
links = ('<link rel="preconnect" href="https://fonts.googleapis.com">\n'
         '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
         f'<link rel="stylesheet" href="{FONT_MAIN}">\n'
         f'<link rel="stylesheet" href="{FONT_HAN}">')
deck = src.replace('<!--FONTS-->', '<link rel="stylesheet" href="fonts/fonts.css">')   # bản offline: font tải về (get_fonts.py)
open('deck.html', 'w', encoding='utf-8').write(deck)
online = src.replace('<!--FONTS-->', links)
json.dump({'main': FONT_MAIN, 'han': FONT_HAN}, open('font_urls.json', 'w'), indent=1)

# bản online
body = online[online.index('<title>'):]
body = body.replace('</head>\n<body>\n', '\n').replace('</body>\n</html>\n', '').replace('</body>\n</html>', '')
body = body.replace('<script src="vendor/gsap.min.js"></script>', '<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>')
for f in ['lib/cat-bui.js', 'app.js']:
    tag = f'<script src="{f}"></script>'
    assert tag in body, f
    body = body.replace(tag, '<script>\n' + open(f, encoding='utf-8').read() + '\n</script>')
assert '<body' not in body and '</head>' not in body and '<html' not in body
open('duong_phu_hanh.html', 'w', encoding='utf-8').write(body)
print('ok · chữ Hán:', han, '· online', len(body) // 1024, 'KB')
