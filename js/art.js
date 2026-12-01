// Original vector plate. Each limb carries five named flowering spurs.
// Coordinates stay fixed across discoveries, seasons, and screen sizes.
const limbs = [
  { width: 15, line: [[336,325],[308,297],[275,282],[251,258],[222,253],[191,233],[155,232],[129,219],[97,219]],
    spurs: [[1,274,300],[3,220,282],[5,160,259],[6,122,243],[8,71,205]] },
  { width: 10, line: [[274,282],[258,253],[231,237],[209,211],[181,205],[164,185],[140,180],[117,165]],
    spurs: [[1,244,219],[3,190,181],[4,149,205],[5,160,156],[7,97,157]] },
  { width: 13, line: [[331,295],[315,261],[290,239],[281,208],[250,189],[242,160],[215,145],[202,127]],
    spurs: [[1,282,259],[3,256,213],[4,219,185],[5,231,134],[7,178,112]] },
  { width: 9, line: [[291,239],[300,210],[287,179],[293,158],[272,132],[270,111],[248,88]],
    spurs: [[1,315,181],[2,264,168],[4,251,120],[5,283,88],[6,232,77]] },
  { width: 18, line: [[333,306],[351,278],[343,255],[354,223],[378,200],[374,170],[392,147],[386,120],[402,96],[399,71]],
    spurs: [[3,334,205],[4,353,166],[6,363,130],[7,370,90],[9,411,47]] },
  { width: 11, line: [[354,223],[387,211],[406,185],[434,173],[445,152],[469,141],[479,118],[502,108]],
    spurs: [[2,408,153],[3,429,131],[4,455,118],[6,471,97],[7,521,85]] },
  { width: 15, line: [[342,286],[370,268],[396,253],[415,230],[450,226],[477,204],[508,196],[532,179],[558,178],[579,161]],
    spurs: [[2,399,219],[4,447,197],[6,497,166],[7,527,148],[9,608,145]] },
  { width: 9, line: [[369,269],[399,269],[431,255],[462,258],[489,245],[522,250],[548,232],[577,229],[603,209]],
    spurs: [[2,425,277],[4,477,277],[5,531,269],[7,594,249],[8,632,199]] }
];

