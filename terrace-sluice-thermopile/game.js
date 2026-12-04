const C=document.getElementById('c'),g=C.getContext('2d'),W=960,H=600;
const keys={};let state='menu',lv=0,T=0,L,P,flash='',flashT=0;
const LEVELS=[
{name:'Level 1 - Calm Terrace',time:100,decay:2,fInt:7,fR:45,cs:50,
 embers:[[140,150,70],[820,260,70],[200,400,70]],nodes:[[470,140],[470,420]],
 doors:[[700,150,24,90],[700,440,24,90]],conv:[[300,235,220,50,1,0],[560,330,50,170,0,1]]},
{name:'Level 2 - Monsoon Surge',time:115,decay:3,fInt:3.2,fR:68,cs:95,
 embers:[[110,140,75],[860,120,75],[480,300,75],[150,430,75]],
 nodes:[[300,130],[800,230],[600,420],[300,300]],
 doors:[[610,140,24,90],[880,360,24,90],[420,480,90,24],[180,250,90,24]],
 conv:[[250,200,260,46,1,0],[700,300,46,200,0,1],[330,380,250,46,1,0]]}];
function start(n){lv=n;const d=LEVELS[n];T=0;flash='';
 L={d,time:d.time,acts:0,rev:1,fl:[],ft:2,
  em:d.embers.map(e=>({x:e[0],y:e[1],h:e[2]})),nd:d.nodes.map(e=>({x:e[0],y:e[1],f:0})),
  dr:d.doors.map(e=>({x:e[0],y:e[1],w:e[2],h:e[3],p:0})),
  cv:d.conv.map(e=>({x:e[0],y:e[1],w:e[2],h:e[3],dx:e[4],dy:e[5]})),rain:[...Array(120)].map(()=>[Math.random()*W,Math.random()*H,Math.random()*6+8])};
 P={x:80,y:520,ch:0,hp:100};state='play';}
function say(s){flash=s;flashT=2.2}
addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys[k]=1;
 if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();
 if(k=='r'&&state!='menu')start(lv);
 if(k=='enter')go();
 if(k=='e'&&state=='play')act();});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=0);
C.addEventListener('mousedown',()=>{if(state=='play')keys[' ']=1;else go();});
addEventListener('mouseup',()=>keys[' ']=0);
function go(){if(state=='menu')start(0);else if(state=='win')start(lv+1<LEVELS.length?lv+1:0);else if(state=='lose')start(lv);}
function act(){let n=L.nd.findIndex((n,i)=>Math.hypot(n.x-P.x,n.y-P.y)<50&&L.dr[i].p<100);
 if(n<0)return say('Stand next to a copper thermopile coil!');
 if(P.ch<25)return say('Need 25 charge - harvest an ember first!');
 P.ch-=25;L.nd[n].f=.6;L.dr[n].p=Math.min(100,L.dr[n].p+50);L.acts++;
 if(L.dr[n].p>=100)say('Door powered!');
 if(L.acts%3==0){L.rev*=-1;say('3rd activation: CONVEYORS REVERSED!');}
 if(L.dr.every(d=>d.p>=100)){state='win';}}
