"""Tạo bản trang chính để đăng lên claude.ai (không có <!doctype>, <html>, <head>, <body>)
và in ra danh sách file kèm theo cho tham số `files` của công cụ Artifact.

Chạy: python3 tools/build_artifact.py <thư mục ra>
"""
import json, os, re, sys

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(root, 'build')
os.makedirs(out, exist_ok=True)

s = open(os.path.join(root, 'index.html'), encoding='utf-8').read()
head = s[s.index('<title>'):s.index('</head>')]
body = s[s.index('<body>') + len('<body>'):s.index('</body>')]
head = re.sub(r'<meta charset[^>]*>\s*', '', head)
head = re.sub(r'<meta name="viewport"[^>]*>\s*', '', head)
page = head.strip() + '\n' + body.strip() + '\n'
assert '<body>' not in page and '<head>' not in page and '<!doctype' not in page.lower()
open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(page)

# các file trang cần: demo, khung chung, thư viện, ảnh đại diện, danh mục
files = {}
def add(rel):
    files[rel] = os.path.join(root, rel)
add('effects.js')
for d in ['demos', 'lib', 'thumbs']:
    for f in sorted(os.listdir(os.path.join(root, d))):
        add(f'{d}/{f}')
used = set()
for f in os.listdir(os.path.join(root, 'demos')):
    used.update(re.findall(r'\.\./(vendor/[^"\']+)', open(os.path.join(root, 'demos', f), encoding='utf-8').read()))
for v in sorted(used):
    full = os.path.join(root, v)
    if v.endswith('/') or os.path.isdir(full):          # thư mục (ví dụ importmap "three/addons/"): lấy mọi file .js bên trong
        for dp, _, fs in os.walk(full):
            for f in sorted(fs):
                if f.endswith('.js'):
                    add(os.path.relpath(os.path.join(dp, f), root))
    elif os.path.exists(full):
        add(v)
# ảnh dùng chung (demo nạp bằng đường dẫn ghép chuỗi nên không bắt được bằng regex)
for dp, _, fs in os.walk(os.path.join(root, 'img')):
    for f in sorted(fs):
        if not f.endswith('.md'):
            add(os.path.relpath(os.path.join(dp, f), root))
print(json.dumps(files, ensure_ascii=False, indent=1))
print(len(files), 'files', file=sys.stderr)
