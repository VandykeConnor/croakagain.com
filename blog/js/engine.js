/*===================================================================================================
    ---DEMO ENGINE CONSTANTS AND FUNCTIONS---
=====================================================================================================
    The playable demos in the dev blog: a small copy of the frog's real movement, the scenery and a stage
    that runs one little level on a canvas. Each post loads this first, then its own script.
===================================================================================================*/

/*===================================================================================================
    #region -Sprites And Loop-
=====================================================================================================
    The sprite strips, the movement numbers and the 60 frames a second loop.
===================================================================================================*/

// Every Sprite Strip: frame size, frame count, origin, speed and file.
const S={
  idle:{"w": 96, "h": 96, "n": 6, "ox": 48, "oy": 96, "f": 8.0, "u": "/blog/img/idle.png"},
  run:{"w": 96, "h": 96, "n": 8, "ox": 48, "oy": 96, "f": 14.0, "u": "/blog/img/run.png"},
  jump:{"w": 96, "h": 96, "n": 2, "ox": 48, "oy": 96, "f": 10.0, "u": "/blog/img/jump.png"},
  fall:{"w": 96, "h": 96, "n": 3, "ox": 48, "oy": 96, "f": 10.0, "u": "/blog/img/fall.png"},
  hurt:{"w": 96, "h": 96, "n": 3, "ox": 48, "oy": 96, "f": 12.0, "u": "/blog/img/hurt.png"},
  slash:{"w": 144, "h": 128, "n": 7, "ox": 48, "oy": 112, "f": 24.0, "u": "/blog/img/slash.png"},
  e_crawler:{"w": 82, "h": 66, "n": 4, "ox": 40, "oy": 66, "f": 8.0, "u": "/blog/img/e_crawler.png"},
  e_flyer:{"w": 80, "h": 76, "n": 4, "ox": 40, "oy": 42, "f": 12.0, "u": "/blog/img/e_flyer.png"},
  e_puffcap:{"w": 62, "h": 66, "n": 4, "ox": 32, "oy": 66, "f": 6.0, "u": "/blog/img/e_puffcap.png"},
  e_spitter:{"w": 88, "h": 92, "n": 4, "ox": 44, "oy": 92, "f": 6.0, "u": "/blog/img/e_spitter.png"},
};
const IM={};for(const k in S){const i=new Image();i.src=S[k].u;IM[k]=i}
const REDUCE=matchMedia('(prefers-reduced-motion: reduce)').matches;
const G=.8,FALL=20,JUMP=12,HOLD=10,WALK=6,RUN=10,DASH=15,DASHT=12,COY=8,HW=24,FH=64;
const $=id=>document.getElementById(id);
const hit=(a,b,c,d,r)=>a<r[0]+r[2]&&c>r[0]&&b<r[1]+r[3]&&d>r[1];
function spr(c,k,fr,x,y,flip,sc=1){const s=S[k],im=IM[k];if(!im.complete)return;c.save();c.translate(Math.round(x),Math.round(y));c.scale(flip?-sc:sc,sc);c.drawImage(im,(Math.floor(fr)%s.n)*s.w,0,s.w,s.h,-s.ox,-s.oy,s.w,s.h);c.restore()}
const sees=new Map(),io=new IntersectionObserver(es=>es.forEach(e=>{const s=sees.get(e.target);if(s)s.vis=e.isIntersecting}),{rootMargin:'80px'});
const loops=[];let acc=0,last=0;
function frame(t){const d=Math.min(60,t-last);last=t;acc+=d;let n=0;while(acc>=1000/60&&n<4){acc-=1000/60;n++;for(const s of loops)if(s.vis&&!s.off)s.step()}if(n==4)acc=0;for(const s of loops)if(s.vis)s.draw();requestAnimationFrame(frame)}
function crisp(c){c.imageSmoothingEnabled=false}

/*===================================================================================================
    #endregion
===================================================================================================*/