const open=d=>d.p>=100;
function hitDoor(x,y){return L.dr.some(d=>!open(d)&&x+12>d.x-d.w/2&&x-12<d.x+d.w/2&&y+12>d.y-d.h/2&&y-12<d.y+d.h/2)}
function update(dt){T+=dt;L.time-=dt;flashT-=dt;const d=L.d;
 let dx=(keys['d']||keys['arrowright']?1:0)-(keys['a']||keys['arrowleft']?1:0),dy=(keys['s']||keys['arrowdown']?1:0)-(keys['w']||keys['arrowup']?1:0);
 const m=Math.hypot(dx,dy)||1;dx=dx/m*165*dt;dy=dy/m*165*dt;
 for(const c of L.cv)if(P.x>c.x&&P.x<c.x+c.w&&P.y>c.y&&P.y<c.y+c.h){dx+=c.dx*L.rev*d.cs*dt;dy+=c.dy*L.rev*d.cs*dt;}
 let nx=Math.max(20,Math.min(W-20,P.x+dx)),ny=Math.max(80,Math.min(H-20,P.y+dy));
 if(!hitDoor(nx,P.y))P.x=nx;if(!hitDoor(P.x,ny))P.y=ny;
 for(const e of L.em)e.h=Math.max(0,e.h-d.decay*dt);
 if(keys[' ']){let e=L.em.find(e=>Math.hypot(e.x-P.x,e.y-P.y)<60&&e.h>0);
  if(e){const a=Math.min(e.h,38*dt,100-P.ch);e.h-=a;P.ch+=a;}}
 for(const n of L.nd)n.f=Math.max(0,n.f-dt);
 L.ft-=dt;if(L.ft<=0){L.ft=d.fInt;const tgt=Math.random()<.6;
  L.fl.push({x:tgt?P.x+(Math.random()-.5)*120:60+Math.random()*840,y:tgt?P.y+(Math.random()-.5)*120:100+Math.random()*480,r:0,max:d.fR,t:0});}
 for(const f of L.fl){f.t+=dt;if(f.t>1.4){const u=f.t-1.4;f.r=u<4?Math.min(f.max,u*f.max*1.2):Math.max(0,f.max-(u-4)*f.max);
  if(Math.hypot(f.x-P.x,f.y-P.y)<f.r+8){P.hp-=(lv?34:22)*dt;}}}
 L.fl=L.fl.filter(f=>f.t<1.4||f.r>0||f.t<5.6);
 if(P.hp<=0||L.time<=0){state='lose';}}
