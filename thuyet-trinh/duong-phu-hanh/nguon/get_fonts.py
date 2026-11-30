"""Tải font Google về thư mục fonts/ (cho bản offline): fonts/fonts.css + fN.woff2."""
import json, re, subprocess, os
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'
urls = json.load(open('font_urls.json'))
os.makedirs('fonts', exist_ok=True)
for f in os.listdir('fonts'): os.remove(os.path.join('fonts', f))
css_all, n = [], 0
for key in ['main', 'han']:
    css = subprocess.run(['curl', '-sS', '--fail', '-A', UA, urls[key]], capture_output=True, text=True, check=True).stdout
    def dl(m):
        global n
        name = f'f{n}.woff2'; n += 1
        subprocess.run(['curl', '-sS', '--fail', '-o', f'fonts/{name}', m.group(1)], check=True)
        return f'url({name})'
    css_all.append(re.sub(r'url\((https://[^)]+)\)', dl, css))
open('fonts/fonts.css', 'w').write('\n'.join(css_all))
print(n, 'files', sum(os.path.getsize('fonts/' + f) for f in os.listdir('fonts')) // 1024, 'KB')