/*===================================================================================================
    #region -Scenery-
=====================================================================================================
    Everything in the background, drawn by code.
===================================================================================================*/

// Scenery, all drawn here
function block(c,x,y,w,h,pal=['#2a2f4e','#1a1932','#33984b','#1e6f50']){c.fillStyle=pal[0];c.fillRect(x,y,w,h);c.fillStyle=pal[1];
 for(let r=0,yy=y+24;yy<y+h;yy+=32,r++){c.fillRect(x,yy,w,3);for(let xx=x+(r%2?32:0);xx<x+w;xx+=64)c.fillRect(xx,yy,3,Math.min(32,y+h-yy))}
 c.fillStyle='#424c6e';c.fillRect(x,y,3,h);c.fillStyle=pal[1];c.fillRect(x+w-3,y,3,h);
 c.fillStyle=pal[3];c.fillRect(x,y,w,12);c.fillStyle=pal[2];c.fillRect(x,y,w,6);for(let xx=x+10;xx<x+w-8;xx+=26)c.fillRect(xx,y+6,8,6+(xx*7%5))}
function plank(c,x,y,w,shake=0,crumb=false){x+=shake;c.fillStyle='#5d2c28';c.fillRect(x,y,w,16);c.fillStyle=crumb?'#92a1b9':'#bf6f4a';c.fillRect(x,y,w,6);c.fillStyle='#391f21';for(let i=32;i<w;i+=32)c.fillRect(x+i,y+2,2,12);if(crumb){c.fillStyle='#1c121c';for(let i=12;i<w;i+=40){c.fillRect(x+i,y+2,3,6);c.fillRect(x+i+3,y+7,3,7)}}}
function spikes(c,x,y,w){for(let i=0;i<w;i+=16){c.fillStyle='#0e071b';c.beginPath();c.moveTo(x+i-1,y+32);c.lineTo(x+i+8,y-3);c.lineTo(x+i+17,y+32);c.fill();c.fillStyle='#c7cfdd';c.beginPath();c.moveTo(x+i+1,y+32);c.lineTo(x+i+8,y+2);c.lineTo(x+i+9,y+32);c.fill();c.fillStyle='#657392';c.beginPath();c.moveTo(x+i+8,y+32);c.lineTo(x+i+8,y+2);c.lineTo(x+i+15,y+32);c.fill()}}
function bush(c,x,y){c.fillStyle='#134c4c';[[0,-18,34],[36,-30,40],[74,-16,32],[104,-24,28]].forEach(b=>{c.beginPath();c.arc(x+b[0],y+b[1],b[2],0,7);c.fill()});c.fillStyle='#1e6f50';[[4,-26,22],[38,-42,26],[76,-24,20],[104,-32,17]].forEach(b=>{c.beginPath();c.arc(x+b[0],y+b[1],b[2],0,7);c.fill()})}
function door(c,x,y){c.fillStyle='#391f21';c.fillRect(x-40,y-136,80,136);c.fillStyle='#ffc825';c.fillRect(x-32,y-128,64,128);c.fillStyle='#ffeb57';c.fillRect(x-20,y-116,40,116);c.fillStyle='#5d2c28';c.fillRect(x-40,y-140,80,10)}
function chest(c,x,y){c.fillStyle='#5d2c28';c.fillRect(x-32,y-40,64,40);c.fillStyle='#8a4836';c.fillRect(x-32,y-40,64,16);c.fillStyle='#ffc825';c.fillRect(x-32,y-26,64,5);c.fillRect(x-7,y-30,14,16);c.fillStyle='#ffeb57';for(let i=0;i<5;i++)c.fillRect(x-26+i*13,y-58-(i%2)*10,5,5)}
function wall(c,w,h,cx,cy){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0c2e44');g.addColorStop(1,'#03193f');c.fillStyle=g;c.fillRect(0,0,w,h);
 c.fillStyle='#0b2340';for(let i=-1;i<w/260+2;i++){const x=i*260-((cx*.3)%260),y=120-cy*.12;c.fillRect(x,y,60,h+400);c.beginPath();c.arc(x+160,y+130,100,Math.PI,0);c.lineTo(x+260,y+130);c.lineTo(x+260,y-20);c.lineTo(x+60,y-20);c.lineTo(x+60,y+130);c.fill()}
 for(let i=-1;i<w/340+2;i++){const x=i*340+120-((cx*.55)%340),y=h-150-cy*.3+((i*37)%60);c.fillStyle='#00396d';c.fillRect(x-5,y,10,500);c.beginPath();c.arc(x,y,30,Math.PI,0);c.fill();c.fillStyle='#0069aa';c.fillRect(x-14,y-20,8,6);c.fillRect(x+6,y-14,7,5)}}