function bar(x,y,w,v,max,col,lab){g.fillStyle='#0008';g.fillRect(x,y,w,16);g.fillStyle=col;g.fillRect(x,y,w*Math.max(0,v)/max,16);g.strokeStyle='#fff';g.strokeRect(x,y,w,16);g.fillStyle='#fff';g.font='bold 12px sans-serif';g.fillText(lab,x+5,y+12);}
function draw(){
 let s=g.createLinearGradient(0,0,0,H);s.addColorStop(0,'#3b4f6b');s.addColorStop(.15,'#6a9a6e');s.addColorStop(1,'#2f7d3a');g.fillStyle=s;g.fillRect(0,0,W,H);
 const cols=['#7fc15a','#5fae4b','#8fd06a','#4f9e45'];
 for(let i=0;i<4;i++){const y=80+i*130;g.fillStyle=cols[i];g.fillRect(0,y,W,130);g.fillStyle='#8a5a34';g.fillRect(0,y+120,W,10);
  g.fillStyle='#3aa0d8aa';g.fillRect(0,y+55,W,18);g.fillStyle='#fff3';for(let x=(T*30+i*40)%80;x<W;x+=80)g.fillRect(x,y+60,30,3);}
 if(!L){return;}
 for(const c of L.cv){g.fillStyle='#37474f';g.fillRect(c.x,c.y,c.w,c.h);g.fillStyle=L.rev>0?'#ffca28':'#ff7043';
  const sp=(T*40)%30,dir=L.rev;
  for(let a=0;a<(c.dx?c.w:c.h);a+=30){const p=((a+sp*dir)%(c.dx?c.w:c.h)+(c.dx?c.w:c.h))%(c.dx?c.w:c.h);g.beginPath();
   if(c.dx){const x=c.x+p,y=c.y+c.h/2,k=c.dx*dir;g.moveTo(x,y-10);g.lineTo(x+10*k,y);g.lineTo(x,y+10);}
   else{const y=c.y+p,x=c.x+c.w/2,k=c.dy*dir;g.moveTo(x-10,y);g.lineTo(x,y+10*k);g.lineTo(x+10,y);}g.lineWidth=3;g.strokeStyle=g.fillStyle;g.stroke();}}
 L.dr.forEach((d,i)=>{const n=L.nd[i];g.strokeStyle=open(d)?'#69f0ae':'#ffb74d88';g.lineWidth=2;g.setLineDash([6,6]);g.beginPath();g.moveTo(n.x,n.y);g.lineTo(d.x,d.y);g.stroke();g.setLineDash([]);});
 for(const e of L.em){const r=14+e.h/6;const gr=g.createRadialGradient(e.x,e.y,2,e.x,e.y,r*2);gr.addColorStop(0,`rgba(255,${120+e.h},40,${.3+e.h/120})`);gr.addColorStop(1,'#0000');
  g.fillStyle=gr;g.beginPath();g.arc(e.x,e.y,r*2,0,7);g.fill();g.fillStyle=e.h>0?`hsl(${10+e.h/2},95%,55%)`:'#555';g.beginPath();g.arc(e.x,e.y,r*.7,0,7);g.fill();
  g.fillStyle='#fff';g.font='11px sans-serif';g.fillText(Math.ceil(e.h)+'°',e.x-10,e.y+r+16);}
 L.nd.forEach((n,i)=>{g.strokeStyle=n.f>0?'#fff':'#e08a3c';g.lineWidth=4;for(let k=0;k<3;k++){g.beginPath();g.arc(n.x,n.y,10+k*7,0,7);g.stroke();}
  g.fillStyle=n.f>0?'#fff':'#b36a2e';g.beginPath();g.arc(n.x,n.y,6,0,7);g.fill();g.fillStyle='#fff';g.font='bold 12px sans-serif';g.fillText('T'+(i+1),n.x-8,n.y-30);});
 for(const d of L.dr){g.fillStyle=open(d)?'#4caf5055':'#a1452e';g.fillRect(d.x-d.w/2,d.y-d.h/2,d.w,d.h);g.strokeStyle='#fff';g.lineWidth=2;g.strokeRect(d.x-d.w/2,d.y-d.h/2,d.w,d.h);
  g.fillStyle='#000a';g.fillRect(d.x-20,d.y-d.h/2-14,40,7);g.fillStyle='#ffee58';g.fillRect(d.x-20,d.y-d.h/2-14,40*d.p/100,7);}
 for(const f of L.fl){if(f.t<1.4){g.strokeStyle=`rgba(255,60,60,${.5+.5*Math.sin(T*18)})`;g.lineWidth=3;g.setLineDash([8,6]);g.beginPath();g.arc(f.x,f.y,f.max*.7,0,7);g.stroke();g.setLineDash([]);g.fillStyle='#fff';g.fillText('!',f.x-3,f.y+4);}
  else if(f.r>0){const gr=g.createRadialGradient(f.x,f.y,0,f.x,f.y,f.r);gr.addColorStop(0,'#1e88e5cc');gr.addColorStop(1,'#4fc3f799');g.fillStyle=gr;g.beginPath();g.arc(f.x,f.y,f.r,0,7);g.fill();g.strokeStyle='#e1f5fe';g.lineWidth=2;g.stroke();}}
 // player
 g.fillStyle='#00000040';g.beginPath();g.ellipse(P.x,P.y+12,13,5,0,0,7);g.fill();
 g.fillStyle='#e8b27a';g.beginPath();g.arc(P.x,P.y,11,0,7);g.fill();
 g.fillStyle='#fdd835';g.beginPath();g.moveTo(P.x-17,P.y-4);g.lineTo(P.x,P.y-20);g.lineTo(P.x+17,P.y-4);g.closePath();g.fill();
 g.fillStyle='#1565c0';g.fillRect(P.x-9,P.y+5,18,8);
 g.fillStyle=`hsl(${20+P.ch},100%,55%)`;g.fillRect(P.x+10,P.y-6,5,Math.max(2,P.ch/6));
 g.strokeStyle='#ffffff77';g.lineWidth=1;for(const r of L.rain){g.beginPath();g.moveTo(r[0],r[1]);g.lineTo(r[0]-3,r[1]+r[2]);g.stroke();r[1]+=r[2]*(lv?1.4:.7);if(r[1]>H){r[1]=-10;r[0]=Math.random()*W}}
 // HUD
 g.fillStyle='#10202bdd';g.fillRect(0,0,W,70);g.fillStyle='#fff';g.font='bold 16px sans-serif';g.fillText(L.d.name,12,22);
 bar(12,32,150,P.ch,100,'#ff9800','HEAT CHARGE');bar(172,32,150,P.hp,100,'#e53935','HEALTH');
 g.fillStyle='#fff';g.font='14px sans-serif';g.fillText('Time: '+Math.max(0,L.time).toFixed(0)+'s',340,44);
 g.fillText('Doors: '+L.dr.filter(open).length+'/'+L.dr.length,420,44);
 g.fillText('Activations: '+L.acts+'  (reverse in '+(3-L.acts%3)+')',510,44);
 g.fillText('Belts: '+(L.rev>0?'NORMAL':'REVERSED'),700,44);
 g.font='12px sans-serif';g.fillStyle='#b0e0ff';g.fillText('Move: WASD/Arrows   Harvest: hold SPACE/mouse near ember   Activate: E near coil   Restart: R',12,64);
 let hint='';if(lv==0&&state=='play'){const open1=L.dr.some(d=>d.p>0);hint=P.ch<25&&!open1?'STEP 1: Stand by a glowing ember and HOLD SPACE to harvest heat.':!open1?'STEP 2: Walk to coil T1 or T2 and press E (twice per door).':'Great! Power every door. Every 3rd activation reverses belts. Dodge the blue floods!';}
 const m=flashT>0?flash:hint;if(m){g.font='bold 18px sans-serif';const w=g.measureText(m).width;g.fillStyle='#000b';g.fillRect(W/2-w/2-10,H-44,w+20,32);g.fillStyle='#fff59d';g.fillText(m,W/2-w/2,H-22);}}
