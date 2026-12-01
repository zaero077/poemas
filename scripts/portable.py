"""Export an offline HTML with embedded plates, data and scripts."""
import base64
import json
import re
import sys
import subprocess
from pathlib import Path

root = Path(__file__).resolve().parents[1]
def uri(name):
    return 'data:image/svg+xml;base64,' + base64.b64encode((root/name).read_bytes()).decode()

source = subprocess.check_output([sys.executable,str(root/'scripts/prepare-reading.py'),'--portable'],text=True).replace('<body>','<body data-portable="true">')
source = re.sub(r'<link rel="stylesheet" href="([^"]+)">', lambda m:'<style>'+(root/m[1]).read_text()+'</style>',source)
source = source.replace('flor.svg',uri('flor.svg'))
# Each plate is defined once and reused in the printed and interactive editions.
plates = {p.stem:uri(p.relative_to(root)) for p in (root/'art').glob('*.svg')}
for key,image in plates.items():
    source=source.replace(f'<img class="landscape" src="art/{key}.svg" alt="">',f'<div class="plate-image plate-{key}" aria-hidden="true"></div>')
    source=source.replace('</head>',f'<style>.plate-{key}{{background-image:url("{image}")}}</style></head>')
script = '\n'.join((root/'js'/f'{module}.js').read_text() for module in ['art','edition','store','views','app'])
script = re.sub(r'^import [^\n]+\n','',script,flags=re.M).replace('export function ','function ').replace('export const ','const ')
script = script.replace('src="art/${season}.svg"','src="${plates[season]}"').replace('src="art/${s}.svg"','src="${plates[s]}"').replace('src="art/${p.season}.svg"','src="${plates[p.season]}"')
edition = {p.stem:json.loads(p.read_text()) for p in (root/'data').glob('*.json')}
script = re.sub(r'^const json=async name=>.*?;$',lambda m:'const edition='+json.dumps(edition,ensure_ascii=False).replace('<','\\u003c')+';\nconst json=async name=>edition[name];',script,flags=re.M)
script = 'const plates='+json.dumps(plates)+';\n'+script
source = source.replace('<script type="module" src="js/app.js"></script>','<script>(()=>{\n'+script+'\n})();</script>')
encoded_font=base64.b64encode((root/'fonts/dedicatoria.woff').read_bytes()).decode()
source=source.replace('../fonts/dedicatoria.woff','data:font/woff;base64,'+encoded_font)
source=source.replace('</head>','<!-- '+(root/'fonts/OFL.txt').read_text().replace('--','—')+' -->\n</head>')
if '--review' in sys.argv:
    source=source.replace('data-portable="true"', 'data-portable="true" data-entry="cerezo" data-review="true"')
    source=source.replace('paper-page paper-garden','paper-default paper-page paper-garden',1)
    source=source.replace('<input class="paper-switch"', '<input checked class="paper-switch"',39)
    source=source.replace('</head>','<style>[data-review] .paper-cover{display:none}</style></head>')
Path(sys.argv[1]).write_text(source)
