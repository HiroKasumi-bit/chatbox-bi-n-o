"""Ráp nội dung Doc (content.json) vào khung deck.src.html.
Ra 2 file:
  deck.html              bản offline / chạy thử (font trong fonts/, ảnh trong img/photos.js)
  duong_phu_hanh.html    bản đăng online claude.ai: không có thẻ html/head/body, GSAP từ cdnjs, app.js nhúng thẳng;
                         img/photos.js đăng kèm (tham số files khi publish)
Cần chạy prep_img.py trước (tạo img/photos.js, img/credits.txt).
"""
import html, json, re, urllib.parse

src = open('deck.src.html', encoding='utf-8').read()
paras = json.load(open('content.json', encoding='utf-8'))

for i, p in enumerate(paras):
    key = '{{P%d}}' % i
    assert src.count(key) == 1, key
    src = src.replace(key, p['html'])
assert '{{P' not in src
src = src.replace('{{CREDITS}}', html.escape(open('img/credits.txt', encoding='utf-8').read(), quote=False))

# chữ Hán dùng trong trang → chỉ tải đúng các chữ đó của font Noto Serif TC
han = ''.join(sorted(set(re.findall(r'[㐀-鿿]', src))))
FONT_MAIN = 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&display=swap'
FONT_HAN = 'https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@500;700;900&display=swap&text=' + urllib.parse.quote(han)
links = ('<link rel="preconnect" href="https://fonts.googleapis.com">\n'
         '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
         f'<link rel="stylesheet" href="{FONT_MAIN}">\n'
         f'<link rel="stylesheet" href="{FONT_HAN}">')
deck = src.replace('<!--FONTS-->', '<link rel="stylesheet" href="fonts/fonts.css">')
open('deck.html', 'w', encoding='utf-8').write(deck)
online = src.replace('<!--FONTS-->', links)
json.dump({'main': FONT_MAIN, 'han': FONT_HAN}, open('font_urls.json', 'w'), indent=1)

body = online[online.index('<title>'):]
body = body.replace('</head>\n<body>\n', '\n').replace('</body>\n</html>\n', '').replace('</body>\n</html>', '')
body = body.replace('<script src="vendor/gsap.min.js"></script>', '<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>')
tag = '<script src="app.js"></script>'
assert tag in body and '<script src="img/photos.js"></script>' in body
body = body.replace(tag, '<script>\n' + open('app.js', encoding='utf-8').read() + '\n</script>')
assert '<body' not in body and '</head>' not in body and '<html' not in body
open('duong_phu_hanh.html', 'w', encoding='utf-8').write(body)
print('ok · chữ Hán:', han, '· online', len(body) // 1024, 'KB')
