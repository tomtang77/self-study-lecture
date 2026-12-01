#!/usr/bin/env python3
"""編譯國中英文會考自學課：依 core/books.json，每一份（文法、題型寫作與單字）各合成單一 HTML。

用法：python3 build.py [grammar|skills]（不指定就兩份都編）
  - core/：共用版面（00-page.html）、共用程式（*.js，依檔名排序；90-app.js 最後載入）、共用片語 phrases.json
  - chapters/<id>/：lesson.json（講稿、小問題、解題示範、要朗讀的例句、結尾語）、panels.html（該章互動分頁）、ch.js（該章程式）
  - cache/：錄好的 mp3（以「語言＋內容」雜湊命名，改了哪句只重錄哪句）；*.c32.mp3 為 32 kbps 壓縮版
"""
import asyncio, base64, hashlib, json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

import edge_tts

ROOT = os.path.dirname(os.path.abspath(__file__))
CORE, CHS, CACHE = (os.path.join(ROOT, d) for d in ('core', 'chapters', 'cache'))
BOOKS = json.load(open(os.path.join(CORE, 'books.json'), encoding='utf-8'))
VOICES = {'zh': 'zh-TW-HsiaoChenNeural', 'en': 'en-GB-SoniaNeural'}
MALE = ('♂', 'en-GB-RyanNeural')  # 英文句子開頭加 ♂ → 用男聲錄（聽力對話的男生角色）

def key_of(lang, text):
    return lang + hashlib.sha1(text.encode('utf-8')).hexdigest()[:10]

def strip_tags(h):
    return re.sub(r'<[^>]+>', '', h).replace('&nbsp;', ' ').replace('<br>', ' ').strip()

def e_text(b):
    return b[3] if len(b) > 3 else re.sub(r'\s+', ' ', strip_tags(b[1].replace('<br>', ' ')))

def collect(data):
    pieces = {}
    def add(chunks):
        for c in chunks:
            pieces[key_of(c[0], c[1])] = (c[0], c[1])
    for seg in data['lesson']:
        for ln in seg['lines']:
            add(ln['say'])
            b = ln.get('board')
            if b and b[0] == 'E':
                add([['en', e_text(b)]])
        add(seg['quiz']['sayQ']); add(seg['quiz']['why'])
    for d in data.get('demos', []):
        for st in d['steps']:
            add(st['say'])
    add(data.get('finish', []))
    add([['en', t] for t in data.get('extraEn', [])])
    return pieces

async def synth(sem, key, lang, text):
    path = os.path.join(CACHE, key + '.mp3')
    if os.path.exists(path) and os.path.getsize(path) > 0:
        return False
    async with sem:
        for attempt in range(4):
            try:
                male = lang == 'en' and text.startswith(MALE[0])
                say = text[len(MALE[0]):].strip() if male else text
                await edge_tts.Communicate(say, MALE[1] if male else VOICES[lang]).save(path + '.part')
                os.replace(path + '.part', path)
                return True
            except Exception as e:
                if attempt == 3:
                    raise RuntimeError('錄音失敗：%s %s（%s）' % (key, text[:30], e))
                await asyncio.sleep(1.5 * (attempt + 1))

def encode(key):
    src, dst = os.path.join(CACHE, key + '.mp3'), os.path.join(CACHE, key + '.c32.mp3')
    if not os.path.exists(dst):
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', src, '-ac', '1', '-ar', '24000', '-b:a', '32k', dst], check=True)
    return dst

def duration(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path],
                         capture_output=True, text=True).stdout.strip()
    return round(float(out), 2)

