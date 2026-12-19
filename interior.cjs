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
 box('Ostrůvek · dub',[1.27,1.56,.1],[3.63,2.24,.86],oak);
 box('Ostrůvek · kámen',[1.25,1.53,.86],[3.65,2.27,.9],'#a99a84');
 for(let i=0;i<4;i++)for(let j=0;j<3;j++)
   box('Zásuvka',[1.28+i*.59,1.54,.11+j*.25],[1.86+i*.59,1.56,.35+j*.25],oak);
 for(const o of m.meshes){
   if(/^(Cerna varna|Varny kruh)/.test(o.name))
     o.vertices=o.vertices.map(([x,y,z])=>[3.26+y-.915,1.9+3.35-x,z]);
   if(/^(Jidelni stul|Noha stolu|Zidle )/.test(o.name))
     o.vertices=o.vertices.map(([x,y,z])=>[x+1.11,2.858+(y-2.73)*.839,z]);
 }
 for(const o of m.boxes.filter(o=>o.group==='hood')){
   const [x,y,z]=o.min,[X,Y,Z]=o.max;
   o.min=[3.26+y-.91,1.9+3.35-X,z-.1];o.max=[3.26+Y-.91,1.9+3.35-x,Z-.1];
 }
 box('Odsávání v desce',[3.23,1.68,.914],[3.29,2.12,.92],ink,'downdraft');
 for(let i=0;i<14;i++)box('Mřížka',[3.233,1.7+i*.03,.92],[3.287,1.705+i*.03,.923],'#999999','downdraft');
 move('Z03','Ostrůvek · varná deska',[3.26,1.9,.45]);
 move('Z07','Ostrůvek · malé spotřebiče',[1.27,1.88,.74]);
 move('Z05','Rezerva pro stropní digestoř',[3.26,1.9,2.43]);
 move('L02','Světlo u varné desky',[3.86,1.9,2.46]);
 move('L03','Ostrůvek · pracovní světlo',[1.95,1.9,2.46]);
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
 for(const o of m.boxes.filter(o=>o.group==='shutter_curtain'&&o.name.endsWith('lamela 0'))){
   const [x,y]=o.min,Y=o.max[1],bottom=Math.min(...m.boxes.filter(a=>a.name.startsWith(o.name.slice(0,-1))).map(a=>a.min[2]));
   for(const edge of [y,Y])box('Vodicí lišta',[x-.006,edge-.015,bottom],[x+.036,edge+.015,2.1],'#918c83','shutter');
 }
 // High-level service casings, from the office door across the hall.
 for(const [x,y,X,Y] of [[-3.59,.08,4.35,.24],[-3.59,.24,-3.43,.88],[-2.08,-.65,-1.92,.08],[4.19,-.7,4.35,.08],[.3,-2.94,.46,.08],[-.56,-2.94,.3,-2.78],[.46,-2.94,1.65,-2.78],[.46,-1.2,1.65,-1.04]])
   box('Kastlík klimatizace',[x,y,2.3],[X,Y,2.48],'#b4c6bf','ac_soffit');
 // One bed and piano against the oak slat wall, desk facing the window.
 m.boxes=m.boxes.filter(o=>!/^Detsk|^Byt .* (67E|658|67F|685|68A|68B)\b|^Vysoka skrin (u severni|sever)|^Madlo severni/.test(o.name));
 m.meshes=m.meshes.filter(o=>!/^Byt .* (52F|658|67F)\b/.test(o.name));
 for(let j=0;j<57;j++){
   const x=-4.71+j*.061;
   box('Dubová lamela',[x,-3.6,.01],[x+.045,-3.56,2.47],j%3===0?'#97633a':oak,'wall');
 }
 box('Lůžko',[-3.23,-3.56,.04],[-1.24,-2.62,.29],oak);
 box('Matrace',[-3.22,-3.55,.29],[-1.25,-2.63,.47],'#d2ccc0');
 box('Přehoz',[-3.1,-3.54,.47],[-1.37,-2.64,.5],'#999e96');
 for(let i=0;i<3;i++)box('Polštář',[-3.1+i*.58,-3.53,.5],[-2.59+i*.58,-3.32,.81],'#da932c');
 for(const z of [1.32,1.74])box('Police nad postelí',[-2.97,-3.56,z],[-2.19,-3.37,z+.035],ink);
 box('Pianino',[-4.67,-3.55,.09],[-3.31,-3.3,1.06],ink);
 for(const x of [-4.67,-3.36])box('Bočnice',[x,-3.54,0],[x+.05,-3.11,.75],ink);
 box('Klaviatura',[-4.62,-3.32,.69],[-3.36,-3.09,.75],ivory);
 for(let i=0;i<51;i++)if(![2,6].includes(i%7)){
   const x=-4.6+.024*i;
   box('Klávesa',[x,-3.31,.75],[x+.014,-3.18,.78],ink);
 }
 box('Stolička',[-4.23,-2.91,.43],[-3.73,-2.58,.48],ink);
 for(const x of [-4.21,-3.78])for(const y of [-2.9,-2.63])box('Noha',[x,y,0],[x+.032,y+.032,.43],ink);
 box('Pracovní stůl',[-4.67,-2.35,.72],[-4.06,-1.13,.76],ivory);
 for(const x of [-4.54,-4.13])for(const y of [-2.31,-1.2])box('Noha',[x,y,0],[x+.04,y+.04,.72],ivory);
 box('Záda skříně',[-4.7,-.18,.02],[-2.22,-.15,2.47],oak);
 for(let j=0;j<=5;j++){
   const x=-4.7+j*.492;
   box('Bok skříně',[x,-.72,.02],[x+.02,-.18,2.47],ivory);
 }
 for(const z of [.02,.47,1.98,2.44])box('Police skříně',[-4.7,-.72,z],[-2.22,-.18,z+.03],ivory);
 for(let j=0;j<5;j++){
   const x=-4.7+j*.496;
   box('Dveře skříně',[x+.004,-.745,.03],[x+.492,-.72,2.47],ivory,'r18_door');
   box('Knopka',[x+.45,-.77,1],[x+.47,-.745,1.02],brass,'r18_door');
 }
 for(const [id,label,xyz] of [
   ['L12','Pracovní světlo nad stolem',[-4.3,-1.74,2.46]],['L13','Pianino',[-4,-3.51,1.47]],
   ['Z18','Pianino',[-4,-3.57,.32]],['Z19','Pracovní stůl',[-4.69,-1.64,.67]],
   ['Z20','Pianino · rezerva',[-4.69,-3.08,.65]],['D04','Datová rezerva',[-4.69,-1.31,.67]],
   ['D05','Data u stolu',[-4.69,-1.83,.67]]])move(id,label,xyz);
 for(const o of [...m.boxes,...m.meshes]){
   if(/^Zidle .* (sedak|operadlo)/.test(o.name))o.color='#b7b531';
   if(/^Sedacka dil/.test(o.name))o.color='#28564d';
   if(/5BF (prikryvka|polstar)/.test(o.name))o.color='#1b3c2a';
   if(/futon/.test(o.name))o.color='#454443';
   if(/Koupelna kamen|WC seda dlazba/.test(o.name))o.color='#49453f';
   if(o.group==='bath_luxfer')o.color='#739690';
   if(/Svetla pracovni/.test(o.name))o.color='#a99a84';
   if(o.group==='wall'){
     const [x,y]=o.min||o.vertices[0];
     if(y>3.32&&x>=-3.61)o.color='#4d4740';
   }
 }
 socket('Z-PO','PO','Napájení osvětlení za skříní',[-2.53,-.17,.35]);
 box('LED skříně',[-4.68,-.71,2.1],[-2.25,-.69,2.13],'#ffe7ac');
 const mirror=m.boxes.find(o=>o.name==='D07 zrcadlo chodba');
 mirror.name='Chodba · chytré zrcadlo';mirror.color='#93adb3';
 for(const y of [-1.29,-.73])box('LED zrcadla',[1.178,y,.3],[1.19,y+.018,1.98],'#fff4d4');
 box('Displej',[1.175,-1.24,1.68],[1.18,-.97,1.83],ink);
 for(let i=0;i<3;i++)box('Widget',[1.17,-1.21,1.71+i*.034],[1.175,-1.05+i*.02,1.72+i*.034],ivory);
 socket('Z-CH','CH','Chytré zrcadlo',[1.198,-1,1.46]);
 box('Vestavba · záda',[3.15,-3.6,.02],[5.87,-3.57,2.47],oak);
 for(let i=0;i<=6;i++){
   const x=3.15+i*.45;
   box('Vestavba · bok',[x,-3.57,.02],[x+.02,-3.22,2.47],oak);
   if(i===6)break;
   for(let j=0;j<6;j++)box('Police',[x,-3.57,.04+j*.48],[x+.45,-3.22,.06+j*.48],oak);
   box('Otočné dveře',[x+.013,-3.2,.03],[x+.457,-3.18,2.46],ivory,'r18_door');
   const h=x+(i%2?.046:.424);
   box('Úchytka',[h,-3.18,.85],[h+.014,-3.16,1.28],brass,'r18_door');
 }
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