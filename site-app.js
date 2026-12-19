(() => {
  const rooms=Object.fromEntries(Object.entries({all:'Celý byt',living:'Obývák a kuchyň',office:'Pracovna',children:'Dětský pokoj',bedroom:'Ložnice',bath:'Koupelna',wc:'WC',wardrobe:'Šatna',hall:'Chodba a vstup',balcony:'Lodžie'}).map(([key,name])=>[key,{name}]));
  const keys=Object.keys(rooms);
  const $ = s => document.querySelector(s);
  const touch=matchMedia('(pointer:coarse)').matches;
  let current='all', plan=false, pan=false;
  const nav=$('#rooms'), card=$('.viewer-card'), help=$('#help');
  keys.forEach((key,i)=>{const a=document.createElement('a');a.href='#'+key;a.dataset.room=key;const n=document.createElement('span');n.className='num';n.textContent=i===0?'⌂':String(i).padStart(2,'0');a.append(n,document.createTextNode(rooms[key].name));nav.append(a);});

  function hint(){
    $('#interaction-hint').textContent=touch
      ? (pan?'Prstem posouvej · dvěma prsty přibližuj':'Prstem otáčej · dvěma prsty posouvej a přibližuj')
      : (pan?'Tažením posouvej · kolečkem přibližuj · dvojklik = výchozí pohled':'Tažením otáčej · pravým tlačítkem posouvej · kolečkem přibližuj');
  }
  function setPan(next){pan=next;$('#pan-mode').setAttribute('aria-pressed',String(pan));window.apartmentUI.pan(pan);hint();}
  function update(){
    current=Object.hasOwn(rooms,location.hash.slice(1))?location.hash.slice(1):'all';
    const r=rooms[current], i=keys.indexOf(current);
    document.title=r.name+' · Náš byt';
    $('#room-title').textContent=r.name;
    $('#room-position').textContent=current==='all'?'Přehled celého bytu':'Místnost '+i+' z '+(keys.length-1);
    $('#view-caption').textContent=(plan?'Půdorys':'3D pohled')+' · '+r.name;
    nav.querySelectorAll('a').forEach(a=>{if(a.dataset.room===current){a.setAttribute('aria-current','page');if(nav.scrollWidth>nav.clientWidth){const ra=a.getBoundingClientRect(),rn=nav.getBoundingClientRect();nav.scrollLeft+=ra.left-rn.left-(rn.width-ra.width)/2;}}else a.removeAttribute('aria-current');});
    document.querySelectorAll('[data-for]').forEach(el=>el.hidden=current!=='all'&&!el.dataset.for.split(' ').includes(current));
    $('#oven-note').hidden=current!=='balcony';
    document.querySelectorAll('.layer-groups .group').forEach(g=>g.hidden=![...g.querySelectorAll('label')].some(l=>!l.hidden));
    document.querySelector('.app').dataset.room=current;
    syncLayers();
    window.apartmentUI.select(current,plan);
    $('#load-status').textContent='';
  }
  const toggles=[...document.querySelectorAll('.layer-card input[type=checkbox]')];
  const isDefault=i=>i.checked===i.defaultChecked;
  function syncLayers(){
    const changed=toggles.filter(i=>!isDefault(i)&&!i.closest('[hidden]')).length;
    $('#layers-reset').hidden=!changed;$('#layers-count').textContent=changed;
    toggles.forEach(i=>i.closest('label').classList.toggle('on',i.checked));
  }
  function resetLayers(){toggles.filter(i=>!isDefault(i)).forEach(i=>{i.checked=i.defaultChecked;i.dispatchEvent(new Event('change'));});syncLayers();}
  function step(d){location.hash=keys[(keys.indexOf(current)+d+keys.length)%keys.length];}
  function changeMode(next){plan=next;$('#view-3d').setAttribute('aria-pressed',String(!plan));$('#view-plan').setAttribute('aria-pressed',String(plan));$('#view-caption').textContent=(plan?'Půdorys':'3D pohled')+' · '+rooms[current].name;window.apartmentUI.select(current,plan);}
  function toggleFullscreen(){
    if(document.fullscreenElement)document.exitFullscreen();
    else if(card.requestFullscreen)card.requestFullscreen().catch(()=>card.classList.toggle('pseudo-full'));
    else card.classList.toggle('pseudo-full');
  }
  function syncFullscreen(){const on=!!document.fullscreenElement||card.classList.contains('pseudo-full');$('#fullscreen').setAttribute('aria-pressed',String(on));$('#fullscreen').title=on?'Ukončit celou obrazovku (Esc)':'Na celou obrazovku';}

  if(!window.apartmentUI){$('#load-status').textContent='Model se nepodařilo načíst. Zkus stránku obnovit.';return;}
  $('#view-3d').onclick=()=>changeMode(false);
  $('#view-plan').onclick=()=>changeMode(true);
  $('#pan-mode').onclick=()=>setPan(!pan);
  $('#reset-view').onclick=()=>{setPan(false);window.apartmentUI.reset();changeMode(plan);syncLayers();};
  $('#zoom-in').onclick=()=>window.apartmentUI.zoom(1.15);
  $('#zoom-out').onclick=()=>window.apartmentUI.zoom(1/1.15);
  $('#room-prev').onclick=()=>step(-1);
  $('#room-next').onclick=()=>step(1);
  $('#fullscreen').onclick=()=>{toggleFullscreen();syncFullscreen();};
  document.addEventListener('fullscreenchange',syncFullscreen);
  $('#help-open').onclick=()=>help.showModal();
  help.addEventListener('click',e=>{if(e.target===help)help.close();});
  toggles.forEach(i=>i.addEventListener('change',()=>setTimeout(syncLayers)));
  $('#layers-reset').onclick=resetLayers;
  $('#lock').onclick=()=>location.reload();
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,select,textarea,dialog'))return;
    if(e.key==='['){step(-1);e.preventDefault();}
    else if(e.key===']'){step(1);e.preventDefault();}
    else if(e.key==='f'||e.key==='F'){toggleFullscreen();syncFullscreen();e.preventDefault();}
    else if(e.key==='?'){help.showModal();e.preventDefault();}
    else if(e.key==='Escape'&&card.classList.contains('pseudo-full')){card.classList.remove('pseudo-full');syncFullscreen();}
  });
  window.addEventListener('hashchange',update);
  hint();
  update();
  try{if(!localStorage.getItem('byt-help-seen')){localStorage.setItem('byt-help-seen','1');help.showModal();}}catch{}
})();
