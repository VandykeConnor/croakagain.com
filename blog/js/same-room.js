/*===================================================================================================
    ---SAME ROOM DEMO---
=====================================================================================================
    The first level design post's demo: one room with six mistakes, and the same room fixed.
===================================================================================================*/

const HERO={
 bad:()=>({w:4000,h:1400,start:[110,560],goal:[3860,1200],
  solids:[[0,560,900,900],[900,700,320,700],[1220,560,1260,900],[2480,1200,1520,200]],
  spikes:[[900,668,320],[1430,528,64],[1620,528,64],[1810,528,64],[2000,528,64],[2190,528,64],[2560,1168,320]],
  props:[[820,560]],
  enemies:[{k:'crawler',x:400,y:560,r:90,v:2},{k:'spitter',x:3420,y:1200},{k:'puffcap',x:3560,y:1200,r:60},{k:'flyer',x:3680,y:1120,r:80,fly:1},{k:'crawler',x:3760,y:1200,r:60}],
  pins:[[400,410],[890,430],[1060,540],[1810,410],[2600,1060],[3600,1000]],
  bot:[{x:250,w:30,f:[620,560]},{x:880,j:10,f:[1330,560]},{x:1375,j:7},{x:1568,j:7},{x:1758,j:7},{x:1950,j:1,f:[2300,560]},{x:2450,j:0,f:[2990,1200]},{x:3300,s:1,f:[3800,1200]}]}),
 good:()=>({ok:1,w:4400,h:1400,start:[110,560],goal:[4180,1200],
  solids:[[0,560,900,900],[900,700,256,700],[1156,560,1444,900],[1780,496,250,64],[2600,1200,1800,200]],
  ledges:[[2660,752,190],[2880,944,190],[3080,1088,160]],
  spikes:[[900,668,256],[1400,528,64],[1600,528,64],[2180,528,64],[2380,528,64],[2600,1168,320]],
  props:[[560,560]],
  enemies:[{k:'crawler',x:720,y:560,r:60},{k:'spitter',x:3540,y:1200},{k:'crawler',x:3800,y:1200,r:70}],
  pins:[[250,410],[860,400],[1028,540],[1905,350],[2790,620],[4000,1000]],
  bot:[{x:600,s:1},{x:870,j:10},{x:1345,j:7},{x:1545,j:7},{x:1722,j:9},{x:2125,j:7},{x:2325,j:7},{x:2575,j:3},{x:2830,j:3},{x:3040,j:2},{x:3445,s:1},{x:3690,s:1}]})};
const HPINS={bad:['An enemy three tiles from the door, before you can look around','A bush covers the edge you jump from','A 5-tile gap: the frog can only just make it, so it looks like a guess','Five spikes in a row with nowhere to stop','A drop into spikes that are off screen','Three kinds of enemy, four bodies, crowding the exit'],
 good:['Clear ground first, then one enemy you can see coming','The edge is bare, so the jump starts where it looks like it does','A 4-tile gap: clearly makeable, with room to spare','Two spikes, a thick safe block to stand on, then two more','Steps lead down, and the spikes show before you commit','Two kinds with different jobs, and clear ground by the exit']};

let hv='bad';const heroSt=new Stage($('hero'),()=>HERO[hv](),{vh:620,ondeath:n=>$('hdeaths').textContent=n});bar(heroSt,'herobar');
const hero=v=>{hv=v;$('hbad').setAttribute('aria-pressed',v=='bad');$('hgood').setAttribute('aria-pressed',v=='good');$('hdeaths').textContent=0;
 $('hpins').innerHTML=HPINS[v].map((t,i)=>`<li><button data-i="${i}"><b class="${v}">${i+1}</b><span>${t}</span></button></li>`).join('');if(heroSt.play)heroSt.load();else heroSt.watch()};
$('hbad').onclick=()=>hero('bad');$('hgood').onclick=()=>hero('good');
const JMP={bad:[[150,560],[620,560],[620,560],[1290,560],[2300,560],[3120,1200]],good:[[150,560],[640,560],[640,560],[1240,560],[2520,560],[3400,1200]]};
$('hpins').onclick=e=>{const b=e.target.closest('button');if(!b)return;heroSt.off=false;heroSt.near(JMP[hv][b.dataset.i])};
if(REDUCE)heroSt.off=true;hero('bad');if(REDUCE)heroSt.off=true;

requestAnimationFrame(frame);