function screen(t1,t2,t3,col){g.fillStyle='#000c';g.fillRect(0,0,W,H);g.textAlign='center';g.fillStyle=col;g.font='bold 48px sans-serif';g.fillText(t1,W/2,200);g.fillStyle='#fff';g.font='20px sans-serif';
 t2.split('\n').forEach((l,i)=>g.fillText(l,W/2,260+i*30));g.fillStyle='#ffee58';g.font='bold 22px sans-serif';g.fillText(t3,W/2,500);g.textAlign='left';}
let last=performance.now();
function loop(n){const dt=Math.min(.05,(n-last)/1000);last=n;
 if(state=='play')update(dt);
 if(state=='menu'){L=null;g.fillStyle='#1b3b2a';g.fillRect(0,0,W,H);draw();
  screen('TERRACE SLUICE THERMOPILE','Harvest heat from cooling embers (hold SPACE / mouse)\nCharge the copper thermopile coils (press E) to power the doors.\nEvery 3rd activation reverses the conveyor belts!\nAvoid the rising monsoon runoff (blue pools).\nMove: WASD / Arrow keys  |  Restart: R','Click or press ENTER to start','#ffb74d');}
 else{draw();if(state=='win')screen(lv+1<LEVELS.length?'LEVEL CLEARED!':'YOU WIN!',lv+1<LEVELS.length?'All doors powered. Next: the monsoon surge!':'Both terraces powered. The harvest is saved!','Click or press ENTER to continue','#69f0ae');
  if(state=='lose')screen('WASHED AWAY!',P.hp<=0?'The runoff overwhelmed you.':'Time ran out.','Click or press ENTER / R to retry','#ef5350');}
 requestAnimationFrame(loop);}
requestAnimationFrame(loop);
