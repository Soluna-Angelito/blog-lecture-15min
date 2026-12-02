# Build one self-contained page. Fonts are subset to the characters the page uses and inlined as WOFF2.
# usage: python -X utf8 build.py <dir holding fontTools + brotli> <output path for the wrapper-less copy>
import sys, os, io, re, base64, json, hashlib
sys.path.insert(0, sys.argv[1])
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.varLib import instancer

here = os.path.dirname(os.path.abspath(__file__))
rd = lambda n: open(os.path.join(here, n), encoding='utf-8').read()
css, body, js = rd('style.css'), rd('body.html'), rd('app.js')

# dark tokens are written once and emitted for both the system setting and an explicit data-theme
m = re.search(r'/\*DARK\{\*/(.*?)/\*\}DARK\*/', css, re.S)
dark = m.group(1).strip()
css = css.replace(m.group(0), '')
css += f'\n@media (prefers-color-scheme:dark){{:root:not([data-theme="light"]){{{dark}}}}}\n:root[data-theme="dark"]{{{dark}}}\n'

ascii_all = ''.join(chr(c) for c in range(32, 127))
text = re.sub(r'<svg class="defs".*?</svg>', '', body, flags=re.S)
every = ''.join(sorted(set(re.sub(r'\s', ' ', text + js) + ascii_all + '“”‘’·×○→…—「」★')))
# the heaviest serif cut is only used for the main title, the part titles and the home link
strong = ''.join(sorted(set(''.join(re.findall(r'<h1[^>]*>(.*?)</h1>', body, re.S) + re.findall(r'class="gw big"[^>]*>(.*?)</p>', body) + re.findall(r'class="home"[^>]*>(.*?)</a>', body)) + ' 0123456789,.원')))
strong = re.sub(r'[<>/="a-zA-Z]', '', strong) + '분'

def woff2(name, chars, wght=None):
    f = TTFont(os.path.join(here, 'fonts', name))
    o = subset.Options(); o.layout_features = ['kern', 'liga', 'palt', 'tnum', 'ccmp', 'locl', 'calt']; o.hinting = False; o.name_IDs = [0, 13, 14]; o.notdef_outline = True
    s = subset.Subsetter(o); s.populate(text=chars); s.subset(f)
    if wght and 'fvar' in f: f = instancer.instantiateVariableFont(f, {'wght': wght})  # keep only the weight range in use
    have = set(chr(c) for c in f.getBestCmap())
    f.flavor = 'woff2'; b = io.BytesIO(); f.save(b)
    return base64.b64encode(b.getvalue()).decode(), have

# name, CSS weight, file, characters, variable range.  Licences: src/fonts/OFL-*.txt and LICENSE-MaruBuri.txt
plan = [('Wanted Sans', '400 700', 'WantedSansVariable.ttf', every, (400, 700)),
        ('MaruBuri', '400 600', 'MaruBuri-SemiBold.ttf', every, None),
        ('MaruBuri', '700', 'MaruBuri-Bold.ttf', strong, None),
        ('HEEJOY', '400 500', 'HEEJOY-Medium.ttf', every, None),
        ('HEEJOY', '600 700', 'HEEJOY-Bold.ttf', every, None)]
ff, cover = '', {}
for fam, w, file, chars, rng in plan:
    data, have = woff2(file, chars, rng)
    ff += f"@font-face{{font-family:'{fam}';font-weight:{w};font-display:block;src:url(data:font/woff2;base64,{data}) format('woff2')}}\n"
    cover[f'{fam}|{w}'] = ''.join(sorted(have))
    print(f'{fam:12} {w:8} {len(data) * 3 // 4 // 1024:5} KB  {len(have)} glyphs  missing: {"".join(c for c in chars if c not in have and c.strip())[:40]}')

title = '블로그 강의 15분 교정본'
icon = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect x='2.5' y='2.5' width='27' height='27' fill='%23fff' stroke='%238fb1e3' stroke-width='3'/%3E%3Cpath d='M7 18C12 13 19 19 25 14' fill='none' stroke='%23b5213e' stroke-width='3.4' stroke-linecap='round'/%3E%3C/svg%3E"
inner = f'<style>\n{ff}{css}</style>\n{body}\n<script>\n{js}</script>\n'
head = ('<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
        '<meta name="robots" content="noindex,nofollow">\n<meta name="format-detection" content="telephone=no">\n'
        '<meta name="theme-color" media="(prefers-color-scheme: light)" content="#f3f5f9">\n<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#10141d">\n'
        f'<title>{title}</title>\n<link rel="icon" href="{icon}">\n')
# cache stamp: 16 hex digits of the page's own SHA-256 (same idea as version-assets in the wedding invitation)
ver = hashlib.sha256((head + inner).encode()).hexdigest()[:16]
inner = inner.replace('__VER__', ver)
open(os.path.join(here, '..', 'version.txt'), 'w', encoding='utf-8', newline='\n').write(ver + '\n')
full = f'<!doctype html>\n<html lang="ko">\n<head>\n{head}</head>\n<body>\n{inner}</body>\n</html>\n'
open(os.path.join(here, '..', 'index.html'), 'w', encoding='utf-8', newline='\n').write(full)
open(sys.argv[2], 'w', encoding='utf-8', newline='\n').write(f'<title>{title}</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n{inner}')
json.dump(cover, open(os.path.join(os.path.dirname(sys.argv[2]), 'cover.json'), 'w', encoding='utf-8'), ensure_ascii=False)
print('index.html', len(full.encode()) // 1024, 'KB;', len(every), 'characters in use')
