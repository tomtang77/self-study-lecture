#!/usr/bin/env python3
"""編譯「國中英文動詞時態」課件：錄製講稿語音（edge-tts）→ 嵌入 HTML，輸出單一檔案。

用法：python3 build.py
  - src/lesson.json：講稿、小問題、解題示範、需要朗讀的例句
  - src/*.html / src/*.js：課件版面與程式（依檔名排序串接）
  - cache/：錄好的 mp3（以「語言＋內容」雜湊命名，改了哪句只重錄哪句）
"""
import asyncio, base64, hashlib, json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC, CACHE = os.path.join(ROOT, 'src'), os.path.join(ROOT, 'cache')
OUT = os.path.join(os.path.dirname(ROOT), '國中英文動詞時態.html')

import edge_tts

def key_of(lang, text):
    return lang + hashlib.sha1(text.encode('utf-8')).hexdigest()[:10]

def strip_tags(h):
    return re.sub(r'<[^>]+>', '', h).replace('&nbsp;', ' ').strip()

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
                add([['en', b[3] if len(b) > 3 else strip_tags(b[1])]])
        add(seg['quiz']['sayQ']); add(seg['quiz']['why'])
    for v in data['phrases'].values():
        add(v)
    for d in data['demos']:
        for st in d['steps']:
            add(st['say'])
    add([['en', t] for t in data['extraEn']])
    return pieces

async def synth(sem, voices, key, lang, text):
    path = os.path.join(CACHE, key + '.mp3')
    if os.path.exists(path) and os.path.getsize(path) > 0:
        return False
    async with sem:
        for attempt in range(4):
            try:
                await edge_tts.Communicate(text, voices[lang]).save(path + '.part')
                os.replace(path + '.part', path)
                return True
            except Exception as e:
                if attempt == 3:
                    raise RuntimeError('錄音失敗：%s %s（%s）' % (key, text[:30], e))
                await asyncio.sleep(1.5 * (attempt + 1))

def duration(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path],
                         capture_output=True, text=True).stdout.strip()
    return round(float(out), 2)

def main():
    os.makedirs(CACHE, exist_ok=True)
    data = json.load(open(os.path.join(SRC, 'lesson.json'), encoding='utf-8'))
    pieces = collect(data)

    async def run():
        sem = asyncio.Semaphore(6)
        res = await asyncio.gather(*[synth(sem, data['voices'], k, l, t) for k, (l, t) in pieces.items()])
        return sum(1 for r in res if r)
    made = asyncio.run(run())

    audio, dur = {}, {}
    for k in pieces:
        p = os.path.join(CACHE, k + '.mp3')
        audio[k] = base64.b64encode(open(p, 'rb').read()).decode('ascii')
        dur[k] = duration(p)

    def tag(chunks):
        return [[c[0], c[1], key_of(c[0], c[1]), dur[key_of(c[0], c[1])]] for c in chunks]
    en_keys = {t: key_of('en', t) for t in data['extraEn']}
    for seg in data['lesson']:
        for ln in seg['lines']:
            ln['say'] = tag(ln['say'])
            b = ln.get('board')
            if b and b[0] == 'E':
                t = b[3] if len(b) > 3 else strip_tags(b[1])
                ln['board'] = ['E', b[1], b[2], key_of('en', t)]
                en_keys[t] = key_of('en', t)
        q = seg['quiz']; q['sayQ'] = tag(q['sayQ']); q['why'] = tag(q['why'])
    data['phrases'] = {k: tag(v) for k, v in data['phrases'].items()}
    for d in data['demos']:
        for st in d['steps']:
            st['say'] = tag(st['say'])
    data['enKeys'] = en_keys
    data['durs'] = dur
    del data['extraEn']

    def js(o):
        return json.dumps(o, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')

    parts = sorted(f for f in os.listdir(SRC) if f.endswith(('.html', '.js')))
    html = ''
    for f in parts:
        s = open(os.path.join(SRC, f), encoding='utf-8').read()
        html += ('<script>\n' + s + '\n</script>\n') if f.endswith('.js') else s
    html = html.replace('/*@LESSON@*/null', js(data))
    html = html.replace('<!--@AUDIO@-->', '<script type="application/json" id="audio-data">' + js(audio) + '</script>')
    html += '</body>\n</html>\n'
    open(OUT, 'w', encoding='utf-8').write(html)

    total = sum(dur.values())
    print('語音片段 %d 個（本次新錄 %d 個），總長 %d 分 %d 秒' % (len(pieces), made, total // 60, total % 60))
    print('輸出：%s（%.1f MB）' % (OUT, os.path.getsize(OUT) / 1048576))

if __name__ == '__main__':
    main()
