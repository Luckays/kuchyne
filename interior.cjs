// Coordinates in metres, relative to the original DXF.
module.exports = function interior(m) {
 const s=m.services, oak='#be9369', ivory='#eee7d9', ink='#353537', brass='#bf9051';
 const box=(name,min,max,color,group='furniture')=>m.boxes.push({name,min,max,color,group,side:''});
 const keep=o=>!/^ac_|^luxfer$|^svc_hood$/.test(o.group);
 m.meshes=m.meshes.filter(keep);
 m.boxes=m.boxes.filter(o=>keep(o)&&!/^Loznice (pul|ulozny|police|knihy)|^D12 servisni poklop digestor|^L04 |^Celoplosny podhled panel/.test(o.name)
   &&!(o.group==='kitchen'&&o.max[1]>.65&&o.min[1]<2.1));
 box('Podhled',[0,0,2.48],[5.87,3.45,2.5],ivory,'ceiling');
 // Omit obsolete routes until the hood and supply path are confirmed.
 const removed=new Set(['Z31','K-PR','K-PO','K-LO','K-OB','H01','H02']);
 s.points=s.points.filter(p=>!removed.has(p.id));
 s.routes=s.routes.filter(r=>!removed.has(r.start)&&!removed.has(r.end)&&!['Z03','Z07'].includes(r.end));
 m.boxes=m.boxes.filter(o=>!removed.has(o.name.split(' ')[0]));
 function move(id,label,xyz){
   const p=s.points.find(p=>p.id===id),delta=xyz.map((v,i)=>v-p.xyz[i]);
   Object.assign(p,{label,xyz,note:'Orientační poloha'});
   for(const o of m.boxes.filter(o=>o.name.startsWith(id+' '))){
     o.name=id+' '+label;
     for(const a of [o.min,o.max])a.forEach((v,i)=>a[i]+=delta[i]);
   }
   for(const r of s.routes.filter(r=>r.end===id)){
     r.path[r.path.length-1]=xyz;
     if(r.path.length>=4){r.path.at(-2).splice(0,2,...xyz.slice(0,2));r.path.at(-3)[0]=xyz[0];}
   }
 }
 function socket(id,room,label,xyz){
   s.points.push({id,room,label,xyz,kind:'socket',count:1,status:'návrh',note:'Trasa k ověření',circuit:'',control:''});
   box(id+' '+label,xyz.map(v=>v-.035),xyz.map(v=>v+.035),'#c0763d','svc_socket');
 }
 box('Ostrůvek · sokl',[1.31,1.6,0],[3.58,2.2,.1],ink);
 box('Ostrůvek · kámen',[1.25,1.53,.86],[3.65,2.27,.9],'#a99a84');
 for(const [x,X] of [[1.27,2.15],[2.75,3.63]]){
   box('Ostrůvek · dub',[x,1.56,.1],[X,2.24,.86],oak);
   for(let j=0;j<3;j++){
     box('Zásuvka',[x+.005,1.54,.11+j*.25],[X-.005,1.56,.35+j*.25],oak);
     const mid=(x+X)/2,z=.30+j*.25;
     box('Ostrůvek · úchyt',[mid-.071,1.508,z],[mid+.071,1.54,z+.014],brass);
   }
 }
 for(const o of m.meshes){
   if(/^(Cerna varna|Varny kruh)/.test(o.name))
     o.vertices=o.vertices.map(([x,y,z])=>[2.45+.915-y,1.9+x-3.35,z]);
   if(/^(Jidelni stul|Noha stolu|Zidle )/.test(o.name))
     o.vertices=o.vertices.map(([x,y,z])=>[x+1.11,2.858+(y-2.73)*.839,z]);
 }
 // Island axis matches the dining table. The height is indicative.
 m.boxes=m.boxes.filter(o=>o.group!=='hood');
 box('Klarstein Velaire 10047355',[2.245,1.695,1.68],[2.655,2.105,2.08],'#242427','hood');
 for(const y of [1.73,2.07]){
   box('Velaire · kotvení',[2.26,y-.025,2.45],[2.64,y+.025,2.48],ink,'hood');
   box('Velaire · LED',[2.29,y-.008,1.676],[2.61,y+.008,1.68],'#fff4d4','hood');
   for(const x of [2.28,2.62])box('Velaire · lanko',[x-.003,y-.003,2.08],[x+.003,y+.003,2.45],ink,'hood');
 }
 // Reference elevation: continuous oak towers, open shelving and one ivory door.
 m.boxes=m.boxes.filter(o=>!(/^(Horni (skrinka korpus|dubove celo|madlo|vlakna)|Rohova skrinka|Skrin s troubou|Vestavena lednice|VAR16 (samostatna|pas mezi|leva pevna|prava vypln|sokl pod pevnou)|D10 (kavovar|konvice)|Zdena pricka 1$)/.test(o.name)&&o.min[0]>1&&o.min[1]>=0));
 // Rotate the oven towards the aisle. Keep the centre line of the hob.
 const ovenBody=m.boxes.find(o=>o.name==='Trouba ve vysoke skrini - telo');
 const ovenAxis=(ovenBody.min[0]+ovenBody.max[0])/2;
 const intoIsland=([x,y,z])=>[2.45+ovenAxis-x,2.14-y,z-.78];
 for(const o of m.boxes.filter(o=>/^(Trouba ve vysoke|Sklo trouby|Madlo trouby|Displej trouby)/.test(o.name))){
   const a=intoIsland(o.min),b=intoIsland(o.max);
   o.min=[b[0],b[1],a[2]];o.max=[a[0],a[1],b[2]];
   o.name=o.name.replace('ve vysoke skrini','v ostrůvku');
 }
 for(const o of m.meshes.filter(o=>o.name.startsWith('Knoflik trouby')))
   o.vertices=o.vertices.map(intoIsland);
 box('Trouba · spodní lišta',[2.15,1.54,.1],[2.75,1.56,.148],oak);
 box('Trouba · police',[2.15,1.56,.148],[2.75,2.16,.169],oak);
 box('Trouba · zadní panel',[2.15,2.16,.1],[2.75,2.24,.86],oak);
 box('Trouba · horní lišta',[2.15,1.54,.772],[2.75,1.56,.86],oak);
 // The hinge runs along X, so only the appliance geometry moves along X.
 const dishwasher=m.boxes.filter(o=>o.group==='dishwasher'||o.group==='dishwasher_door');
 const dx=3.051-Math.min(...dishwasher.map(o=>o.min[0]));
 for(const part of dishwasher){part.min[0]+=dx;part.max[0]+=dx;}
 m.boxes.find(o=>o.name==='Mineralni sokl pod drezem').max[0]=3.05;
 box('Úzká skříňka u myčky',[3.502,0,.08],[3.65,.57,.86],oak);
 box('Úzká skříňka · čelo',[3.505,.57,.09],[3.647,.6,.855],oak);
 box('Vysoká skříň · spodní díl',[1.65,0,.08],[2.25,.57,.86],oak);
 box('Vysoká skříň · spodní čelo',[1.653,.57,.085],[2.247,.6,.853],oak,'r18_door');
 box('Svislá úchytka',[1.689,.6,.56],[1.703,.63,.81],brass,'r18_door');

 // Leave the island feed untraced until the floor installation is designed.
 s.routes=s.routes.filter(r=>r.end!=='Z02');
 m.boxes=m.boxes.filter(o=>!o.name.startsWith('E-Z02 segment '));
 move('Z02','Ostrůvek · trouba pod varnou deskou',[2.45,2.12,.32]);
 move('V09','Myčka vedle dřezu · napojení',[3.14,.09,.3]);
 const paths={
   'OD-mycka':[[3.14,.09,.3],[2.94,.09,.3],[2.68,.09,.3],[2.68,.18,.3],[2.68,.18,.4]],
   'SV-hadice-mycky':[[2.4,.13,.48],[2.4,.09,.48],[3.14,.09,.48],[3.14,.09,.3]]
 };
 for(const r of s.routes.filter(r=>paths[r.id])){
   r.path=paths[r.id];r.note='Orientační propojení myčky s dřezovou skříňkou.';
   for(const part of m.boxes.filter(o=>o.name.startsWith(r.id+' segment '))){
     const i=Number(part.name.split(' ').at(-1)),a=r.path[i-1],b=r.path[i];
     part.min=a.map((v,k)=>Math.min(v,b[k])-.009);
     part.max=a.map((v,k)=>Math.max(v,b[k])+.009);
   }
 }
 for(const p of s.points.filter(p=>['Z02','Z04','V08','V09'].includes(p.id))){
   p.status='Návrhová poloha';p.note='Ověřit podle vybraného spotřebiče.';
 }
 s.routes.find(r=>r.end==='Z04').status='Návrhová poloha';
 m.kitchen_revision={version:17,status:'Trouba v ostrůvku, myčka 45 cm vedle dřezu.'};
 s.warnings=s.warnings.filter(w=>!w.includes('myčka pod troubou'));
 s.warnings.push('Ověřit prostor pro troubu a případné odsávání v desce podle montážních výkresů.');
 for(const x of [1.05,1.65]){
   const bottom=x===1.05?.08:.86;
   box('Vysoká skříň',[x,0,bottom],[x+.6,.57,2.295],oak);
   box('Vysoká skříň · nad rozvodem',[x,.245,2.295],[x+.6,.57,2.48],oak);
   if(x===1.05)box('Lednice · spodní čelo',[x+.003,.57,.085],[x+.597,.6,.853],oak,'r18_door');
   box('Vysoká skříň · dubové čelo',[x+.003,.57,.86],[x+.597,.6,2.478],oak,'r18_door');
   const h=x===1.05?1.595:1.689;
   box('Svislá úchytka',[h,.6,1.18],[h+.014,.63,1.46],brass,'r18_door');
 }
 box('Lednice · úchyt',[1.595,.6,.56],[1.609,.63,.81],brass,'r18_door');
 box('Horní skříňka',[3.05,0,1.46],[3.65,.36,2.295],ivory);
 box('Horní skříňka · nástavec',[3.05,.245,2.295],[3.65,.36,2.48],ivory);
 box('Horní skříňka · čelo',[3.055,.36,1.46],[3.65,.385,2.48],ivory,'r18_door');
 box('Knopka',[3.09,.385,1.57],[3.115,.417,1.6],brass,'r18_door');
 box('Otevřená nika · záda',[2.25,0,1.46],[3.05,.022,2.29],'#a79c8c');
 box('Nika · kryt rozvodu',[2.25,.245,2.295],[3.05,.27,2.48],ivory);
 for(const z of [1.46,1.66,1.86,2.06,2.28,2.46])
   box('Nika · police',[2.25,z>2.3?.27:0,z],[3.05,.36,z+.02],ivory);
 for(let i=0;i<6;i++)box('Talíř',[2.36,.06,1.48+i*.019],[2.65,.33,1.496+i*.019],'#f6efe3');
 for(let i=0;i<5;i++)box('Hrnek',[2.36+i*.125,.19,1.68],[2.45+i*.125,.29,1.79],i%2?'#aab4aa':ivory);
 box('Zástěna',[2.25,0,.9],[3.65,.012,1.46],'#999081');
 // Pair of abstract prints over the table.
 for(const [x,z,w,h] of [[1.63,1.52,.62,.7],[2.32,1.06,1.04,1.16]]){
   box('Obraz · podklad',[x,3.415,z],[x+w,3.45,z+h],'#c6af8b','art');
   for(const [u,v,U,V,c] of [[.06,.08,.56,.47,'#457c76'],[.56,.5,.95,.94,'#688d83'],[.45,.04,.54,.97,'#a64c33'],[.13,.53,.31,.89,'#8a5b42'],[.72,.19,.94,.46,'#ded1ab']])
     box('Obraz · barva',[x+w*u,3.407,z+h*v],[x+w*U,3.415,z+h*V],c,'art');
 }
 // Shorten the wall shelf to free the corner for a 60 cm pantry.
 for(const o of m.boxes.filter(o=>o.name.startsWith('Police zapad stredni'))){
   if(o.min[1]>2.8){o.min[1]-=.24;o.max[1]-=.24;}
   else o.max[1]=Math.min(2.78,o.max[1]);
 }
 for(const o of m.meshes.filter(o=>o.name.startsWith('Kytka zapad stredni')))
   for(const v of o.vertices)v[1]-=.25;
 box('Spíž · záda',[.02,3.415,0],[.62,3.44,2.48],oak);
 for(const x of [.02,.6])box('Spíž · bok',[x,2.86,0],[x+.02,3.415,2.48],oak);
 for(const z of [.06,2.14,2.45])box('Spíž · police',[.04,2.86,z],[.6,3.4,z+.03],ivory);
 const dryStart=m.boxes.length;
 for(const z of [.13,.48,.83,1.18,1.53]){
   box('Spíž · výsuv',[.055,2.89,z],[.585,3.38,z+.035],ivory);
   box('Spíž · čelo výsuvu',[.055,2.875,z],[.585,2.895,z+.13],oak);
   for(let j=0;j<4;j++)box('Dóza',[.08+j*.125,2.97,z+.035],[.18+j*.125,3.1,z+.23-j*.02],['#dfb26c','#9c5841','#e6d8bc','#828970'][j]);
 }
 for(const o of m.boxes.slice(dryStart))o.group='dry';
 // Alternative refrigerated niche, clear 56 × 55 × 178 cm.
 box('Chladicí skříň · horní police',[.04,2.86,1.87],[.6,3.415,1.9],ivory,'cold');
 box('Chladicí skříň · záda',[.04,3.39,.09],[.6,3.415,1.87],'#d2dede','cold');
 for(const z of [.72,1.07,1.32,1.57]){
   box('Chladicí skříň · sklo',[.05,2.9,z],[.59,3.39,z+.018],'#bfd6db','cold');
   for(let j=0;j<4;j++)box('Potraviny',[.09+j*.12,3,z+.018],[.18+j*.12,3.13,z+.16-j*.015],['#76954c','#be6543','#ecb761','#eee3ca'][j],'cold');
 }
 for(const z of [.11,.41,.78]){
   box(z>.75?'EasyFresh':'Sklepní zásuvka',[.056,2.89,z],[.584,3.37,z+.24],z>.75?'#a1be9b':'#9db5be','cold');
   box('Madlo zásuvky',[.17,2.87,z+.19],[.47,2.89,z+.208],ivory,'cold');
 }
 box('Chladicí skříň · displej',[.05,2.87,1.796],[.59,2.94,1.86],ink,'cold');
 box('Chladicí skříň · kontrolka',[.29,2.86,1.814],[.35,2.87,1.844],'#79dded','cold');
 socket('Z-SP','OB','Rezerva pro chlazenou spíž',[.32,3.421,2.04]);
 box('Spíž · dveře',[.02,2.84,.045],[.62,2.86,2.475],oak,'pantry');
 box('Spíž · úchyt',[.56,2.805,.92],[.58,2.84,1.27],brass,'pantry');
 box('Odsávání v desce',[2.42,1.68,.914],[2.48,2.12,.92],ink,'downdraft');
 for(let i=0;i<14;i++)box('Mřížka',[2.423,1.7+i*.03,.92],[2.477,1.705+i*.03,.923],'#999999','downdraft');
 move('Z03','Ostrůvek · varná deska',[2.45,2.12,.72]);
 move('Z07','Ostrůvek · malé spotřebiče',[1.27,1.88,.74]);
 move('Z05','Rezerva pro stropní digestoř',[2.45,1.9,2.43]);
 move('L02','Světlo u varné desky',[3.27,1.9,2.46]);
 move('L03','Ostrůvek · pracovní světlo',[1.63,1.9,2.46]);
 move('L04','Lustr · barevné foukané sklo',[2.45,2.86,1.68]);
 // Irregular glass pendants, each built from rings.
 box('Rozeta',[2.4,2.4,2.43],[2.5,3.32,2.48],brass);
 ['#378e8b','#e2a04b','#b95942','#628ea2','#c38698'].forEach((color,i)=>{
   const x=2.45+(i%2?.055:-.04),y=2.46+i*.2,z=[1.78,1.6,1.86,1.65,1.75][i];
   box('Závěs',[x-.005,y-.005,z],[x+.005,y+.005,2.44],ink);
   box('Objímka',[x-.024,y-.024,z+.09],[x+.024,y+.024,z+.16],brass);
   const vertices=[],faces=[];
   [0,.072,.097,.083,.045,.02,0].forEach((r,j)=>{
     for(let k=0;k<16;k++){
       const a=Math.PI*k/8,idx=j*16+k,next=j*16+(k+1)%16;
       vertices.push([x+r*Math.cos(a),y+r*Math.sin(a),z+(j-3)*.045+r*.1*Math.sin(3*a+i)]);
       if(j)faces.push([idx-16,next-16,idx],[idx,next-16,next]);
     }
   });
   m.meshes.push({name:'Foukané sklo '+i,group:'decor',vertices,faces,color});
 });
 // Interior guides and motors.
 for(const o of m.boxes.filter(o=>o.name.startsWith('Vnitrni roleta Balkonove'))){
   o.min[0]=o.group==='shutter'?-3.59:-3.575;
   o.max[0]=o.group==='shutter'?-3.4:-3.545;
   if(o.group==='shutter')o.max[1]=1.12;
 }
 // Clearance from the inside face of the opening to the blind fabric.
 for(const o of m.boxes.filter(o=>o.group==='shutter_curtain')){
   const east=o.min[0]>0,face=east?5.87:o.min[0]<-4?-4.73:-3.6;
   o.min[0]=face+(east?-.105:.09);
   o.max[0]=o.min[0]+.015;
 }
 for(const [id,x] of [['Z33',5.77],['Z34',5.77],['Z35',-4.63],['Z36',-3.5],['Z37',-3.5]]){
   const p=s.points.find(p=>p.id===id);
   move(id,p.label,[x,...p.xyz.slice(1)]);
 }
 for(const o of m.boxes.filter(o=>o.group==='shutter_curtain'&&o.name.endsWith('lamela 0'))){
   const [x,y]=o.min,Y=o.max[1],bottom=Math.min(...m.boxes.filter(a=>a.name.startsWith(o.name.slice(0,-1))).map(a=>a.min[2]));
   for(const edge of [y,Y])box('Vodicí lišta',[x-.006,edge-.015,bottom],[x+.021,edge+.015,2.1],'#918c83','shutter');
 }
 // High-level service casings, from the office door across the hall.
 for(const [x,y,X,Y] of [[-3.59,.08,4.35,.24],[-3.59,.24,-3.43,.88],[-2.08,-.65,-1.92,.08],[4.19,-.7,4.35,.08],[.3,-2.94,.46,.08],[-.56,-2.94,.3,-2.78],[.46,-2.94,1.65,-2.78],[.46,-1.2,1.65,-1.04]])
   box('Kastlík klimatizace',[x,y,2.3],[X,Y,2.48],'#b4c6bf','ac_soffit');
 // One bed and keyboard against the oak slat wall, desk facing the window.
 m.boxes=m.boxes.filter(o=>!/^Detsk|^Byt .* (67E|658|67F|685|68A|68B)\b|^Vysoka skrin (u severni|sever)|^Madlo severni/.test(o.name));
 m.meshes=m.meshes.filter(o=>!/^Byt .* (52F|658|67F)\b/.test(o.name));
 for(let j=0;j<57;j++){
   const x=-4.71+j*.061;
   box('Dubová lamela',[x,-3.6,.01],[x+.045,-3.56,2.47],j%3===0?'#97633a':oak,'wall');
 }
 box('Lůžko',[-3.27,-3.56,.04],[-1.23,-2.12,.29],oak);
 box('Matrace',[-3.25,-3.54,.29],[-1.25,-2.14,.47],'#d2ccc0');
 box('Přehoz',[-3.1,-3.54,.47],[-1.37,-2.15,.5],'#999e96');
 // Soft rounded cushions, tilted against the slats.
 for(let i=0;i<3;i++){
   const vertices=[],faces=[];
   const soft=v=>Math.sign(v)*Math.pow(Math.abs(v),.48);
   for(let j=0;j<=10;j++)for(let k=0;k<16;k++){
     const a=k*Math.PI/8,t=(j-5)*Math.PI/10,u=soft(Math.cos(t)*Math.cos(a)),v=soft(Math.cos(t)*Math.sin(a)),w=soft(Math.sin(t));
     vertices.push([-2.81+i*.56+.26*u,-3.39+.113*v-.045*w,.706+.203*w+.027*u*(i-1)]);
     const n=j*16+k,next=j*16+(k+1)%16;
     if(j)faces.push([n-16,next-16,n],[n,next-16,next]);
   }
   m.meshes.push({name:'Žlutý polštář '+i,group:'furniture',vertices,faces,color:'#efac32'});
 }
 box('Keyboard · tělo',[-4.61,-3.5,.67],[-3.43,-3.13,.77],ink);
 for(let i=0;i<36;i++){
   const x=-4.57+.0305*i;
   box('Bílá klávesa',[x,-3.354,.77],[x+.0295,-3.14,.783],ivory);
   if(i<35&&![2,6].includes(i%7))box('Černá klávesa',[x+.021,-3.354,.783],[x+.039,-3.22,.805],ink);
 }
 box('Keyboard · displej',[-4.1,-3.47,.77],[-3.94,-3.39,.778],'#6bafbc');
 for(let i=0;i<2;i++){
   const x=-4.43+i*.79;
   box('Stojan',[x,-3.34,.04],[x+.035,-3.305,.67],ink);
   box('Patka',[x,-3.53,.01],[x+.035,-3.09,.04],ink);
 }
 box('Stolička',[-4.23,-2.91,.43],[-3.73,-2.58,.48],ink);
 for(const x of [-4.21,-3.78])for(const y of [-2.9,-2.63])box('Noha',[x,y,0],[x+.032,y+.032,.43],ink);
 box('Pracovní stůl',[-4.67,-2.35,.72],[-4.06,-1.13,.76],ivory);
 for(const x of [-4.54,-4.13])for(const y of [-2.31,-1.2])box('Noha',[x,y,0],[x+.04,y+.04,.72],ivory);
 box('PAX · záda',[-4.73,-.17,.02],[-2.23,-.15,2.36],oak);
 for(let j=0;j<=5;j++){
   const x=-4.73+j*.496;
   box('Bok skříně',[x,-.73,.02],[x+.02,-.18,2.36],ivory);
 }
 for(const z of [.02,.47,1.98,2.33])box('Police skříně',[-4.7,-.73,z],[-2.23,-.18,z+.03],ivory);
 for(let j=0;j<5;j++){
   const x=-4.73+j*.5;
   box('Dveře skříně',[x+.004,-.75,.03],[x+.492,-.73,2.36],ivory,'r18_door');
   box('Knopka',[x+.45,-.78,1],[x+.47,-.75,1.02],brass,'r18_door');
 }
 box('PAX · horní krycí pás',[-4.73,-.75,2.36],[-2.23,-.15,2.48],ivory);
 for(const [id,label,xyz] of [
   ['L12','Pracovní světlo nad stolem',[-4.3,-1.74,2.46]],['L13','Keyboard',[-4,-3.51,1.47]],
   ['Z18','Keyboard',[-4,-3.57,.32]],['Z19','Pracovní stůl',[-4.69,-1.64,.67]],
   ['Z20','Keyboard · rezerva',[-4.69,-3.08,.65]],['D04','Datová rezerva',[-4.69,-1.31,.67]],
   ['D05','Data u stolu',[-4.69,-1.83,.67]]])move(id,label,xyz);
 for(const o of [...m.boxes,...m.meshes]){
   if(/^Zidle .* (sedak|operadlo)/.test(o.name))o.color='#b7b531';
   if(/^Sedacka dil/.test(o.name))o.color='#28564d';
   if(/5BF (prikryvka|polstar)/.test(o.name))o.color='#1b3c2a';
   if(/futon/.test(o.name))o.color='#454443';
   if(/Koupelna kamen|WC seda dlazba/.test(o.name))o.color='#49453f';
   if(o.group==='bath_luxfer')o.color='#739690';
   if(/Svetla pracovni|Ostrůvek · kámen/.test(o.name)){o.color='#877c6d';o.material='stone';}
   if(/^(Vysoká skříň|Lednice · spodní|Ostrůvek · dub|Zásuvka$|Spíž · dveře|Spíž · bok|Vysuv kose dubove|Mycka dubove|Trouba · spodní)/.test(o.name)){
     o.color='#aa7850';o.material='oak';
   }
   if(/^Zidle .* noha/.test(o.name)){
     o.color='#504b41';
     const seat=m.meshes.find(s=>s.name===o.name.slice(0,7)+' sedak');
     const center=[0,1].map(i=>seat.vertices.reduce((v,p)=>v+p[i],0)/seat.vertices.length);
     for(const p of o.vertices)for(let i=0;i<2;i++)p[i]=center[i]+(p[i]-center[i])*(1.28-p[2]*1.18);
   }
   if(/^Jidelni stul/.test(o.name))o.color='#b27e50';
   if(o.group==='wall'){
     const [x,y]=o.min||o.vertices[0];
     if(y>3.32&&x>=-3.61)o.color='#4d4740';
   }
 }
 socket('Z-PO','PO','Napájení osvětlení za skříní',[-2.53,-.17,.35]);
 box('LED skříně',[-4.68,-.71,2.1],[-2.25,-.69,2.13],'#ffe7ac');
 // Hall side of the bathroom partition, below the smart mirror.
 const lamp=m.hallLight={xyz:[1.181,-1,.18],length:.5,control:'Soumrakové čidlo'};
 const [lx,ly,lz]=lamp.xyz,half=lamp.length/2;
 box('Chodba · profil LED',[lx+.005,ly-half-.005,lz-.016],[1.205,ly+half+.005,lz+.016],ink);
 box('Chodba · difuzor',[lx,ly-half,lz-.009],[lx+.005,ly+half,lz+.009],ivory);
 s.points.push({id:'L-CH',room:'CH',kind:'light',label:'Oranžová lišta pod zrcadlem · soumrakové čidlo',
   xyz:lamp.xyz,control:lamp.control,count:1,circuit:'',status:'návrh',note:'Za tmy zapnout, za světla vypnout.'});
 const mirror=m.boxes.find(o=>o.name==='D07 zrcadlo chodba');
 mirror.name='Chodba · chytré zrcadlo';mirror.color='#93adb3';
 for(const y of [-1.29,-.73])box('LED zrcadla',[1.178,y,.3],[1.19,y+.018,1.98],'#fff4d4');
 box('Displej',[1.175,-1.24,1.68],[1.18,-.97,1.83],ink);
 for(let i=0;i<3;i++)box('Widget',[1.17,-1.21,1.71+i*.034],[1.175,-1.05+i*.02,1.72+i*.034],ivory);
 socket('Z-CH','CH','Chytré zrcadlo',[1.198,-1,1.46]);
 // Bed faces the entry, with fitted cupboards on each side of the door.
 const rotateBed=([x,y,z])=>[4.51-(y+1.7)*.94,x-6.75,z];
 for(const o of m.meshes.filter(o=>o.name.includes('5BF')))o.vertices=o.vertices.map(rotateBed);
 for(const o of m.boxes.filter(o=>/5BF|^Loznice (velky|obraz)/.test(o.name))){
   const a=rotateBed(o.min),b=rotateBed(o.max);
   if(o.name.startsWith('Loznice'))o.group='bed_art';
   o.min=[b[0],a[1],a[2]];o.max=[a[0],b[1],b[2]];
 }
 m.boxes=m.boxes.filter(o=>!/68C|68D|^DV3 (?!zaruben)/.test(o.name));
 for(const x of [3.18,5.43])box('Noční stolek',[x,-3.59,.08],[x+.4,-3.17,.54],ink);
 for(const [id,x,z] of [['L17',3.38,1.1],['L18',5.63,1.1],['Z23',3.38,.65],['Z24',5.63,.65],['S11',3.48,.8],['S12',5.53,.8]]){
   const left=x<4;
   move(id,(id[0]==='L'?'Čtení':id[0]==='Z'?'Noční stolek':'Vypínač u postele')+(left?' vlevo':' vpravo'),[x,-3.55,z]);
 }
 move('L15','LED nad čelem',[4.51,-3.52,2.44]);
 const strip=m.boxes.find(o=>o.name.startsWith('L15 '));
 strip.min=[3.335,-3.54,2.428];strip.max=[5.685,-3.50,2.452];
 move('S05','Ložnice · hlavní světlo',[3.715,-.17,1.1]);
 move('S17','Roleta ložnice',[3.715,-.17,.96]);
 // One narrow front, two wide leaves and a continuous row bridging the entry.
 const graphite='#575650';
 for(const [x,X,count] of [[3.15,3.67,1],[4.63,5.86,2]]){
   box('Vestavba · záda',[x,-.18,.02],[count===2?5.68:X,-.15,2.045],graphite);
   // Leave the heating riser accessible behind the window-side unit.
   const back=count===2?-.415:-.18;
   if(count===2)box('Kryt stoupačky',[5.68,back,.02],[X,-.4,2.46],graphite);
   for(const z of [.03,.48,.93,1.38,1.83,2.015]){
     box('Police',[x+.02,-.715,z],[count===2?5.68:X-.02,-.18,z+.03],oak);
     if(count===2)box('Police u stoupačky',[5.68,-.715,z],[X-.02,back,z+.03],oak);
   }
   for(let i=0;i<count;i++){
     const w=(X-x)/count,l=x+i*w;
     box('Vestavba · bok',[l,-.72,.02],[l+.018,-.18,2.045],graphite);
     box('Otočné dveře',[l+.005,-.74,.03],[l+w-.005,-.72,2.044],graphite,'r18_door');
     box('Stín spáry',[l,-.727,.03],[l+.005,-.722,2.044],'#272724','r18_door');
     const h=l+(i%2?.052:w-.076);
     box('Knopka šatní skříně',[h,-.77,1.04],[h+.024,-.74,1.064],'#aca48e','r18_door');
   }
   box('Vestavba · bok',[X-.018,-.72,.02],[X,back,2.045],graphite);
 }
 box('Vodorovná spára',[3.15,-.735,2.044],[5.86,-.72,2.052],'#282824','r18_door');
 box('Most nad dveřmi',[3.15,-.72,2.05],[5.86,-.415,2.075],graphite);
 box('Most · zadní část',[3.15,-.415,2.05],[5.68,-.15,2.075],graphite);
 box('Vestavba · horní deska',[3.15,-.72,2.46],[5.86,-.415,2.48],graphite);
 box('Vestavba · zadní deska',[3.15,-.415,2.46],[4.18,-.15,2.48],graphite);
 box('Vestavba · zadní deska',[4.36,-.415,2.46],[5.68,-.15,2.48],graphite);
 for(let i=0;i<3;i++){
   const x=3.15+i*.903;
   box('Vestavba · příčka',[x,-.72,2.075],[x+.018,-.15,2.46],graphite);
   box('Stín spáry',[x,-.727,2.052],[x+.005,-.722,2.478],'#272724','r18_door');
   box('Vestavba · horní čelo',[x+.003,-.74,2.052],[x+.9,-.72,2.478],graphite,'r18_door');
   const h=x+(i===0?.8:i===1?.08:.4);
   box('Horní knopka',[h,-.766,2.14],[h+.024,-.74,2.164],'#aca48e','r18_door');
 }
 box('Vestavba · bočnice',[5.842,-.72,2.075],[5.86,-.415,2.46],graphite);
 const door=m.doors.items.find(o=>o.id==='DV3');
 Object.assign(door,{type:'hinged',hinge:[4.526,-.14],angle:90,leaf_width_m:.745,status:'Otočné do ložnice'});
 delete door.slide;
 function leaf(name,min,max,color){
   box('DV3 '+name,min,max,color,'door_leaf');
   m.boxes.at(-1).door_id='DV3';
 }
 leaf('otočné křídlo',[3.781,-.16,.01],[4.526,-.12,1.945],oak);
 for(const y of [-.21,-.12])leaf('klika',[3.82,y,1],[3.94,y+.05,1.025],ink);
 // Storage only on the glazed loggia.
 box('Koda 2 · stolek',[-4.82,2.62,.82],[-4.06,3.4,.86],oak);
 for(const x of [-4.8,-4.12])for(const y of [2.64,3.34])box('Noha',[x,y,0],[x+.04,y+.04,.82],ink);
 for(const x of [-4.68,-4.24])box('Koda 2 · podpěra',[x,2.8,.86],[x+.04,3.2,.99],ink);
 box('Ooni Koda 2',[-4.72,2.69,.99],[-4.16,3.33,1.17],'#626563');
 box('Koda 2 · kryt',[-4.68,2.71,1.17],[-4.2,3.31,1.21],ink);
 box('Koda 2 · otvor',[-4.69,2.68,1.01],[-4.19,2.69,1.14],'#191918');
 box('Kámen',[-4.67,2.66,1.01],[-4.21,2.69,1.03],ivory);
 m.wall_ac_units={};
 m.climate_routes=[];
 m.blinds.control='electric';
 return m;
};