const palettes = {
  primavera: ['#dea6ad','#ba7583','#f4d8ce','#6e7160'],
  verano: ['#89946d','#5f755b','#aeb58a','#737f58'],
  otono: ['#ba9267','#986b51','#d3ae78','#8c7656'],
  invierno: ['#9ba6aa','#8e969a','#e2e4dd','#788086'],
  quinta: ['#daa0a9','#b77384','#f4d9cf','#748177']
};
let drawing = 0;
const point = ([x,y]) => `${x.toFixed(1)} ${y.toFixed(1)}`;
const mid = (a,b) => [(a[0]+b[0])/2,(a[1]+b[1])/2];
function line(points) {
  let d = 'M' + point(points[0]);
  for(let i=1;i<points.length-1;i++) d += ' Q'+point(points[i])+' '+point(mid(points[i],points[i+1]));
  return d+' L'+point(points.at(-1));
}
// Offset the two edges independently along the grain, tapering toward the tip.
function wood(points, width) {
  const left=[], right=[];
  points.forEach(([x,y],i) => {
    const a=points[Math.max(i-1,0)], b=points[Math.min(i+1,points.length-1)];
    const length=Math.hypot(b[0]-a[0],b[1]-a[1]) || 1;
    const radius=width*.53*(1-i/(points.length-.65));
    const dx=-(b[1]-a[1])*radius/length, dy=(b[0]-a[0])*radius/length;
    left.push([x+dx,y+dy]); right.unshift([x-dx,y-dy]);
  });
  return '<path d="'+line(left)+' '+line(right).replace(/^M/,'L')+' Z"/>';
}
function noise(seed) {
  const n=Math.sin(seed*127.1+31.7)*43758.5453;
  return n-Math.floor(n);
}
function stamp(id,x,y,scale,angle) {
  return `<use href="#${id}" transform="translate(${point([x,y])}) rotate(${angle.toFixed(1)}) scale(${scale.toFixed(2)})"/>`;
}
function symbols(id,colors) {
  let petals='', stamens='';
  for(let i=0;i<5;i++) {
    petals+=`<path transform="rotate(${i*72})" fill="${colors[i%2?0:2]}" stroke="${colors[1]}" stroke-width=".48" d="M0 1C-2 -1 -6 -3 -5.4 -6.3Q-5 -9.6 -2.4 -8.4L-.8 -7.2Q.6 -10.3 2.9 -9.1C6.2 -6.9 4.6 -2.8 0 1Z"/>`;
    stamens+=`<path transform="rotate(${i*72+18})" d="M0 0q.2 -2 1 -3.3" stroke="#856554" stroke-width=".45" fill="none"/><circle transform="rotate(${i*72+18})" cx="1" cy="-3.3" r=".65" fill="#b49361"/>`;
  }
  return `<defs><g id="${id}b">${petals}${stamens}<circle r="1.05" fill="#ba916a"/></g>
  <g id="${id}l"><path d="M0 0Q-6 -5 -2 -11Q2 -16 1 -19Q10 -8 0 0Z" fill="${colors[0]}" stroke="${colors[1]}" stroke-width=".65"/><path d="M0 0Q3 -9 1 -16m.4 10 3.1 -4.7" fill="none" stroke="${colors[1]}" stroke-width=".6"/></g>
  <g id="${id}g"><path d="M0 0q-2 -6 -4 -8m4 8q0 -7 1 -10M0 0q3 -6 6 -6m-6 6q-4 -4 -7 -4" stroke="currentColor" stroke-width=".85" fill="none"/></g></defs>`;
}
function landscape(id,season) {
  const moon=season==='invierno'||season==='quinta';
  let marks='', grass='', field='';
  // Contour hatching follows the slope of the distant field.
  for(let i=0;i<109;i++) {
    const x=58+noise(i+401)*594;
    const y=353+Math.sin(x/100)*9+Math.cos(x/178)*6+noise(i+493)*7;
    const run=2+noise(i+659)*6;
    field+='M'+point([x,y])+'q'+run.toFixed(1)+' -.8 '+(run+2.4).toFixed(1)+' -1.5 ';
  }
  for(let i=0;i<56;i++) {
    const x=39+noise(i+8)*635;
    const y=376+28*Math.sin((x-103)/237)+noise(i+81)*14;
    marks+=`M${point([x,y])}q${(3+noise(i)*13).toFixed(1)} -1 18 -.4 `;
    if (i%2===0) grass+=stamp(id+'g',x,y,.24+.47*noise(i+63),noise(i+20)*42-21);
  }
  let sky='';
  if(moon) for(let i=0;i<14;i++) {
    const x=100+noise(i+23)*523,y=33+noise(i+210)*116;
    sky+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(.5+noise(i)*.85).toFixed(2)}"/>`;
  }
  return `<g class="plate-distance" fill="none" stroke="currentColor" stroke-linecap="round">
    <circle cx="558" cy="105" r="37" fill="var(--plate-sun, #c5ac89)" fill-opacity=".19" stroke-opacity=".23" stroke-width=".7"/>
    <g opacity=".29" stroke-width=".85"><path d="M36 338 Q69 333 91 323T147 312L180 303Q196 301 216 310Q248 306 273 300T324 305Q352 293 380 288T438 282Q467 276 482 283Q503 287 531 279T585 281Q612 285 676 293"/>
    <path d="M52 343Q112 329 152 321T206 313M378 292Q429 282 449 284M518 286Q544 279 568 281M596 288L650 294"/></g>
    <path opacity=".32" stroke-width="1" d="M18 366Q75 359 114 361T190 352Q233 345 279 351T357 348Q401 350 449 333T510 330Q559 337 590 323T692 313"/>
    <path opacity=".33" stroke-width=".65" d="M50 371Q111 361 145 365M466 335Q499 324 518 332M594 327Q628 311 665 319"/>
    <path opacity=".34" stroke-width=".8" d="${marks}"/><path opacity=".22" stroke-width=".6" d="${field}"/>
    <g opacity=".38">${grass}</g></g>
    <g fill="currentColor" opacity=".38">${sky}</g>`;
}
function crown(id,season,flowers,newId,favorites,interactive) {
  let branches='', sprigs='', foliage='', blooms='';
  const winter=season==='invierno'||season==='quinta';
  limbs.forEach((limb,b) => {
    branches+=wood(limb.line,limb.width);
    const grainLength=Math.min(5,limb.line.length);
    for(let j=1;j<grainLength;j++) {
      const a=limb.line[j-1], tip=limb.line[j];
      const p1=[a[0]*.72+tip[0]*.28,a[1]*.72+tip[1]*.28-1.6];
      const p2=[a[0]*.32+tip[0]*.68,a[1]*.32+tip[1]*.68-1.2];
      branches+='<path d="'+line([p1,mid(p1,p2),p2])+'" fill="none" stroke="var(--plate-grain, #d1bc9f)" stroke-width=".64" opacity=".62"/>';
    }
    limb.spurs.forEach(([anchor,x,y],k) => {
      const index=b*5+k, flowerId='p'+String(index+1).padStart(2,'0');
      const start=limb.line[anchor], dir=x>start[0]?1:-1;
      const bend=[(x+start[0])*.5+dir*3,(y+start[1])*.5+4];
      sprigs+=wood([start,bend,[x-dir*3,y+5],[x,y]],2.9);
      // Small forks and bud scars give dormant winter wood its silhouette.
      for(let j=0;j<3;j++) {
        const t=.25+.22*j, rx=start[0]+(x-start[0])*t, ry=start[1]+(y-start[1])*t;
        const tx=rx+(noise(index*13+j)-.34)*19, ty=ry-6-noise(index*3+j+11)*12;
        sprigs+=`<path d="M${point([rx,ry])}Q${point([rx+dir*4,ry-1])} ${point([tx,ty])}" fill="none" stroke="currentColor" stroke-width=".85"/>`;
        if(!winter && !interactive) {
          const leaf=season!=='primavera'||j===0;
          foliage+=stamp(id+(leaf?'l':'b'),tx,ty,leaf?.66:.69,noise(index*7+j)*200-100);
          foliage+=stamp(id+(leaf?'l':'b'),tx+3,ty+3,.42,noise(index*8+j)*220-110);
        }
      }
      if(!interactive && !winter) {
        const leaf=season!=='primavera';
        for(let j=0;j<(leaf?4:6);j++) {
          const ox=(noise(index*12+j+4)-.5)*18, oy=(noise(index*7+j+13)-.5)*15;
          foliage+=stamp(id+(leaf?'l':'b'),x+ox,y+oy,.46+noise(index*9+j)*.54,noise(index*5+j)*320-160);
        }
      } else if(interactive && flowers.includes(flowerId)) {
        const chosen=favorites.includes(flowerId), rotation=noise(index)*100-50;
        blooms+=`<g class="plate-flower" data-flower="${flowerId}" tabindex="0" role="button" aria-label="Releer la flor ${index+1}${chosen?', favorita':''}" transform="translate(${x} ${y})">
          <circle class="flower-hit" r="18" fill="transparent"/><circle class="flower-focus" r="14" fill="none"/>
          <g class="${flowerId===newId?'opening':''}">${stamp(id+'b',0,0,chosen?1.22:1.09,rotation)}${chosen?'<circle cx="0" cy="0" r="1.8" fill="#8a483d"/>':''}</g></g>`;
      }
    });
  });
  return `<g class="plate-wood" fill="currentColor">${branches}${sprigs}</g>${foliage}${blooms}`;
}
const trunk='<path fill="currentColor" d="M292 400Q307 396 321 387C333 374 327 357 325 345Q321 331 324 317L319 301Q315 291 309 285Q325 292 333 308Q344 296 348 279C347 267 343 259 345 248Q353 270 357 279Q355 301 343 319Q338 329 343 350Q343 363 349 377Q356 385 369 388L393 393Q371 393 353 389Q357 394 372 400Q355 397 342 390Q335 391 329 398Q332 392 331 390Q322 396 310 397Z"/>';
const grain='<g fill="none" stroke="var(--plate-grain, #d1bc9f)" stroke-linecap="round" opacity=".62"><path d="M316 392Q341 379 331 352T333 314M339 382Q334 364 336 354M346 386Q357 391 368 392M333 328Q330 338 333 345M339 311Q348 297 350 286" stroke-width="1.1"/><path d="M327 386Q336 381 334 374M330 373Q334 362 329 350M324 302L331 315M338 342Q335 331 340 321M347 295L351 282" stroke-width=".65"/></g>';