def js(o):
    return json.dumps(o, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')

def build(name):
    meta = BOOKS[name]
    OUT = os.path.join(os.path.dirname(ROOT), meta['out'])
    ids = [c['id'] for g in meta['groups'] for c in g['chapters']]
    os.makedirs(CACHE, exist_ok=True)
    common = json.load(open(os.path.join(CORE, 'phrases.json'), encoding='utf-8'))
    chapters = []
    for cid in [c for c in ids if os.path.isdir(os.path.join(CHS, c))]:
        p = os.path.join(CHS, cid, 'lesson.json')
        if os.path.exists(p):
            d = json.load(open(p, encoding='utf-8'))
            listed = json.loads(subprocess.run(['node', os.path.join(ROOT, 'tools', 'en-list.js'), os.path.join(CHS, cid, 'ch.js')],
                                               capture_output=True, text=True, check=True).stdout or '[]')
            d['extraEn'] = list(dict.fromkeys(d.get('extraEn', []) + listed))
            chapters.append((cid, d))

    common_pieces = {}
    for v in common['phrases'].values():
        for c in v:
            common_pieces[key_of(c[0], c[1])] = (c[0], c[1])
    ch_pieces = {cid: collect(d) for cid, d in chapters}
    allp = dict(common_pieces)
    for p in ch_pieces.values():
        allp.update(p)

    async def run():
        sem = asyncio.Semaphore(6)
        res = await asyncio.gather(*[synth(sem, k, l, t) for k, (l, t) in allp.items()])
        return sum(1 for r in res if r)
    made = asyncio.run(run())

    dcache_p = os.path.join(CACHE, 'durs.json')
    dcache = json.load(open(dcache_p)) if os.path.exists(dcache_p) else {}
    with ThreadPoolExecutor(8) as ex:
        paths = dict(zip(allp, ex.map(encode, allp)))
        need = [k for k in allp if k not in dcache]
        for k, d in zip(need, ex.map(lambda k: duration(paths[k]), need)):
            dcache[k] = d
    json.dump(dcache, open(dcache_p, 'w'))
    b64 = lambda k: base64.b64encode(open(paths[k], 'rb').read()).decode('ascii')

    def tag(chunks):
        return [[c[0], c[1], key_of(c[0], c[1])] for c in chunks]

    blocks, scripts = [], []
    blocks.append('<script type="application/json" id="book-meta">' + js({k: meta[k] for k in ('title', 'keys', 'groups')}) + '</script>')
    phrases = {k: tag(v) for k, v in common['phrases'].items()}
    blocks.append('<script type="application/json" id="book-common">' + js({'phrases': phrases, 'durs': {k: dcache[k] for k in common_pieces}}) + '</script>')
    blocks.append('<script type="application/json" id="aud-common">' + js({k: b64(k) for k in common_pieces}) + '</script>')
    total = 0
    report = []
    for cid, data in chapters:
        en_keys = {t: key_of('en', t) for t in data.get('extraEn', [])}
        for seg in data['lesson']:
            for ln in seg['lines']:
                ln['say'] = tag(ln['say'])
                b = ln.get('board')
                if b and b[0] == 'E':
                    t = e_text(b)
                    ln['board'] = ['E', b[1], b[2], key_of('en', t)]
                    en_keys[t] = key_of('en', t)
            q = seg['quiz']; q['sayQ'] = tag(q['sayQ']); q['why'] = tag(q['why'])
        for d in data.get('demos', []):
            for st in d['steps']:
                st['say'] = tag(st['say'])
        keys = [k for k in ch_pieces[cid] if k not in common_pieces]
        book = {'lesson': data['lesson'], 'demos': data.get('demos', []), 'finish': tag(data.get('finish', [])),
                'enKeys': en_keys, 'durs': {k: dcache[k] for k in ch_pieces[cid]}}
        panels = open(os.path.join(CHS, cid, 'panels.html'), encoding='utf-8').read()
        blocks.append('<template id="tpl-%s">%s</template>' % (cid, panels))
        blocks.append('<script type="application/json" id="book-%s">%s</script>' % (cid, js(book)))
        blocks.append('<script type="application/json" id="aud-%s">%s</script>' % (cid, js({k: b64(k) for k in keys})))
        mins = sum(dcache[k] for k in ch_pieces[cid])
        total += mins
        report.append('%s：%d 段講稿、%d 個語音片段、%.1f 分鐘' % (cid, len(data['lesson']), len(ch_pieces[cid]), mins / 60))
        scripts.append(os.path.join(CHS, cid, 'ch.js'))

    seen = {}
    for p in scripts:
        for m in re.finditer(r"makeQuiz\(\{\s*p: '(\w+)'", open(p, encoding='utf-8').read()):
            if m.group(1) in seen: raise SystemExit('測驗代號 %s 重複：%s、%s（QZ 是全域的）' % (m.group(1), seen[m.group(1)], p))
            seen[m.group(1)] = p
    core_js = sorted(f for f in os.listdir(CORE) if f.endswith('.js'))
    order = [os.path.join(CORE, f) for f in core_js if not f.startswith('90')] + scripts + [os.path.join(CORE, f) for f in core_js if f.startswith('90')]
    html = open(os.path.join(CORE, '00-page.html'), encoding='utf-8').read()
    for k in ('title', 'sub', 'start'):
        html = html.replace('@%s@' % k.upper(), meta[k])
    html = html.replace('<!--@DATA@-->', '\n'.join(blocks))
    for p in order:
        html += '<script>\n' + open(p, encoding='utf-8').read() + '\n</script>\n'
    html += '</body>\n</html>\n'
    open(OUT, 'w', encoding='utf-8').write(html)

    print('\n'.join(report))
    print('語音片段 %d 個（本次新錄 %d 個），總長 %d 分 %d 秒' % (len(allp), made, total // 60, total % 60))
    print('輸出：%s（%.1f MB）' % (OUT, os.path.getsize(OUT) / 1048576))

if __name__ == '__main__':
    names = sys.argv[1:] or [n for n, m in BOOKS.items() if any(os.path.isdir(os.path.join(CHS, c['id'])) for g in m['groups'] for c in g['chapters'])]
    for n in names:
        print('== %s' % BOOKS[n]['out'])
        build(n)
