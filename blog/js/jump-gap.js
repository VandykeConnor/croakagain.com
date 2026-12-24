/*===================================================================================================
    ---JUMP GAP DEMO---
=====================================================================================================
    The second level design post's demo: a gap, a landing height and a set of moves the reader can change.
===================================================================================================*/

const LIM={walk:'a new frog',walkdash:'a frog with Dash',run:'a frog that can run'};
const lab={gap:320,rise:0,mode:'walk'};
const labLevel=()=>{const dash=lab.mode.endsWith('dash'),run=lab.mode.startsWith('run'),L0=run?620:380,y=520,r=lab.rise,w=L0+lab.gap+900;
 return {w:Math.max(1280,w),h:720,run,dash,autodash:dash,start:[L0-(run?520:300),y],goal:[L0+lab.gap+320,y-r],solids:[[0,y,L0,300],[L0,690,lab.gap,60],[L0+lab.gap,y-r,w-L0-lab.gap,400]],spikes:[[L0,658,lab.gap]],bot:[{x:L0+(run?14:18),j:10}]}};
const labSt=new Stage($('lab'),labLevel,{trace:true,under(c,s){const g=lab.gap,x0=run0(),y=596;c.strokeStyle='#ffc825';c.lineWidth=4;c.beginPath();c.moveTo(x0+4,y);c.lineTo(x0+g-4,y);c.moveTo(x0+4,y-12);c.lineTo(x0+4,y+12);c.moveTo(x0+g-4,y-12);c.lineTo(x0+g-4,y+12);c.stroke();if(g>=128){c.font='700 22px "Inter",sans-serif';c.textAlign='center';const t=(g/64)+(g>=320?' tiles':'');const w=c.measureText(t).width;c.fillStyle='#0e071b';c.fillRect(x0+g/2-w/2-10,y-20,w+20,38);c.fillStyle='#ffc825';c.fillText(t,x0+g/2,y+11);c.textAlign='left'}}});
function run0(){return lab.mode.startsWith('run')?620:380}
const labUp=()=>{$('gapv').textContent=`${lab.gap/64} tiles (${lab.gap} px)`;$('risev').textContent=lab.rise==0?'level':`${Math.abs(lab.rise/64)} tile${Math.abs(lab.rise)==64?'':'s'} ${lab.rise>0?'higher':'lower'}`;
 let max=0;for(let g=32;g<900;g+=8)if(tryJump(g,lab.rise,lab.mode))max=g;const ok=tryJump(lab.gap,lab.rise,lab.mode),plain=lab.mode=='walk',build=lab.rise>=128?192:256;
 let cls,h,t;const mt=(max/64).toFixed(1);
 if(!ok){cls='no';h='Out of reach';t=lab.gap<448&&plain?`The limit here is about ${mt} tiles, so this gap looks makeable and is not. That is the worst kind. Shrink it, or widen it to 7 tiles so nobody tries.`:`The limit here is about ${mt} tiles. At this width it is plainly out of reach, which is fine for a gated route with a marker.`}
 else if(!plain&&lab.gap>256){cls='mid';h='Only with the unlock';t=`${LIM[lab.mode][0].toUpperCase()+LIM[lab.mode].slice(1)} clears up to about ${mt} tiles. A new frog cannot, so this belongs on an optional route${lab.gap<448?', and it should be at least 7 tiles so nobody tries it early':' with a gate marker'}.`}
 else if(lab.gap<=build){cls='yes';h='Build it';t=`The limit here is about ${mt} tiles, so there is room for a late or short jump.`}
 else{cls='mid';h='Looks like a guess';t=`It can be done, but the limit is about ${mt} tiles. Players cannot tell if they are meant to try. Bring it down to ${build/64}.`}
 $('labv').className='verdict '+cls;$('labv').innerHTML=`<b>${h}.</b> ${t}`;labSt.load()};
$('gap').oninput=e=>{lab.gap=+e.target.value;labUp()};$('rise').oninput=e=>{lab.rise=+e.target.value;labUp()};$('mode').onchange=e=>{lab.mode=e.target.value;labUp()};labUp();$('labgo').onclick=()=>{labSt.off=false;labSt.load()};$('labgo').hidden=!REDUCE;
const GAPS=[['1',5,'y'],['2',3,'y'],['3',35,'y'],['4',26,'y'],['4½ to 5',3,'m'],['7 or more',4,'h']];
$('gaps').innerHTML=GAPS.map(g=>`<div class="b ${g[2]}"><i style="height:${g[1]/35*100}%"><span>${g[1]}</span></i><em>${g[0]}</em></div>`).join('');

requestAnimationFrame(frame);
