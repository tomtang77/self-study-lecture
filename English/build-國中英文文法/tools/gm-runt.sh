T="$(cd "$(dirname "$0")" && pwd)"
F="${1:-$T/../../國中英文文法・會考自學課.html}"
python3 - "$F" "${2:-$T/test/gm-ch.js}" "$T/test/gm-test.js" <<'PY'
import sys
h=open(sys.argv[1],encoding='utf-8').read()
h=h.replace('<head>','<head><script>window.__errs=[];addEventListener("error",function(e){__errs.push(e.message+" @"+e.lineno)});</script>',1)
t=open(sys.argv[2],encoding='utf-8').read()+'\n'+open(sys.argv[3],encoding='utf-8').read()
h=h.replace('</body>','<script>setTimeout(function(){\n'+t+'\n},500);</script></body>')
open('/tmp/gm-t.html','w',encoding='utf-8').write(h)
PY
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --autoplay-policy=no-user-gesture-required --virtual-time-budget=900000 --dump-dom file:///tmp/gm-t.html 2>/dev/null > /tmp/gm-dom.html
python3 -c "
import re,html
m=re.search(r'<pre id=\"testOut\">(.*?)</pre>',open('/tmp/gm-dom.html').read(),re.S)
o=html.unescape(m.group(1)) if m else 'NO OUTPUT'
L=o.splitlines(); print(sum(1 for l in L if l.startswith('PASS')),len(L)); print('\n'.join(l for l in L if not l.startswith('PASS'))[:3000])"
