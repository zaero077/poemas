"""Build the static reading edition. Its routes also work as ordinary anchors."""
from pathlib import Path
from html import escape
from xml.etree import ElementTree as ET
import json
import random
import re
import subprocess

root = Path(__file__).resolve().parents[1]
def data(name):
    return json.loads((root / f'data/{name}.json').read_text())
poems, petals, secret = map(data, ['poems','petals','secret'])
titles = {p['id']:p['title'] for p in poems}
seasons = {
    'primavera': ('Primavera','20 poemas del amor','Rama de cerezo en flor'),
    'verano': ('Verano','Otros poemas de amor','Un río entre pastos altos bajo el sol'),
    'otono': ('Otoño','Otros poemas de desamor','Un camino entre árboles cobrizos'),
    'invierno': ('Invierno','Errante por mi cabeza','Montañas nevadas bajo un cielo de estrellas'),
}
# Use the same atmospheric layers in every edition, even when scripts are blocked.
mod=(root/'js/edition.js').read_text()
assets=json.loads(subprocess.check_output(['node','--input-type=module'],text=True,input=mod+
    "\nconsole.log(JSON.stringify({views:Object.fromEntries(['primavera','verano','otono','invierno'].map(s=>[s,scene(s)])),roots:roots(),dedication:dedication()}))"))
def illustration(key):
    return assets['views'][key]
def roman(n):
    return ('','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX','XXI')[n]
def row(p):
    mark=roman(p['number']) if 'number' in p else '❧'
    return f'<li><a href="#leer/{p["id"]}"><span class="folio">{mark}</span><span>{escape(p["title"])}</span><span>↗</span></a></li>'
def reading(p,works):
    key=p['season'];i=works.index(p)
    pager=''.join(f'<a href="#leer/{works[j]["id"]}">{label}</a>' for j,label in [(i-1,'← Anterior'),(i+1,'Siguiente →')] if 0<=j<len(works))
    return (f'<article class="paper-page paper-reading {key}" id="leer/{p["id"]}"><a class="back" href="#estacion/{key}">← {seasons[key][1]}</a>'
            +illustration(key)+f'<p class="eyebrow">{seasons[key][0]}</p><h1>{escape(p["title"])}</h1><div class="verses">{escape(p["text"])}</div><div class="pager">{pager}</div></article>')
sections,tiles,readers=[],[],[]
for key,(name,title,_) in seasons.items():
    works=[p for p in poems if p['season']==key]
    tiles.append(f'<a class="folio-tile {key}" href="#estacion/{key}">{illustration(key)}<small>{name}</small><strong>{title}</strong></a>')
    extra='<li class="secret-index"><a href="#leer/xxi">XXI · La crueldad de seguir siendo</a></li>' if key=='primavera' else ''
    sections.append(f'<section class="paper-page chapter edition {key}" id="estacion/{key}"><a class="back" href="#inicio">← Portada</a><div class="chapter-spread"><div class="chapter-letter"><p class="eyebrow">{name}</p><h1>{title}</h1></div>{illustration(key)}</div><ul class="contents">'+''.join(map(row,works))+extra+'</ul></section>')
    readers.extend(reading(p,works) for p in works)

# Preserve the association between flower ID and branch in the paper edition.
module = (root/'js/art.js').read_text()
ids = json.dumps([p['id'] for p in petals])
svg = subprocess.check_output(['node','--input-type=module'],input=module+f"\nconsole.log(tree({{season:'quinta',interactive:true,flowers:{ids}}}));",text=True)
svg = re.sub(r'<g class="plate-flower" data-flower="(p\d+)"[^>]*?transform="([^"]+)">',r'<g class="paper-bloom flower-\1" transform="\2">',svg)
ET.register_namespace('', 'http://www.w3.org/2000/svg')
drawing=ET.fromstring(svg)
for node in drawing.iter():
    if 'paper-bloom' in node.get('class','').split():
        key=node.get('class').split('flower-')[-1]
        node.tag='{http://www.w3.org/2000/svg}a'
        node.set('href','#verso-'+key)
        node.set('aria-label','Releer la flor '+key[1:])
