// Shared geometry for all room views.
const night=root.querySelector('[data-night]');
night.onchange=()=>draw();
const kitchenDetail=root.querySelector('[data-counter-detail]');
kitchenDetail.onchange=()=>{
 if(selectedRoom==='living')selectRoom('living',selectedPlan);
 else if(kitchenDetail.checked)location.hash='living';
};
const cold=root.querySelector('[data-cold]');
cold.onchange=()=>{if(cold.checked)pantry.checked=true;pantry.onchange();};
const pantry=root.querySelector('[data-pantry]');
pantry.onchange=()=>{
 if(pantry.checked&&selectedRoom==='living'){
   kitchenDetail.checked=false;
   if(!selectedPlan){az=-.74;el=.76;}
 }
 draw();
};
const overhead=root.querySelector('[data-overhead]');
overhead.onchange=()=>draw();
const cleaning=root.querySelector('[data-cleaning]');
const glazing=root.querySelector('[data-glazing]');
const panControl=root.querySelector('[data-pan-mode]');
let panMode=false,panX=0,panY=0;
glazing.onchange=()=>draw();
function clipRoomPolygon(vertices,bounds,pad){
 let result=vertices;
 for(let axis=0;axis<2;axis++)for(const sign of [-1,1]){
  const limit=sign<0?bounds[axis]-pad:bounds[axis+2]+pad,src=result;result=[];
  if(!src.length)return result;
  let prev=src.at(-1),prevIn=sign*(prev[axis]-limit)<=0;
  for(const p of src){const inside=sign*(p[axis]-limit)<=0;if(inside!==prevIn){const t=(limit-prev[axis])/(p[axis]-prev[axis]);result.push(prev.map((v,i)=>v+t*(p[i]-v)));}if(inside)result.push(p);prev=p;prevIn=inside;}
 }
 return result;
}
Object.assign(roomViews, {
  living:{b:[0,0,5.87,3.45],c:[2.94,1.72,1.1],a:2.03,e:.7,room:'OB'},
  bath:{b:[1.305,-2.55,3.05,-.15],c:[2.18,-1.35,1.1],a:-.85,e:.8,room:'KO'},
  wc:{b:[1.305,-3.6,3.05,-2.55],c:[2.18,-3.07,1],a:-.9,e:.95,room:'WC'},
  wardrobe:{b:[-1.11,-3.6,-.12,-1.3],c:[-.615,-2.45,1.05],a:-.7,e:.85,room:'SA'},
  hall:{b:[-1.11,-3.6,1.205,-.15],c:[.05,-1.87,1],a:2.8,e:.92,room:'CH'},
  balcony:{b:[-5.01,-.15,-3.6,3.45],c:[-4.3,1.65,1.2],a:-.86,e:.92,room:'BA'}
});
Object.assign(roomViews.children,{a:-.6,e:1.04});
Object.assign(roomViews.bedroom,{a:-1.49,e:.65});
function roomFloor(rv){
 if(!rv)return [];
 const bounds=rv.room==='CH'?[[-.12,-3.6,1.205,-.15],[-1.11,-1.3,-.12,-.15]]:[rv.b];
 return bounds.map(b=>({name:'View floor',group:'floor',min:[b[0],b[1],-.06],max:[b[2],b[3],0],color:rv.room==='PO'?'#bc956e':['KO','WC'].includes(rv.room)?'#736c64':'#d6c6ae'}));
}
let selectedRoom='all', selectedPlan=false;
function selectRoom(key,plan=false){
 selectedRoom=key;selectedPlan=plan;activeRoom=key==='all'?null:roomViews[key]?.room;
 focus=key==='all'?false:key;zoom=1;panX=0;panY=0;
 const rv=roomViews[key];az=plan?-Math.PI/2:(rv?.a??-.85);el=plan?Math.PI/2:(rv?.e??.95);
 if(key==='living'&&kitchenDetail.checked&&!plan){az=1.98;el=.54;}
 populatePoints();draw();
}
window.apartmentUI={select:selectRoom,pan(enabled){panMode=enabled;canvas.style.cursor=enabled?'move':'grab';},reset(){ceiling.checked=false;hvac.checked=false;cut.checked=true;panX=0;panY=0;draw();},zoom(factor){zoom=Math.max(.55,Math.min(2.5,zoom*factor));draw();}};
// Gestures: left drag rotates (or pans in pan mode), right/middle drag or Shift pans,
// two fingers pan and pinch-zoom, wheel zooms, double click restores the room view.
const ZOOM_MIN=.55,ZOOM_MAX=2.5,pointers=new Map();
let gesture=null;
const clampZoom=z=>Math.max(ZOOM_MIN,Math.min(ZOOM_MAX,z));
function pinchState(){const [a,b]=[...pointers.values()];return {d:Math.hypot(a.x-b.x,a.y-b.y)||1,x:(a.x+b.x)/2,y:(a.y+b.y)/2};}
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('pointerdown',e=>{
 canvas.setPointerCapture(e.pointerId);
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pointers.size===2)gesture={type:'pinch',...pinchState()};
 else if(pointers.size===1)gesture={type:panMode||e.button===1||e.button===2||e.shiftKey?'pan':'rotate',x:e.clientX,y:e.clientY};
 canvas.style.cursor='grabbing';
});
canvas.addEventListener('pointermove',e=>{
 if(!pointers.has(e.pointerId)||!gesture)return;
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(gesture.type==='pinch'&&pointers.size>=2){const s=pinchState();zoom=clampZoom(zoom*s.d/gesture.d);panX+=s.x-gesture.x;panY+=s.y-gesture.y;gesture={type:'pinch',...s};draw();return;}
 if(pointers.size!==1)return;
 const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;gesture.x=e.clientX;gesture.y=e.clientY;
 if(gesture.type==='pan'){panX+=dx;panY+=dy;}else{az-=dx*.008;el=Math.max(-.3,Math.min(1.57,el+dy*.006));}
 draw();
});
function releasePointer(e){
 pointers.delete(e.pointerId);
 if(pointers.size===1){const [p]=pointers.values();gesture={type:panMode?'pan':'rotate',x:p.x,y:p.y};}
 else if(!pointers.size){gesture=null;canvas.style.cursor=panMode?'move':'grab';}
}
canvas.addEventListener('pointerup',releasePointer);canvas.addEventListener('pointercancel',releasePointer);
canvas.addEventListener('wheel',e=>{e.preventDefault();const next=clampZoom(zoom*Math.exp(-e.deltaY*.0015));
 // Zoom toward the cursor so the inspected detail stays under the pointer.
 const r=canvas.getBoundingClientRect(),mx=e.clientX-r.left-r.width/2,my=e.clientY-r.top-r.height/2,k=next/zoom;
 panX=mx-(mx-panX)*k;panY=my-(my-panY)*k;zoom=next;draw();},{passive:false});
