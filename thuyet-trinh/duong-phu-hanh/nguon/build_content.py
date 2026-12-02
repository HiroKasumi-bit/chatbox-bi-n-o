"""Tách nội dung Google Doc (export HTML) thành các đoạn giữ nguyên chữ, in đậm, in nghiêng.
Chỉnh sửa duy nhất đã được người dùng đồng ý: "Tác giả thể tâm hồn" -> "Tác giả thể hiện tâm hồn"."""
import re, html, json, sys
s = open('doc.html', encoding='utf-8').read()
css = re.search(r'<style[^>]*>(.*?)</style>', s, re.S).group(1)
bold = set(re.findall(r'\.(c\d+)\{[^}]*font-weight:700', css))
ital = set(re.findall(r'\.(c\d+)\{[^}]*font-style:italic', css))
body = s[s.find('<body'):]
paras = []
for m in re.finditer(r'<p([^>]*)>(.*?)</p>', body, re.S):
    runs = []
    for sm in re.finditer(r'<span([^>]*)>(.*?)</span>', m.group(2), re.S):
        cls = set(re.findall(r'c\d+', sm.group(1)))
        t = html.unescape(re.sub(r'<[^>]+>', '', sm.group(2)))
        if t: runs.append({'t': t, 'b': bool(cls & bold), 'i': bool(cls & ital)})
    plain = ''.join(r['t'] for r in runs)
    if plain.strip(): paras.append(runs)
EDIT = ('Tác giả thể tâm hồn', 'Tác giả thể hiện tâm hồn')
hit = 0
for runs in paras:
    for r in runs:
        if EDIT[0] in r['t']: r['t'] = r['t'].replace(*EDIT); hit += 1
assert hit == 1, hit
def to_html(runs):
    out = []
    for i, r in enumerate(runs):
        t = html.escape(r['t'], quote=False)
        if i == 0 and re.match(r'^-\s?', r['t']) and not r['b']:     # dấu gạch đầu dòng: giữ nguyên kí tự, chỉ bọc để trình bày
            m = re.match(r'^(-\s?)', r['t']); t = f'<span class="dash">{html.escape(m.group(1))}</span>' + html.escape(r['t'][len(m.group(1)):], quote=False)
        if r['i']: t = f'<i>{t}</i>'
        if r['b']: t = f'<b>{t}</b>'
        out.append(t)
    return ''.join(out)
data = [{'plain': ''.join(r['t'] for r in runs), 'html': to_html(runs)} for runs in paras]
json.dump(data, open('content.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for i, d in enumerate(data): print(i, d['plain'][:90])