/*===================================================================================================
    #endregion
===================================================================================================*/

/*===================================================================================================
    #region -Stage-
=====================================================================================================
    One level on one canvas. It plays itself (Watch) or takes the reader's controls (Play).
===================================================================================================*/

class Stage{
 constructor(cv,make,o={}){this.cv=cv;this.o=o;this.vw=o.vw||1280;this.vh=o.vh||720;cv.width=this.vw;cv.height=this.vh;this.c=cv.getContext('2d');this.make=make;this.k={};this.play=false;this.vis=false;this.off=REDUCE;sees.set(cv,this);io.observe(cv);loops.push(this);this.load();
  cv.tabIndex=0;const map={ArrowLeft:'l',a:'l',ArrowRight:'r',d:'r',' ':'j',z:'j',ArrowUp:'j',w:'j',x:'s',k:'s',Shift:'d'};
  cv.addEventListener('keydown',e=>{const m=map[e.key]||map[e.key.toLowerCase?.()];if(!m)return;e.preventDefault();this.take();if(!e.repeat)this.press(m)});
  cv.addEventListener('keyup',e=>{const m=map[e.key]||map[e.key.toLowerCase?.()];if(m)this.k[m]=false});cv.addEventListener('blur',()=>this.k={});cv.addEventListener('pointerdown',()=>cv.focus({preventScroll:true}))}
 press(m){this.k[m]=true;if(m=='j')this.jb=6;if(m=='s'&&this.slT<=0)this.slT=18}
 take(){if(!this.play){this.play=true;this.off=false;this.load(1);this.o.onmode?.(true)}}
 watch(){this.play=false;this.off=false;this.k={};this.load();this.o.onmode?.(false)}
 load(keep){this.L=this.make();const L=this.L;L.crumble=(L.crumble||[]).map(r=>({r,t:0,g:0}));for(const n of['solids','ledges','spikes','props','pins','enemies','chests'])L[n]=L[n]||[];L.enemies=L.enemies.map(e=>({...e,x0:e.x,dir:-1,t:0}));
  this.deaths=0;this.parts=[];this.trace=[];this.ai=0;this.won=0;this.spawn(L.start[0],L.start[1]);this.cx=this.cy=0;this.cam(1)}
 spawn(x,y){Object.assign(this,{x,y,vx:0,vy:0,g:false,co:0,jb:0,hold:0,cut:false,f:1,hu:0,slT:0,an:0,wt:0,dT:0,dU:0,air:0,safe:[x,y]});const b=this.L.bot||[];if(!this.play){this.ai=0;while(this.ai<b.length&&b[this.ai].x<x-1)this.ai++}}
 near(x){this.play=this.play;this.spawn(x[0],x[1]);this.cam(1)}
 solidsAt(a,b,c,d){return this.L.solids.find(r=>hit(a,b,c,d,r))}
 hurt(){if(this.hu)return;this.hu=34;this.deaths++;this.o.ondeath?.(this.deaths)}
 step(){const L=this.L;L.t=(L.t||0)+1;this.an++;
  for(const q of L.crumble){if(q.g>0){q.g--}else if(q.t>0){q.t++;if(q.t>40){q.t=0;q.g=150}}}
  for(const e of L.enemies){if(e.dead)continue;e.t++;if(e.r){e.x+=e.dir*(e.v||1.4);if(Math.abs(e.x-e.x0)>e.r)e.dir=e.x>e.x0?-1:1}}
  this.parts=this.parts.filter(p=>--p.l>0);for(const p of this.parts){p.x+=p.vx;p.y+=p.vy;p.vy+=.4}
  if(this.hu){if(--this.hu==0){const b=L.bot||[],a=b[this.ai-1]||b[0];if(!this.play&&a&&a.f){const i=this.ai;this.spawn(a.f[0],a.f[1]);this.ai=i}else this.spawn(...this.safe)}this.cam();return}
  if(this.won){if(++this.won>70)this.load();this.cam();return}
  let dir,jh;
  if(this.play){dir=(this.k.r?1:0)-(this.k.l?1:0);jh=!!this.k.j}
  else{dir=1;const a=(L.bot||[])[this.ai];if(this.wt>0){this.wt--;dir=0}
   else if(a&&this.x>=a.x&&(this.g||a.a)){this.ai++;if(a.w){this.wt=a.w;dir=0}if(a.j){this.jb=3;this.bh=a.j}if(a.s)this.slT=18;if(a.stop)this.stopd=a.stop}
   if(this.stopd>0){this.stopd--;dir=0}
   if(this.bh>0){jh=true;this.bh--}else jh=false;
   if(L.autodash&&!this.g&&this.vy>=0&&!this.dU)this.k.d=true}
  const sp=L.run?RUN:WALK;
  if(dir)this.f=dir;this.vx=dir*sp;
  if(this.g)this.co=COY,this.dU=0;else this.co--;
  if(this.jb>0){this.jb--;if(this.co>0){this.jb=0;this.co=0;this.hold=HOLD;this.cut=false;this.g=false;this.vy=0;this.dust(this.x,this.y,5)}}
  if(this.k.d&&L.dash&&!this.dU&&!this.g){this.dU=1;this.dT=DASHT}this.k.d=false;
  if(this.dT>0){this.dT--;this.vx=this.f*DASH;this.vy=0;this.hold=0}
  else{this.vy=Math.min(this.vy+G,FALL);if(this.hold>0){if(jh){this.vy=-JUMP;this.hold--}else{this.hold=0;if(this.vy<0)this.vy*=.35}}}
  this.air=this.g?0:this.air+1;
  let nx=this.x+this.vx;const w=this.solidsAt(nx-HW,this.y-FH,nx+HW,this.y);if(w)nx=this.vx>0?w[0]-HW:this.vx<0?w[0]+w[2]+HW:this.x;this.x=Math.max(HW,Math.min(L.w-HW,nx));
  let ny=this.y+this.vy;const was=this.g;this.g=false;const v=this.solidsAt(this.x-HW,ny-FH,this.x+HW,ny);
  if(v){if(this.vy>=0){ny=v[1];this.g=true}else ny=v[1]+v[3]+FH;this.vy=0;this.hold=0}
  if(this.vy>=0&&!this.g){for(const r of L.ledges)if(this.y<=r[1]&&ny>=r[1]&&this.x+HW>r[0]&&this.x-HW<r[0]+r[2]){ny=r[1];this.g=true}
   for(const q of L.crumble){const r=q.r;if(!q.g&&this.y<=r[1]&&ny>=r[1]&&this.x+HW>r[0]&&this.x-HW<r[0]+r[2]){ny=r[1];this.g=true;if(!q.t)q.t=1}}if(this.g)this.vy=0}
  this.y=ny;if(this.g&&!was)this.dust(this.x,this.y,4);
  if(!this.g&&L.t%2==0&&this.o.trace)this.trace.push([this.x,this.y-FH/2]);if(this.trace.length>120)this.trace.shift();
  if(this.g){const s=L.solids.find(r=>this.y==r[1]&&this.x-60>r[0]&&this.x+60<r[0]+r[2]);if(s&&!L.spikes.some(p=>Math.abs(p[0]+p[2]/2-this.x)<p[2]/2+70&&Math.abs(p[1]+32-this.y)<40))this.safe=[this.x,this.y]}
  if(this.slT>0){this.slT--;if(this.slT<14)for(const e of L.enemies)if(!e.dead&&(e.x-this.x)*this.f>-20&&(e.x-this.x)*this.f<112&&Math.abs(e.y-28-(this.y-36))<64){e.dead=1;this.burst(e.x,e.y-28,14)}}
  for(const p of L.spikes)if(hit(this.x-18,this.y-50,this.x+18,this.y,[p[0]+4,p[1]+8,p[2]-8,24]))this.hurt();
  for(const e of L.enemies)if(!e.dead&&Math.abs(e.x-this.x)<44&&Math.abs(e.y-28-(this.y-32))<48)this.hurt();
  if(this.y>L.h+120)this.hurt();
  if(L.goal&&this.x>L.goal[0]-10&&this.g&&Math.abs(this.y-L.goal[1])<20&&!this.won){this.won=1;this.burst(this.x,this.y-50,26)}
  this.cam()}
 dust(x,y,n){for(let i=0;i<n;i++)this.parts.push({x:x-16+Math.random()*32,y:y-3,vx:Math.random()*3-1.5,vy:-Math.random()*2,l:16,c:'#92a1b9',z:5})}
 burst(x,y,n){for(let i=0;i<n;i++){const a=Math.random()*7,s=2+Math.random()*6;this.parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-2,l:20+Math.random()*20,c:['#ffc825','#ed7614','#ffeb57'][i%3],z:7})}}
 cam(now){const L=this.L,z=this.o.fit?1:1,tx=Math.max(0,Math.min(L.w-this.vw,this.x-this.vw*.42)),ty=Math.max(0,Math.min(L.h-this.vh,this.y-this.vh*.62));if(now){this.cx=tx;this.cy=ty}else{this.cx+=(tx-this.cx)*.12;this.cy+=(ty-this.cy)*.12}}
 world(c){const L=this.L;for(const p of L.props)bush(c,p[0],p[1]);if(L.goal&&!L.chest)door(c,L.goal[0],L.goal[1]);if(L.chest)chest(c,L.chest[0],L.chest[1]);
  for(const s of L.spikes)spikes(c,...s);for(const r of L.solids)block(c,...r);for(const r of L.ledges)plank(c,...r);
  for(const q of L.crumble){if(!q.g)plank(c,...q.r,q.t?(q.t%4<2?-3:3):0,true);else if(q.g<45&&q.g%8<4){c.globalAlpha=.5;plank(c,...q.r,0,true);c.globalAlpha=1}else{c.strokeStyle='#657392';c.setLineDash([8,8]);c.lineWidth=2;c.strokeRect(q.r[0],q.r[1],q.r[2],14);c.setLineDash([])}}
  this.o.under?.(c,this);
  for(const p of this.trace){c.fillStyle='#ffc825';c.globalAlpha=.55;c.fillRect(p[0]-3,p[1]-3,6,6)}c.globalAlpha=1;
  for(const e of L.enemies)if(!e.dead){const fy=e.fly?Math.sin(e.t/22)*12:0;spr(c,'e_'+e.k,e.t/8,e.x,e.y+fy-(e.fly?20:0),e.dir<0)}
  let k='idle',fr=this.an/7.5;if(this.hu)k='hurt',fr=(34-this.hu)/8;else if(this.slT>0)k='slash',fr=(18-this.slT)/2.6;else if(!this.g)k=this.vy<0?'jump':'fall',fr=this.an/6;else if(this.vx)k='run',fr=this.an/4.3;
  if(!(this.hu&&this.hu<10))spr(c,k,fr,this.x,this.y,this.f<0);
  for(const p of this.parts){c.fillStyle=p.c;c.globalAlpha=Math.min(1,p.l/12);c.fillRect(p.x,p.y,p.z,p.z)}c.globalAlpha=1;
  L.pins.forEach((p,i)=>pin(c,p[0],p[1],i+1,L.ok))}
 draw(){const c=this.c;crisp(c);wall(c,this.vw,this.vh,this.cx,this.cy);c.save();c.translate(-Math.round(this.cx),-Math.round(this.cy));this.world(c);c.restore();
  if(this.L.view)this.L.view(c,this);
  if(this.off){c.fillStyle='#0e071bcc';c.fillRect(0,0,this.vw,this.vh);c.fillStyle='#ffc825';c.font='700 28px "Inter",sans-serif';c.textAlign='center';c.fillText('PRESS WATCH OR PLAY',this.vw/2,this.vh/2);c.textAlign='left'}}
}
function pin(c,x,y,n,ok){c.fillStyle='#0e071b';c.beginPath();c.arc(x,y,29,0,7);c.fill();c.beginPath();c.moveTo(x-10,y+22);c.lineTo(x,y+48);c.lineTo(x+10,y+22);c.fill();c.fillStyle=ok?'#33984b':'#c42430';c.beginPath();c.arc(x,y,24,0,7);c.fill();c.fillStyle='#fff';c.font='700 24px "Inter",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(n,x+1,y+2);c.textAlign='left';c.textBaseline='alphabetic'}

/*===================================================================================================
    #endregion
===================================================================================================*/

/*===================================================================================================
    #region -Controls And Jump Test-
=====================================================================================================
    The Watch and Play buttons, and a jump run off screen to see if it lands.
===================================================================================================*/

// A Watch / Play Bar With Touch Buttons Under A Stage
function bar(st,id,opts={}){const b=$(id);b.innerHTML=`<button class="w" aria-pressed="true">Watch</button><button class="p" aria-pressed="false">Play</button><span class="pad" hidden><button data-k="l" aria-label="Left">◀</button><button data-k="r" aria-label="Right">▶</button><button data-k="j">Jump</button><button data-k="s">Slash</button></span><small>Keys: arrows, Space to jump, X to slash</small>`;
 const W=b.querySelector('.w'),P=b.querySelector('.p'),pad=b.querySelector('.pad');const m=p=>{W.setAttribute('aria-pressed',!p);P.setAttribute('aria-pressed',p);pad.hidden=!p};const old=st.o.onmode;st.o.onmode=p=>{m(p);old?.(p)};
 W.onclick=()=>st.watch();P.onclick=()=>{st.take();st.cv.focus({preventScroll:true})};
 pad.querySelectorAll('button').forEach(x=>{x.onpointerdown=e=>{e.preventDefault();try{x.setPointerCapture(e.pointerId)}catch{}st.press(x.dataset.k)};x.onpointerup=x.onpointercancel=x.onpointerleave=()=>st.k[x.dataset.k]=false;x.oncontextmenu=e=>e.preventDefault()})}
// Runs One Jump Off Screen And Says If It Lands
function tryJump(gap,rise,mode){let x=0,y=0,vy=0,h=HOLD,t=0,d=0;x=mode=='run'||mode=='rundash'?18:20;const sp=mode.startsWith('run')?RUN:WALK,ds=mode.endsWith('dash');let used=0;
 while(t++<200){let vx=sp;if(ds&&!used&&vy>=0&&h==0){used=1;d=DASHT}if(d>0){d--;vx=DASH;vy=0}else{vy=Math.min(vy+G,FALL);if(h>0){vy=-JUMP;h--}}const oy=y;x+=vx;if(y>-rise&&x+HW>gap)x=gap-HW;y+=vy;
  if(vy>=0&&oy<=-rise&&y>=-rise&&x+HW>gap)return true;if(y>400)return false}return false}

/*===================================================================================================
    #endregion
===================================================================================================*/
