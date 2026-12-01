# 用法：gm-shot2.sh 名稱 hash 'JS 動作' [寬] [高]（環境變數 GMF 指定 HTML，預設文法檔）
T="$(cd "$(dirname "$0")" && pwd)"
python3 - "$1" "$2" "$3" "${GMF:-$T/../../國中英文文法・會考自學課.html}" <<'PY'
import sys
name,hashv,act,src=sys.argv[1:5]
h=open(src,encoding='utf-8').read()
h=h.replace('<head>','<head><script>history.replaceState(null,"","'+hashv+'")</script>',1)
h=h.replace('</head>','<style>*,*:before,*:after{animation:none!important;transition:none!important}</style></head>',1)
h=h.replace('</body>','<script>setTimeout(function(){'+act+'},300);</script></body>')
open('/tmp/gs-%s.html'%name,'w',encoding='utf-8').write(h)
PY
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --hide-scrollbars --window-size=${4:-1100},${5:-1400} --virtual-time-budget=6000 --screenshot=/tmp/gs-$1.png file:///tmp/gs-$1.html 2>/dev/null
