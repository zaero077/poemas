// Each landscape has a foreground layer with a different kind of movement.
const drift = {
  primavera: '<path d="M0 1C-9-2-6-12-2-11L0-8Q5-14 7-9Q9-2 0 1Z"/>',
  otono: '<path d="M0 0Q-7-11-3-20L1-17L4-22L6-17L10-19Q13-6 0 0Z"/><path d="M0 0L5-16" fill="none" stroke="#74452c"/>',
  invierno: '<circle r="2.6"/>',
};
export function air(season) {
  const blades = Array.from({length:26},(_,i)=>{
    const x=12+i*29, h=25+(i*47)%64;
    return `<g style="--phase:-${i%7}s"><path d="M${x} 180q3 -${h*.6} 18 -${h}" fill="none" stroke="#637552" stroke-width="2"/><path d="M${x+18} ${180-h}q-9 3 -9 15q8 -4 9 -15Z" fill="#aa975b"/></g>`;
  }).join('');
  if(season==='verano')return `<svg class="air reed-bed" viewBox="0 0 720 180" preserveAspectRatio="none" aria-hidden="true">${blades}</svg><i class="water-light" aria-hidden="true"></i>`;
  return '<div class="air floating '+season+'" aria-hidden="true">'+Array.from({length:season==='invierno'?22:11},(_,i)=>
    `<i style="--x:${(i*37+7)%97}%;--phase:-${i*1.37+1}s;--span:${6+i%5}s;--sz:${season==='invierno'?8+i%4:15+i%7}px"><svg viewBox="-12 -24 26 32">${drift[season]||''}</svg></i>`).join('')+'</div>';
}
export function scene(season,mini=false) {
  return `<div class="moving-scene ${season}${mini?' miniature':''}"><img class="landscape" src="art/${season}.svg" alt="">${air(season)}</div>`;
}
export function roots() {
  return `<svg class="root-study" viewBox="0 0 600 125" role="img" aria-label="Bajo las raíces se abre el hueco de una tumba vacía">
    <path class="soil" d="M10 32Q117 24 203 30T387 27T589 34Q499 52 453 66T284 104Q119 94 10 32Z"/>
    <path class="hollow" d="M194 48Q256 42 375 45L403 53L372 81Q312 89 231 79Z"/>
    <g class="etched-roots" fill="none" stroke-linecap="round">
    <path d="M299 1Q286 17 269 23T212 40Q181 48 162 63M288 15Q262 18 245 16T198 21M251 28Q234 35 231 47M220 39Q195 36 182 40M303 1Q317 17 342 21T394 34Q424 46 439 68M334 20Q358 16 386 18T422 15M376 28Q385 40 389 47M409 41Q436 40 453 48"/>
    <path d="M171 55L151 58M193 37L177 31M241 19L223 11M356 18L372 10M393 34L407 28M428 55L450 59"/>
    </g><path class="grave-rim" d="M188 48Q259 39 375 44L404 52M226 80Q300 90 374 81" fill="none"/>
    </svg>`;
}
export function dedication(){
  return '<div class="inscription"><p class="author-hand">Tardé tanto en escribirlo como tú en encontrarlo.</p><a class="root-page" href="#leer/xxi"><span>Poema 21 de los 20 poemas del amor.</span><i aria-hidden="true">↗</i></a></div>';
}
