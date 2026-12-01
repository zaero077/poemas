// Stable content identifiers are independent of display order.
const normalKey = 'florece.reader.v1';
export function openBook(poems, petals, review=false) {
  const key=review ? normalKey+'.review' : normalKey;
  const initial=review ? {found:petals.slice(0,39).map(p=>p.id)} : {};
  const poemIds = new Set([...poems.map(p=>p.id),'xxi']);
  const petalIds = new Set(petals.map(p=>p.id));
  function unique(value, valid) { return Array.isArray(value) ? [...new Set(value.filter(id=>valid.has(id)))] : []; }
  function clean(raw) {
    const found = unique(raw?.found, petalIds);
    const unlocked = found.length === 40 || raw?.unlocked === true;
    return {version:1, found, unlocked, poemStars:unique(raw?.poemStars,poemIds).filter(id=>id!=='xxi'||unlocked),
      petalStars:unique(raw?.petalStars,new Set(found)), last:found.includes(raw?.last)?raw.last:found.at(-1),
      theme:raw?.theme==='dark'?'dark':'light', size:[18,21,24,27,30].includes(raw?.size)?raw.size:21};
  }
  function parse(raw){
    try { const record=JSON.parse(raw); return record?.version===1 ? record : null; }
    catch { return null; }
  }
  function read(){
    let local=null, cookie=null;
    try { local=parse(localStorage.getItem(key)); } catch {}
    try {
      const pair=document.cookie.split('; ').find(v=>v.startsWith(key+'='));
      if(pair)cookie=parse(decodeURIComponent(pair.slice(key.length+1)));
    } catch {}
    if(cookie && (!local || (cookie.saved||0)>(local.saved||0)))return cookie;
    return local;
  }
  let value=clean(read()||initial), temporary=false;
  function save(){
    const raw=JSON.stringify({...value,saved:Date.now()});
    try {
      localStorage.setItem(key,raw);
      if(localStorage.getItem(key)===raw)return true;
    } catch {}
    try {
      const encoded=encodeURIComponent(raw);
      document.cookie=key+'='+encoded+'; path=/; max-age=31536000; SameSite=Lax';
      return document.cookie.split('; ').includes(key+'='+encoded);
    } catch {return false;}
  }
  return {
    get value(){return value}, get temporary(){return temporary},
    refresh(){const stored=read();if(!temporary&&stored)value=clean(stored)},
    update(change){
      this.refresh();change(value);value=clean(value);temporary=!save();return !temporary;
    },
    importMarks(input){
      if(input?.book!=='todo-lo-que-florece-en-invierno'||input.version!==1||
        !['found','poemStars','petalStars'].every(k=>Array.isArray(input[k])))throw Error('invalid');
      const restored=clean(input);
      this.update(s=>{
        for(const k of ['found','poemStars','petalStars'])s[k]=[...new Set([...s[k],...restored[k]])];
        s.unlocked ||= restored.found.length===40;
      });
    }
  };
}
export function draw(state,petals,random=Math.random){
  const missing=petals.filter(p=>!state.found.includes(p.id));
  const pool=missing.length?missing:petals.filter(p=>p.id!==state.last);
  const petal=pool[Math.floor(random()*pool.length)];
  if(missing.length)state.found.push(petal.id);
  state.last=petal.id;return petal.id;
}