svg=ET.tostring(drawing,encoding='unicode')
shuffle=random.Random(3121)
deck=petals[:]
shuffle.shuffle(deck)
switches=[]; labels=[]; lines=[]; css=[]
for n,p in enumerate(deck):
    key=p['id']; box='draw-'+key
    switches.append(f'<input class="paper-switch" type="checkbox" id="{box}" aria-label="Descubrir otro pétalo">')
    labels.append(f'<label class="ink-button draw-label" for="{box}">Otro pétalo →</label>')
    lines.append(f'<details id="verso-{key}" class="found-{key}"><summary>{escape(titles[p["poemId"]])}</summary><blockquote>{escape(p["text"])}</blockquote><a href="#leer/{p["poemId"]}">Leer poema completo ↗</a></details>')
    prev=f'#draw-{deck[n-1]["id"]}:checked ~ ' if n else ''
    css.append(f'{prev}#{box}:not(:checked){{display:block}}')
    css.append(f'{prev}#{box}:not(:checked) ~ .discovery label[for="{box}"]{{display:inline-flex}}')
    css.append(f'#{box}:checked ~ figure .flower-{key},#{box}:checked ~ .recovered .found-{key}{{display:block}}')
    css.append(f'#{box}:checked ~ .discovery .current-{key}{{display:block}}')
    if n+1<len(deck):
        css.append(f'#draw-{deck[n+1]["id"]}:checked ~ .discovery .current-{key}{{display:none}}')
current=''.join(f'<blockquote class="current-{p["id"]}">{escape(p["text"])}<cite>{escape(titles[p["poemId"]])}</cite></blockquote>' for p in deck)
css.append(f'#draw-{deck[-1]["id"]}:checked ~ .last-page{{display:block}}')
ending='<div class="root-ending">'+assets['roots']+assets['dedication']+'</div>'
garden=('<section class="paper-page paper-garden" id="cerezo"><a href="#inicio" class="back">← Portada</a><p class="eyebrow">La quinta estación</p><h1>Pétalos al azar</h1>'
        +''.join(switches)+'<figure>'+svg+ending+'</figure><div class="discovery">'+current+''.join(labels)+'</div><div class="recovered">'+''.join(lines)+'</div></section>')
secret_page=('<article class="paper-page paper-reading secret-reading primavera" id="leer/xxi"><a class="back" href="#cerezo">← Mi cerezo</a>'
             +'<p class="eyebrow">Poema número XXI</p><h1>'+escape(secret['title'])+'</h1><div class="verses">'+escape(secret['text'])+'</div></article>')
cover=('<section class="paper-cover"><p class="eyebrow">Poemario de Camilo</p><h1>Todo lo que florece en invierno</h1><div class="atlas" id="indice">'
       +''.join(tiles)+'</div><a class="garden-door" href="#cerezo"><small>La quinta estación</small><strong>Pétalos al azar <span aria-hidden="true">↗</span></strong></a></section>')
index=root/'index.html'
before,tail=index.read_text().split('<main id="contenido" tabindex="-1">')
_,after=tail.split('</main>',1)
if 'art/movement.css' not in before:
    before=before.replace('</head>','<link rel="stylesheet" href="art/movement.css"></head>')
def doc(content):
    return before+'<main id="contenido" tabindex="-1"><div class="paper-reader">'+content+'</div></main>'+after
# Portable edition uses document-local routes, the hosted edition uses separate chapter files.
def host_links(html):
    for key in seasons:
        html=html.replace('href="#estacion/'+key+'"','href="'+key+'.html"')
    return html.replace('href="#inicio"','href="index.html"').replace('href="#indice"','href="index.html"').replace('href="#cerezo"','href="cerezo.html"')
full=doc(cover+''.join(sections)+garden+''.join(readers)+secret_page)
if '--portable' in __import__('sys').argv:
    print(full.replace('href="index.html"','href="#inicio"').replace('href="cerezo.html"','href="#cerezo"'))
else:
    index.write_text(host_links(doc(cover+''.join(readers))))
    for key,chapter in zip(seasons,sections):
        own=[reader for reader,poem in zip(readers,poems) if poem['season']==key]
        html=doc(chapter+''.join(own)).replace('<body>','<body data-entry="estacion/'+key+'">').replace('paper-page chapter','paper-default paper-page chapter',1)
        (root/(key+'.html')).write_text(host_links(html))
    html=doc(garden+secret_page).replace('<body>','<body data-entry="cerezo">').replace('paper-page paper-garden','paper-default paper-page paper-garden',1)
    html=re.sub(r'href="#leer/(?!xxi)([^"]+)"',r'href="index.html#leer/\1"',html)
    (root/'cerezo.html').write_text(host_links(html))
    (root/'art/paper.css').write_text('\n'.join(css)+'\n')
