import {scene,roots,dedication} from './edition.js';
import {tree} from './art.js';
import {openBook,draw} from './store.js';
import {seasons,roman,esc,go,back,action,list,reading} from './views.js';
const main=document.querySelector('main'), notice=document.querySelector('#notice');
const json=async name=>{const r=await fetch('./data/'+name+'.json');if(!r.ok)throw Error(name);return r.json()};
async function start(){
const [poems,petals]=await Promise.all([json('poems'),json('petals')]);
const book=openBook(poems,petals,document.body.dataset.review==='true');
let secret, serial=0, timer, revealing=false, selected, opening;
const byId=id=>poems.find(p=>p.id===id)||(book.value.unlocked&&secret?.id===id?secret:null);
const petal=id=>petals.find(p=>p.id===id);
const group=s=>[...poems,...(book.value.unlocked&&secret?[secret]:[])].filter(p=>p.season===s);
const route=()=>(location.hash.slice(1)||document.body.dataset.entry||'inicio').split('/');
function message(s){notice.textContent=s;clearTimeout(timer);timer=setTimeout(()=>notice.textContent='',3500)}
function update(fn){if(!book.update(fn))message('El navegador solo puede guardar los cambios durante esta visita.')}
function preferences(){document.documentElement.dataset.theme=book.value.theme;document.documentElement.style.setProperty('--verse-size',book.value.size+'px');document.querySelector('#tema').setAttribute('aria-label',book.value.theme==='light'?'Activar modo oscuro':'Activar modo claro')}
function toggle(field,id){update(s=>{s[field]=s[field].includes(id)?s[field].filter(v=>v!==id):[...s[field],id]})}
const fullLink=p=>go('leer/'+p.poemId,'Leer poema completo ↗');
const short=petals.filter(p=>p.text.length<130);
opening=short[Math.floor(Math.random()*short.length)]||petals[0];
const seasonEntries=Object.entries(seasons);
function plate(s){return scene(s,true)}
function index(){return `<section id="estaciones"><div class="section-title"><h2>Las cuatro estaciones</h2></div><div class="atlas">${seasonEntries.map(([s,[name,title]])=>go('estacion/'+s,plate(s)+'<small>'+name+'</small><strong>'+title+'</strong>','folio-tile '+s)).join('')}</div>${go('cerezo','<small>La quinta estación</small><strong>Pétalos al azar <span aria-hidden="true">↗</span></strong>','garden-door')}</section>`}
function home(){return `<div class="atlas-cover"><div class="cover-type"><p class="eyebrow accent"><span class="rule"></span> Poemario de Camilo</p><h1>Todo lo que <br><em>florece</em> <br>en invierno</h1></div>${index()}</div><aside class="home-quote"><blockquote>${esc(opening.text)}</blockquote>${go('leer/'+opening.poemId,esc(byId(opening.poemId).title)+' ↗')}</aside>`}
function collection(s){
 const [name,title]=seasons[s];
 return `<section class="chapter edition ${s}">${back('inicio','Portada')}<div class="chapter-spread"><div class="chapter-letter"><p class="eyebrow">${name}</p><h1>${title}</h1></div>${scene(s)}</div>${list(group(s))}</section>`;
}
function fragment(p){if(!p)return '';const starred=book.value.petalStars.includes(p.id);return `<div class="fragment"><blockquote>${esc(p.text)}</blockquote><cite>${esc(byId(p.poemId).title)}</cite><div class="controls">${fullLink(p)}${action('copy','Copiar')}${action('star-petal',starred?'Marcada ♥':'Marcar ♡',`aria-pressed="${starred}"`)}</div></div>`}
function garden(newId){const s=book.value, current=petal(selected||s.last);
return `<section class="garden ${revealing?'reveal':''}"><p class="eyebrow">La quinta estación</p><h1>Pétalos al azar</h1><div class="garden-layout"><figure>${tree({season:'quinta',flowers:s.found,favorites:s.petalStars,newId,interactive:true,complete:s.unlocked})}${s.unlocked&&secret?roots()+dedication():''}</figure><div class="garden-text"><span class="eyebrow">${s.found.length} de 40 flores</span><div id="selection" aria-live="polite">${current?fragment(current):'<p class="invitation">Descubrí un verso y mirá dónde florece.</p>'}</div>${action('draw','Otro pétalo <span>→</span>','class="ink-button"')} ${action('random-poem','Leer un poema al azar ↗','class="quiet-link"')}</div></div>${s.found.length?`<details><summary>Mis flores (${s.found.length})</summary><ul class="flower-list">${s.found.map(id=>`<li><button data-flower="${id}">${esc(petal(id).text)}</button></li>`).join('')}</ul></details>`:''}</section>`}
function favorites(){const s=book.value;return `<section class="page"><p class="eyebrow">Páginas marcadas</p><h1>Favoritos</h1><h2>Poemas</h2>${s.poemStars.length?list(s.poemStars.map(byId).filter(Boolean)):'<p>Tus poemas marcados aparecerán acá.</p>'}<h2>Metáforas</h2>${s.petalStars.length?s.petalStars.map(id=>go('cerezo/'+id,esc(petal(id).text),'saved-quote')).join(''):'<p>Podés marcar los versos que encuentres en el cerezo.</p>'}<div class="backup"><h2>Copia de mis marcas</h2><p>${book.temporary?'Este visor guarda tus marcas solo durante esta visita.':'Si abrís el libro en otro navegador o en una vista previa nueva, podés recuperar tus marcas con una copia.'}</p><div class="controls">${action('export','Descargar copia')}<label>Recuperar copia <input id="import-marks" type="file" accept=".json,application/json"></label></div></div></section>`}
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
function results(q){const t=norm(q), hits=Object.keys(seasons).flatMap(group).filter(p=>{const meta=seasons[p.season].join(' ');return norm(p.title+' '+p.text+' '+meta).includes(t)||(p.number&&[roman(p.number),String(p.number),'Poema '+roman(p.number),'Poema '+p.number,'Poema número '+roman(p.number)].some(v=>norm(v)===t))});return t?(hits.length?list(hits):'<p>No encontré poemas con esas palabras.</p>'):''}
async function render(focus=true,newId=null){
 const token=++serial,[page='',id]=route();if(book.value.unlocked&&!secret){secret=await json('secret');if(token!==serial)return}
 preferences();let html,title,season='';
 if(['','inicio','indice','contenido'].includes(page)){html=home()}
 else if(page==='estacion'&&Object.hasOwn(seasons,id)){season=id;title=seasons[id][1];html=collection(id)}
 else if(page==='leer'&&byId(id)){const p=byId(id);season=p.season;title=p.title;html=reading(p,group(season),book.value)}
 else if(page==='cerezo'){season='quinta';if(id&&book.value.found.includes(id)&&!newId&&!selected)selected=id;title='Pétalos al azar';html=garden(newId)}
 else if(page==='favoritos'){title='Favoritos';html=favorites()}
 else if(page==='buscar'){title='Buscar poemas';html='<section class="page"><h1>Buscar poemas</h1><label for="q">Título, número, estación o palabras del poema</label><input id="q" type="search" autocomplete="off"><div id="hits" aria-live="polite"></div></section>'}
 else{html='<section class="page"><h1>Página pendiente</h1>'+go('inicio','Volver a la portada')+'</section>'}
 document.body.dataset.season=season;document.title=(title?title+' · ':'')+'Todo lo que florece en invierno';main.innerHTML=html;
 if(focus){main.focus({preventScroll:true});window.scrollTo(0,0)}
}
function selectFlower(id){if(!book.value.found.includes(id))return;selected=id;update(s=>{s.last=id});const panel=document.querySelector('#selection');panel.innerHTML=fragment(petal(id));panel.scrollIntoView({block:'nearest',behavior:'instant'})}
async function copy(s){if(navigator.clipboard){try{await navigator.clipboard.writeText(s);return}catch{}}const field=document.createElement('textarea');field.value=s;document.body.append(field);field.select();const success=document.execCommand('copy');field.remove();if(!success)throw Error('copy')}
main.addEventListener('input',e=>{if(e.target.id==='q')document.querySelector('#hits').innerHTML=results(e.target.value)});
main.addEventListener('change',async e=>{
 if(e.target.id!=='import-marks')return;
 const file=e.target.files[0];if(!file)return;
 try{
   if(file.size>100000)throw Error('size');
   book.importMarks(JSON.parse(await file.text()));await render(false);
   message(book.temporary?'Marcas recuperadas para esta visita.':'Marcas recuperadas.');
 }catch{message('Elegí una copia de marcas de este poemario.')}
});
main.addEventListener('keydown',e=>{const node=e.target.closest('[data-flower]');if(node&&node.tagName.toLowerCase()!=='button'&&[' ','Enter'].includes(e.key)){e.preventDefault();selectFlower(node.dataset.flower)}});
main.addEventListener('click',async e=>{
 const f=e.target.closest('[data-flower]');if(f){selectFlower(f.dataset.flower);return}
 const btn=e.target.closest('[data-act]');if(!btn)return;
 const act=btn.dataset.act,[page,id]=route(),p=byId(id),item=petal(selected||book.value.last);
 if(act==='export'){
   const {found,poemStars,petalStars,unlocked}=book.value;
   const marks={book:'todo-lo-que-florece-en-invierno',version:1,found,poemStars,petalStars,unlocked};
   const url=URL.createObjectURL(new Blob([JSON.stringify(marks)],{type:'application/json'}));
   const link=document.createElement('a');link.href=url;link.download='Mis-marcas-del-poemario.json';
   document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);return;
 }
 if(act==='random-poem'){location.hash='leer/'+poems[Math.floor(Math.random()*poems.length)].id;return}
 if(act==='draw'){let last;update(s=>{const was=s.found.length;selected=draw(s,petals);last=was<s.found.length?selected:null;revealing=was===39&&s.found.length===40});await render(false,last);if(revealing){const root=main.querySelector('.root-page');root?.focus({preventScroll:true});root?.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}else{document.querySelector('[data-act="draw"]')?.focus({preventScroll:true})}return}
 if(act==='copy'||act==='share'){try{if(act==='share'&&navigator.share)await navigator.share({title:p.title,url:location.href});else{await copy(act==='share'?location.href:page==='leer'?p.text:item.text);message(act==='share'?'Enlace copiado':'Versos copiados')}}catch(err){if(err.name!=='AbortError')message('No se pudo completar la acción.')}return}
 if(act==='star-poem')toggle('poemStars',id);
 if(act==='star-petal')toggle('petalStars',item.id);
 if(act==='larger'||act==='smaller')update(s=>s.size=Math.min(30,Math.max(18,s.size+(act==='larger'?3:-3))));
 revealing=false;await render(false);main.querySelector('[data-act="'+act+'"]:not(:disabled)')?.focus({preventScroll:true});
});
document.querySelector('#tema').onclick=()=>{update(s=>s.theme=s.theme==='light'?'dark':'light');preferences()};
document.querySelector('.skip').onclick=e=>{e.preventDefault();main.focus()};
addEventListener('hashchange',()=>{selected=null;revealing=false;render()});
addEventListener('storage',()=>{book.refresh();selected=null;render(false)});
await render(false);document.querySelector('header nav').hidden=false;
}
start().catch(()=>{notice.textContent='Podés leer los poemas desde las cuatro estaciones.'});