canvas.addEventListener('dblclick',()=>selectRoom(selectedRoom,selectedPlan));
svcLayer.onchange=()=>{populatePoints();draw();};
svcPoint.onchange=draw;
cut.onchange=draw;cleaning.onchange=draw;openDW.onchange=draw;ceiling.onchange=draw;
hvac.onchange=draw;shutters.onchange=draw;bins.onchange=draw;inspect.onchange=draw;
doorControl.onchange=()=>{if(doorControl.checked)screen.checked=false;draw();};
keyboard.onchange=draw;laundry.onchange=draw;
screen.onchange=()=>{if(screen.checked)doorControl.checked=false;draw();};
canvas.addEventListener('keydown',e=>{
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','0'].includes(e.key))return;
 e.preventDefault();
 if(panMode&&e.key.startsWith('Arrow')){if(e.key==='ArrowLeft')panX-=20;if(e.key==='ArrowRight')panX+=20;if(e.key==='ArrowUp')panY-=20;if(e.key==='ArrowDown')panY+=20;draw();return;}
 if(e.key==='ArrowLeft')az-=.15;if(e.key==='ArrowRight')az+=.15;
 if(e.key==='ArrowUp')el=Math.min(1.57,el+.12);if(e.key==='ArrowDown')el=Math.max(-.3,el-.12);
 if(e.key==='+'||e.key==='=')zoom=Math.min(2.5,zoom*1.15);if(e.key==='-')zoom=Math.max(.55,zoom/1.15);
 if(e.key==='0'){selectRoom(selectedRoom,selectedPlan);return;}draw();
});
