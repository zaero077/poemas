import {scene} from './edition.js';
export const seasons={primavera:['Primavera','20 poemas del amor'],verano:['Verano','Otros poemas de amor'],otono:['Otoño','Otros poemas de desamor'],invierno:['Invierno','Errante por mi cabeza']};
export const roman=n=>['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX','XXI'][n];
export const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function destination(path){
  if(document.body.dataset.portable==='true')return '#'+path;
  if(path.startsWith('estacion/'))return path.slice(9)+'.html';
  if(path==='cerezo')return 'cerezo.html';
  if(path==='indice'||path==='inicio')return 'index.html';
  return '#'+path;
}
export const go=(path,label,cls='')=>`<a class="${cls}" href="${destination(path)}">${label}</a>`;
export const back=(path,label)=>go(path,'← '+label,'back');
export const action=(key,label,attr='')=>`<button type="button" data-act="${key}" ${attr}>${label}</button>`;
export function list(items){return '<ul class="contents">'+items.map(p=>`<li>${go('leer/'+p.id,`<span class="folio">${p.number?roman(p.number):'❧'}</span><span>${esc(p.title)}</span><span aria-hidden="true">↗</span>`)}</li>`).join('')+'</ul>'}
export function reading(p,group,state){
  const idx=group.indexOf(p), starred=state.poemStars.includes(p.id);
  return `<article class="reader ${p.id==='xxi'?'hidden-page':''}">${back('estacion/'+p.season,seasons[p.season][1])}${p.id==='xxi'?back('cerezo','Mi cerezo'):scene(p.season,true)}<p class="eyebrow">${p.id==='xxi'?'Poema número XXI':seasons[p.season][0]}</p><h1>${esc(p.title)}</h1><div class="controls">${action('star-poem',starred?'Marcado ♥':'Marcar ♡',`aria-pressed="${starred}"`)}${action('copy','Copiar')}${action('share','Compartir')}${action('smaller','A−',`aria-label="Reducir texto" ${state.size<=18?'disabled':''}`)}${action('larger','A+',`aria-label="Ampliar texto" ${state.size>=30?'disabled':''}`)}</div><div class="verses">${esc(p.text)}</div><div class="pager">${idx>0?go('leer/'+group[idx-1].id,'← Anterior'):''}${idx+1<group.length?go('leer/'+group[idx+1].id,'Siguiente →'):''}</div></article>`;
}
