const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {createCanvas}=require('@napi-rs/canvas');
const html=require('./build-site.cjs');
assert(!html.includes('data-view='),'Legacy view controls must be removed');
assert(!html.includes('id="room-note"'),'Working notes must be removed');
assert(!html.includes('Pracovní návrh'),'Draft badge must be removed');
assert(!html.includes('data-kitchen'),'Furniture hiding control removed');
assert(!html.includes('id="furniture-list"'),'Room overview removed');
assert(html.includes('class="layer-card"'),'Right-side layer panel exists');
assert(html.includes('data-pan-mode'),'Pan control exists');
assert(html.includes('Stáhnout elektrické rolety'));
assert(!html.includes('Stáhnout venkovní rolety'));
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const model=require('./interior.cjs')(require('./model-updates.cjs')(JSON.parse(fs.readFileSync(__dirname+'/apartment-model.json','utf8'))));
const wcDoor=model.doors.items.find(d=>d.id==='DV7');
assert.equal(model.doors.items.find(d=>d.id==='DV8').type,'wall_slide');
assert(!model.boxes.some(b=>b.name.startsWith('Botnik ')));
const wardrobeEntrance=model.doors.items.find(d=>d.id==='DV8').opening;
assert(wardrobeEntrance[0][1]>-2.97&&wardrobeEntrance[1][1]<-1.74,'Full entrance clears both end cabinets');
assert(!model.boxes.some(b=>b.name.startsWith('Pradlo police')));
assert.equal(model.cleaning_access.width_m,.65);
assert.equal(model.cleaning_access.wardrobe_shape,'L');
assert(model.boxes.filter(b=>b.name.startsWith('Satna rohove kridlo')).length>5);
assert(model.boxes.filter(b=>b.group==='wc_wall').length>25);
assert(!model.boxes.some(b=>/^Pracovna obraz .* 0$/.test(b.name)));
const bathroomPalette=new Set(model.boxes.filter(b=>b.name.startsWith('Koupelna kamen podlaha')).map(b=>b.color));
assert(model.boxes.filter(b=>b.name.startsWith('WC seda dlazba')).every(b=>bathroomPalette.has(b.color)));
assert.equal(model.boxes.find(b=>b.name==='Chodba · chytré zrcadlo').min[0],1.185);
assert.equal(model.boxes.filter(b=>b.name.startsWith('Lodzie posuvne sklo')).length,4);
assert.equal(model.doors.items.find(d=>d.id==='DV4').angle,-90);
assert.equal(model.doors.items.find(d=>d.id==='DV5').angle,90);
assert.equal(model.boxes.filter(b=>b.assembly==='cleaning_door').length,2);
assert.equal(model.boxes.filter(b=>b.name.startsWith('WC seda dlazba')).length,6);
assert(!model.boxes.some(b=>b.name.startsWith('Stojan trumpety')));
assert(model.meshes.find(b=>b.name==='Kytara telo').vertices.every(p=>p[0]<-.15&&p[0]>-.35&&p[1]>2.20&&p[2]>.84));
assert.equal(model.ceiling.drop,.12);
assert.equal(model.ceiling.finished_height,2.48);
assert.equal(model.boxes.filter(o=>o.name==='Vodicí lišta').length,10);
assert.equal(model.boxes.filter(o=>o.group==='ac_soffit').length,8);
assert(!model.boxes.some(o=>['ac_unit','ac_outdoor','ac_pipe'].includes(o.group)));
assert.equal(model.boxes.filter(o=>o.name==='Otočné dveře').length,3);
assert(model.services.points.some(p=>p.id==='Z-PO'&&p.room==='PO'));
assert(model.doors.items.every(d=>d.clear_height_m===1.95));
assert.equal(model.boxes.filter(b=>b.name.startsWith('Radiator ')).length,4);
assert.equal(model.boxes.filter(b=>b.name.startsWith('Kastlik topeni ')).length,4);
assert.equal(model.blinds.type,'interior roller blinds');
assert(!model.boxes.some(b=>b.name.startsWith('Roleta ')));
assert(model.boxes.filter(b=>b.group==='shutter'&&b.name.includes('vodici lista')).every(b=>b.hidden));
assert(model.boxes.filter(b=>b.group==='shutter_curtain'&&/Obyvak|Loznice/.test(b.name)).every(b=>b.max[0]<5.87));
assert(model.boxes.filter(b=>b.group==='shutter_curtain'&&/Pokoj|Detsky/.test(b.name)).every(b=>b.min[0]>-4.73));
assert(model.boxes.filter(b=>b.group==='shutter_curtain'&&/Pracovna|Balkonove/.test(b.name)).every(b=>b.min[0]>-3.60));
for(const b of model.boxes.filter(b=>b.group==='ceiling'))assert(Math.abs(b.min[2]-2.48)<1e-8);
assert.equal(model.boxes.filter(b=>b.name.startsWith('Podhled 12 cm')).length,8);
const mattress=model.boxes.find(o=>o.name==='Matrace');
assert(Math.abs(mattress.max[1]-mattress.min[1]-1.4)<1e-6);
assert(Math.abs(mattress.max[0]-mattress.min[0]-2)<1e-6);
assert.equal(model.boxes.filter(o=>o.name==='Vestavba · horní čelo').length,3);
assert.equal(model.boxes.filter(o=>o.name==='Nika · police').length,6);
const bedroomDoor=model.doors.items.find(d=>d.id==='DV3');
assert.equal(bedroomDoor.type,'hinged');
assert.equal(bedroomDoor.angle,90);
assert(!model.boxes.some(b=>b.name.startsWith('DV3 ')&&/posuv|kolejnice/.test(b.name)));
assert(model.boxes.find(b=>b.name.includes('5BF celo')).max[1]<-3.5);
assert.equal(model.meshes.filter(o=>o.name.startsWith('Žlutý polštář')).length,3);
assert.equal(model.boxes.filter(o=>o.name==='Spíž · výsuv').length,5);
for(const o of model.boxes.filter(o=>o.group==='shutter_curtain'&&!o.hidden)){
 const clearance=o.min[0]>0?5.87-o.max[0]:o.min[0]+(o.min[0]<-4?4.73:3.60);
 assert(Math.abs(clearance-.09)<.001);
}
const strip=model.boxes.find(o=>o.name.startsWith('L15 '));
assert(strip.min[1]>-3.6&&strip.max[0]<5.87);
const hob=model.meshes.find(o=>o.name==='Cerna varna deska');
const oven=model.boxes.find(o=>o.name==='Trouba v ostrůvku - telo');
const doorDW=model.boxes.find(o=>o.name==='Mycka dubove celo');
assert(oven.min[1]>1.53&&oven.max[1]<2.27&&oven.max[2]<.86);
assert(Math.abs(oven.min[0]+oven.max[0]-4.9)<1e-6);
assert(doorDW.min[0]>3.05&&doorDW.max[0]<3.505);
const [hingeY,hingeZ]=model.dishwasher_hinge;
const reach=Math.max(...model.boxes.filter(o=>o.group==='dishwasher_door').map(o=>hingeY+Math.hypot(o.max[2]-hingeZ,o.max[1]-hingeY)));
assert(reach<1.508,'Dishwasher must clear island pulls');
for(const route of model.services.routes.filter(o=>o.start==='V09'||o.end==='V09')){
 for(const [id,p] of [[route.start,route.path[0]],[route.end,route.path.at(-1)]])
   assert.deepEqual(p,model.services.points.find(o=>o.id===id).xyz);
}
const hood=model.boxes.find(o=>o.name.startsWith('Klarstein'));
for(const axis of [0,1]){
 const v=hob.vertices.map(p=>p[axis]);
 assert(Math.abs(Math.max(...v)+Math.min(...v)-hood.min[axis]-hood.max[axis])<.01);
}
assert.equal(wcDoor.type,'pocket');assert.equal(wcDoor.angle,0);
for(const box of model.boxes.filter(b=>b.door_id==='DV7')){
 assert(box.min[0]+wcDoor.slide[0]>=wcDoor.pocket_bounds[0][0]);
 assert(box.max[0]+wcDoor.slide[0]<=wcDoor.pocket_bounds[1][0]);
 assert(box.min[1]>=wcDoor.pocket_bounds[0][1]&&box.max[1]<=wcDoor.pocket_bounds[1][1]);
}
for(const width of [360,900]){
 const elements=new Map(),events={};
 for(const tag of html.matchAll(/<(input|select|button)\b[^>]*>/g)){
  const attrs=tag[0],data=attrs.match(/(data-[\w-]+)(?:="([^"]*)")?/);if(!data)continue;
  const key=data[2]?`[${data[1]}="${data[2]}"]`:`[${data[1]}]`;
  elements.set(key,{checked:/\bchecked\b/.test(attrs),value:data[1]==='data-service-layer'?'interior':'',innerHTML:'',style:{},addEventListener(){}});
 }
 for(const s of ['[data-service-detail]','[data-service-legend]'])elements.set(s,{textContent:'',hidden:false});
 const canvas=createCanvas(width,380);canvas.clientWidth=width;canvas.clientHeight=380;canvas.style={};canvas.addEventListener=(k,v)=>events[k]=v;canvas.setPointerCapture=()=>{};
 elements.set('canvas',canvas);
 const root={querySelector:s=>{assert(elements.has(s),'Missing UI element '+s);return elements.get(s);},querySelectorAll:()=>[...elements].filter(([s])=>s.startsWith('[data-view=')).map(([,el])=>el)};
 const window={devicePixelRatio:1};
 vm.runInNewContext(script,{document:{getElementById:()=>root,documentElement:{}},window,getComputedStyle:()=>({getPropertyValue:k=>({'--foreground':'#222c30','--background':'#f5f6f7','--border':'#ccd4d8'}[k]||'')}),ResizeObserver:class{observe(){}},MutationObserver:class{observe(){}},console});
 const api=window.apartmentUI;assert(api);
 const fingerprints=new Set();
 for(const room of ['all','living','office','children','bedroom','bath','wc','wardrobe','hall','balcony']){
  api.select(room,false);const image=canvas.toBuffer('image/png');assert(image.length>3000,room+' empty');fingerprints.add(image.toString('base64').slice(-1000));
  api.select(room,true);
 }
 assert(fingerprints.size>=9,'Room images should differ');
 api.select('wardrobe',false);const wardrobeClosed=canvas.toBuffer('image/png');
 const cleaning=elements.get('[data-cleaning]');cleaning.checked=true;cleaning.onchange();
 assert(!canvas.toBuffer('image/png').equals(wardrobeClosed),'Cleaning cabinet doors open');
 cleaning.checked=false;cleaning.onchange();
 const ceiling=elements.get('[data-ceiling]');ceiling.checked=true;api.select('bedroom',false);assert(ceiling.checked,'Room selection preserves layers');ceiling.checked=false;
 api.select('bedroom',false);const shut=canvas.toBuffer('image/png');
 elements.get('[data-doors]').checked=true;elements.get('[data-doors]').onchange();
 assert(!canvas.toBuffer('image/png').equals(shut),'Hinged bedroom door must change the rendered view');
 elements.get('[data-doors]').checked=false;elements.get('[data-doors]').onchange();
 api.select('office',false);const layer=elements.get('[data-service-layer]');layer.value='socket';layer.onchange();
 const options=elements.get('[data-service-point]').innerHTML;
 const ids=[...options.matchAll(/value="([^"]+)"/g)].map(m=>m[1]);assert(ids.length>0);for(const id of ids)assert.equal(model.services.points.find(p=>p.id===id)?.room,'PR');
 layer.value='interior';layer.onchange();
 api.select('hall',false);
 const day=canvas.toBuffer('image/png'),night=elements.get('[data-night]');
 night.checked=true;night.onchange();
 assert(!day.equals(canvas.toBuffer('image/png')));
 night.checked=false;night.onchange();
 assert(day.equals(canvas.toBuffer('image/png')));
 api.select('living',false);
 for(const name of ['counter-detail','cold','pantry','overhead','keyboard','laundry','bins','inspect','open','ceiling','screen','doors','hvac','shutters','cleaning','glazing']){const el=elements.get('[data-'+name+']');el.checked=true;el.onchange();el.checked=false;el.onchange();}
 api.select('all');const beforePan=canvas.toBuffer('image/png');api.pan(true);events.pointerdown({clientX:100,clientY:100,pointerId:1});events.pointermove({clientX:125,clientY:115,pointerId:1});events.pointerup({pointerId:1});assert(!canvas.toBuffer('image/png').equals(beforePan),'Pan must move the rendered view');api.pan(false);events.keydown({key:'ArrowLeft',preventDefault(){}});api.zoom(1.15);
 console.log(width+': 10 rooms, 3D/plan, room-scoped points, all toggles OK');
}
console.log('Interior geometry checked, source templates resolved, scripts parse.');