export function tree({season='primavera',flowers=[],newId=null,favorites=[],interactive=false,complete=false}={}) {
  const id='plate'+(++drawing)+'-';
  const colors=palettes[season]||palettes.primavera;
  const outside=season==='invierno'||season==='quinta'||interactive;
  const label=interactive?'Cerezo personal, '+flowers.length+' flores descubiertas':'Cerezo en '+season.replace('otono','otoño');
  const fallen=Array.from({length:7},(_,i)=>`<path class="plate-air p${i}" style="--delay:-${i*1.8}s;--duration:${9+i}s" d="M${71+i*91} ${118+(i*37)%139}q5 0 6 4q-4 1 -6 -4Z"/>`).join('');
  return `<svg class="botanical-plate season-${Object.hasOwn(palettes,season)?season:'primavera'}${complete?' plate-complete':''}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 460" width="720" height="460" role="${interactive?'group':'img'}" aria-labelledby="${id}title">
    <title id="${id}title">${label}</title>${symbols(id,colors)}${landscape(id,season)}${season==='quinta'?frost():''}
    <g class="plate-wood">${trunk}</g>${crown(id,season,flowers,newId,favorites,interactive)}${grain}
    <g class="plate-atmosphere" aria-hidden="true" fill="${outside&&!complete?'currentColor':colors[0]}">${fallen}</g>
    ${complete?'<g aria-hidden="true" class="plate-earth" fill="none" stroke="currentColor"><path d="M306 410q19 -7 49 -5t43 -1q-18 10 -49 10t-43 -4Z" stroke-width=".9"/><path d="M316 410q28 3 60 -3" stroke-width=".6"/></g>':''}</svg>`;
}

function frost(){
  const snow=Array.from({length:24},(_,i)=>`<circle cx="${45+(i*79)%630}" cy="${32+(i*37)%305}" r="${1+i%3*.45}" style="animation-delay:-${i%8}s"/>`).join('');
  return `<g aria-hidden="true" fill="#728289" class="winter-grains">${snow}</g><path aria-hidden="true" d="M44 382q73 -13 115 -8m17 -6q31 -6 66 -4m160 7q54 6 106 -4m17 -1q55 -8 116 -7" stroke="#a4b0ad" stroke-width="3" opacity=".7" fill="none"/>`;
}
