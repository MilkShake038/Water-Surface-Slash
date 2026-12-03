(()=>{'use strict';
/* ---------- Helpers & data ---------- */
const $=i=>document.getElementById(i),M=Math,rnd=Math.random,TAU=M.PI*2;
const TH={
 light:{n:'Default Light',bg:['#f4ecd8','#e3d5b0'],fg:'#1c1c1c',pn:'#faf5e8',tx:'#2b3340',ac:'#3b4a63',a2:'#c0392b',fx:'dust'},
 dark:{n:'Default Dark',bg:['#1a1c22','#0b0c0f'],fg:'#2b2f39',pn:'#1b1e25',tx:'#e8f6ff',ac:'#6fe7ff',a2:'#ffffff',fx:'dust'},
 water:{n:'Water Breathing',bg:['#0c2a42','#051018'],fg:'#06141f',pn:'#0d2a40',tx:'#d4f1ff',ac:'#2ec5ff',a2:'#8ff0ff',fx:'wave'},
 thunder:{n:'Thunder Breathing',bg:['#1d1650','#090719'],fg:'#080620',pn:'#1c1646',tx:'#fff3b0',ac:'#ffd93b',a2:'#fff9c4',fx:'bolt'},
 sun:{n:'Sun Breathing',bg:['#2a1008','#070303'],fg:'#000',pn:'#241210',tx:'#ffd9b0',ac:'#ff5a1f',a2:'#ffb347',fx:'ember'},
 mist:{n:'Mist Breathing',bg:['#253d50','#101b2a'],fg:'#101b29',pn:'#1a2b3b',tx:'#dcecf5',ac:'#a5d8e8',a2:'#e4f5ff',fx:'mist'},
 wist:{n:'Wisteria Breathing',bg:['#251039','#0c0718'],fg:'#10071b',pn:'#241331',tx:'#f1ddff',ac:'#bd83ed',a2:'#ffb2d9',fx:'wisteria'}};
const LAB=['D','E','W','Q','A','Z','S','C']; // index = angle/45
const KEYS={d:0,arrowright:0,e:45,w:90,arrowup:90,q:135,a:180,arrowleft:180,z:225,s:270,arrowdown:270,c:315};
const BL=[
 {id:'azure',n:'Azure Tide Nichirin',p:0,c:'#38b6ff',st:'wave',d:'Rippling blue arcs'},
 {id:'thunder',n:'Thunderbolt Edge',p:350,c:'#ffd93b',st:'bolt',d:'Jagged lightning slashes'},
 {id:'crimson',n:'Crimson Sun Katana',p:500,c:'#ff4d2e',st:'flame',d:'Wide flame arcs'},
 {id:'mist',n:'Mist Nichirin',p:450,c:'#a5d8e8',st:'mist',d:'Pale, drifting mist trails'},
 {id:'wist',n:'Wisteria Nichirin',p:500,c:'#bd83ed',st:'flower',d:'Violet and pink petal trails'},
 {id:'eclipse',n:'Eclipse Demon Slayer',p:900,c:'#ffffff',st:'eclipse',d:'White core, crimson halo'}];
const SK=[
 {id:'oni',n:'Shadow Oni',p:0,c:'#ff4040',d:'The classic horned silhouette'},
 {id:'rui',n:'Rui',p:250,c:'#c52d4b',d:'The pale demon of the spider family'},
 {id:'motherSpider',n:'Mother Spider',p:250,c:'#d99be9',d:'The eerie matriarch of the spider family'},
 {id:'wraith',n:'Hollow Wraith',p:350,c:'#7ee8fa',d:'Hooded phantom with a tattered hem'},
 {id:'lord',n:'Moon Lord',p:600,c:'#ffd24a',d:'Crowned warlord under a crescent halo'}];
const EX=[{
 id:'spark',n:'Trail Spark Aura',p:200,c:'#ffe27a',d:'Sparks follow every slash'},
 {id:'banner',n:'Dojo Banner',p:150,c:'#c0392b',d:'Banners hang at the arena edges'},
 {id:'focus',n:'Focus Charm',p:300,c:'#7ee8fa',d:'+20% reaction window'}];

/* ---------- Persistence & profiles (swap Auth for a backend later) ---------- */
const LS='wss.v1';let db=null;try{db=JSON.parse(localStorage.getItem(LS))}catch(e){}
db=db||{players:{},cur:null,seen:false,set:{theme:null,mute:false,hints:true}};
const mk=n=>({name:n,pin:'',hs:0,streak:0,coins:0,owned:['azure'],blade:'azure',skin:'oni',set:{...db.set}});
const Auth={signIn(n,p){const ex=db.players[n];if(ex)return(!ex.pin||ex.pin===btoa(p))?ex:null;const o=mk(n);o.pin=p?btoa(p):'';return o},signOut(){}};
function migratePlayer(p){p.owned=Array.isArray(p.owned)?p.owned:['azure'];
  if(p.skin==='spider')p.skin='motherSpider';
  if(p.owned.includes('spider')){p.owned=p.owned.filter(id=>id!=='spider');if(!p.owned.includes('motherSpider')){p.owned.push('motherSpider');}}
  return p;}

let P=migratePlayer((db.cur&&db.players[db.cur])||mk('Guest'));
const S={theme:P.set.theme||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'),mute:!!P.set.mute,hints:P.set.hints!==false,vol:{m:1,s:1,u:1,...(P.set.vol||{})}};
function save(){try{P.set={theme:S.theme,mute:S.mute,hints:S.hints,vol:S.vol};db.set={...P.set};if(P.name!=='Guest')db.players[P.name]=P;db.cur=P.name==='Guest'?null:P.name;localStorage.setItem(LS,JSON.stringify(db))}catch(e){}}
const has=id=>P.owned.includes(id),on=id=>has(id)&&!(P.off||[]).includes(id),BLD=()=>BL.find(b=>b.id===P.blade)||BL[0];

/* ---------- Procedural audio ---------- */
let AC;const au=()=>AC||(AC=new(window.AudioContext||window.webkitAudioContext)());
function tone(f,d,ty='sine',v=.12,f2=null,dl=0,c='s'){if(S.mute)return;v*=S.vol.m*S.vol[c];if(v<.0005)return;try{const a=au(),o=a.createOscillator(),g=a.createGain(),t=a.currentTime+dl;o.type=ty;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d)}catch(e){}}
function noise(d,v,fr){if(S.mute)return;v*=S.vol.m*S.vol.s;if(v<.0005)return;try{const a=au(),n=a.sampleRate*d,b=a.createBuffer(1,n,a.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=(rnd()*2-1)*(1-i/n);const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();f.type='bandpass';f.frequency.value=fr;s.buffer=b;g.gain.value=v;s.connect(f).connect(g).connect(a.destination);s.start()}catch(e){}}
const sTense=()=>tone(180,.5,'sawtooth',.04,420),sSlash=()=>noise(.18,.3,4200),
 sCrit=()=>{tone(1200,.25,'sine',.12,null,0,'u');tone(1800,.35,'sine',.1,null,.08,'u')},sCoin=()=>tone(1500,.12,'square',.05,2300,0,'u'),
 sBuy=()=>[523,659,784,1046].forEach((f,i)=>tone(f,.25,'triangle',.12,null,i*.09,'u')),sMiss=()=>tone(140,.35,'sine',.3,40);

/* ---------- Canvas & state ---------- */
const cv=$('cv'),g=cv.getContext('2d');let W=0,H=0,cx=0,cy=0,sz=100,dpr=1;
function resize(){dpr=M.min(2,devicePixelRatio||1);const w=$('wrap');W=w.clientWidth;H=w.clientHeight;cv.width=W*dpr;cv.height=H*dpr;g.setTransform(dpr,0,0,dpr,0,0);cx=W/2;cy=H*.5;sz=M.min(W*.4,H*.28)}
addEventListener('resize',resize);
let cfl=0,rings=[],st='menu',E=null,score,combo,wave,lives,kills,run,hitStop=0,shake=0,tr=[],pt=[],fl=[],sw=null,flash=0,bolt=null,tm=0;
let hurt=0,attack=0,hitReact=0,hitFlash=0;
function reset(){score=0;combo=0;wave=1;lives=6;kills=0;run={maxCombo:0,coins:0,slashes:0,hits:0,miss:0};tr=[];pt=[];fl=[];rings=[];E=null;hurt=0;attack=0;hitReact=0;hitFlash=0}reset();

/* ---------- Gameplay ---------- */
function burst(x,y,n,c,sp=260){for(let i=0;i<n;i++){const a=rnd()*TAU,v=sp*(.3+rnd());pt.push({x,y,vx:M.cos(a)*v,vy:M.sin(a)*v,l:.6,m:.6,c,s:2+rnd()*3})}}
const text=(t,c,dy=0)=>fl.push({x:cx,y:cy-sz*1.05+dy,t:0,s:t,c});
const ring=(c,v=700,x=cx,y=cy)=>rings.push({x,y,r:10,v,l:.5,m:.5,c}); // expanding shockwave

function spawn(){
  const minion=kills>=3&&(kills===3||rnd()<.25);
  const n=minion?1:(wave>=3&&rnd()<.7?2+(rnd()<.4?1:0):1);
  const th=[];
  let last=-1;
 
  for(let i=0;i<n;i++){let a;do{a=(rnd()*8|0)*45}while(a===last);last=a;th.push({a,f:false,el:0,W:0});}
  if(!minion&&wave>=5&&rnd()<.4){th.splice(rnd()*(th.length+1)|0,0,{a:(rnd()*8|0)*45,f:true,el:0,W:0});}
  const base=M.max(.55,1.5-.1*(wave-1))*(on('focus')?1.2:1);

  // Rui's special attack: Silk Split
  const ruiSilk=
    !minion&&
    P.skin==='rui'&&
    wave>=2&&
    rnd()<.22;

  if(ruiSilk){
    const a=(rnd()*8|0)*45;
    const gaps=[45,90,135];
    const b=(a+gaps[rnd()*gaps.length|0])%360;
    th.length=0;
    th.push({a,f:false,el:0,W:base,silk:true},{a:b,f:false,el:0,W:base*.85,silk:true});}
  th.forEach((t,i)=>{t.W=minion?M.max(.55,base*.68):base*(i?.85:1);});

  E={ph:'in',t:0,dur:M.max(.3,(minion?.55:.8)-.05*wave),sx:rnd()<.5?-1:1,th,i:0,hit:0,sp:0,sa:0,minion,ruiSilk};

  // Secret companion
  if(!minion&&wave>=3&&rnd()<.25){
    let a;
    do{a=(rnd()*8|0)*45}while(a===th[0].a);
    E.partner={th:[{a,f:false,el:0,W:M.max(.55,base*.78)}],i:0,hit:0,sp:0,sa:0,minion:false};
    E.partnerFade=0;}
 
  burst(cx+E.sx*W*.5,cy,16,minion?'#91e7bd':TH[S.theme].ac,200);}
function next(){E.i++;if(E.i>=E.th.length){E.sp=0;if(E.hit>0){E.ph='dead';kills++;burst(cx,cy,30,BLD().c,520);ring(BLD().c,500,cx,cy+sz*.9);if(kills%5===0){wave++;const b=5+wave;coin(b);text('WAVE '+wave+'  +'+b+'🪙',TH[S.theme].a2)}}else E.ph='gone'}else sTense()}
function coin(n){P.coins+=n;run.coins+=n;sCoin()}
function hit(t){
  const p=t.el/t.W,crit=p>.6&&p<.95,T=TH[S.theme],bl=BLD();
  combo++;run.maxCombo=M.max(run.maxCombo,combo);
  run.hits++;
  score+=E.minion
    ?(crit?60:40)
    :(crit?200:100)*(1+(combo/5|0));
  coin(E.minion?1:(crit?3:1)+(combo>=5?1:0));
  if(E.minion){score+=25;coin(2);text('CLEAN MINION +25','#91e7bd',42);}
  hitStop=.05;shake=crit?20:11;sSlash();
  hitReact=.26;
  hitFlash=.14;

// Only the finishing slash gets a cut pose
const hasMoreHits = E.th
  .slice(E.i + 1)
  .some(thread => !thread.f);

if(hasMoreHits){
  E.slashPose=null;
  E.slashFlip=false;
}else{
  if(t.a===0||t.a===180){
    E.slashPose='horizontal';
  }else if(t.a===90||t.a===270){
    E.slashPose='vertical';
  }else{
    E.slashPose='diagonal';
  }

  E.slashFlip=t.a===135||t.a===315;
}

// Mirror diagonal cuts for Q and C
E.slashFlip = t.a===135 || t.a===315;

E.slashPoseTime=.32;
  if(crit){sCrit();cfl=.12;ring(T.a2,1100);}ring(bl.c);
  if(combo%5===0){text('COMBO x'+combo+'!',T.a2,-44);
  ring(T.a2,900);}addTrail(t.a,crit);
  burst(cx,cy,crit?40:22,bl.c,crit?420:300);
  text(crit?'CRITICAL!':'Clean',crit?T.a2:T.ac);
  if(t.silk){
  t.hit=true;
  if(E.ruiSilk &&
    E.th.filter(q=>q.silk).every(q=>q.hit)
  ){score+=75;coin(2);text('SILK SEVERED +75','#ffb6cf',42);}}
 
E.hit++;
E.sa=t.a;
next();}
function miss(msg){
  lives=M.max(0,lives-(E&&E.minion?1:2));combo=0;run.miss++;sMiss();shake=14;hurt=.8;attack=.42;
  ring('#e0483a',420);burst(cx,cy,14,'#c0392b',180);text(E&&E.minion?msg+' · ½ HEART':msg,'#e0483a');
  if(lives<=0){over();return}next();
}
function attempt(a){
  if(st!=='play'||!E||E.ph!=='th'||hitStop>0)return;
  const t=E.th[E.i];run.slashes++;
  if(t.f){miss('False Thread!');return}
  const d=M.abs(((a-t.a+540)%360)-180);d<=25?hit(t):miss('Wrong angle');
}
function over(){
  st='over';save();const nb=score>P.hs;if(nb)P.hs=score;P.streak=M.max(P.streak,run.maxCombo);save();
  const acc=run.hits+run.miss?M.round(run.hits/(run.hits+run.miss)*100):0;
  $('oT').innerHTML=[['Score',score+(nb?' 🏆 new best':'')],['Best score',P.hs],['Max combo','x'+run.maxCombo],['Coins earned','🪙 '+run.coins],['Total slashes',run.slashes],['Accuracy',acc+'%']].map(r=>`<tr><td>${r[0]}</td><td><b>${r[1]}</b></td></tr>`).join('');
  show('over');
}
function startGame(){reset();st='play';hide('start');hide('over');spawn()}

/* ---------- Update ---------- */
function update(dt){
  shake=M.max(0,shake-dt*60);
  flash=M.max(0,flash-dt);cfl=M.max(0,cfl-dt);
  hurt=M.max(0,hurt-dt);
  attack=M.max(0,attack-dt);
  hitReact=M.max(0,hitReact-dt);
  hitFlash=M.max(0,hitFlash-dt);
  rings.forEach(r=>{r.l-=dt;r.r+=dt*r.v});
  rings=rings.filter(r=>r.l>0);
  const sl=E&&E.ph==='th'?.4:1; // time slows while a thread is open
  for(const p of pt){p.l-=dt;p.x+=p.vx*dt*sl;p.y+=p.vy*dt*sl;p.vy+=(p.g||200)*dt*sl}pt=pt.filter(p=>p.l>0);
  tr.forEach(t=>t.l-=dt);tr=tr.filter(t=>t.l>0);fl.forEach(f=>f.t+=dt);fl=fl.filter(f=>f.t<1);
  const fx=TH[S.theme].fx;
  if(fx==='ember'&&rnd()<.5)pt.push({x:rnd()*W,y:H+5,vx:(rnd()-.5)*30,vy:-60-rnd()*60,g:-10,l:3,m:3,c:'#ff7a2f',s:1.5+rnd()*2});
  if((fx==='mist'||fx==='dust')&&rnd()<.15){
  pt.push({x:rnd()*W,y:rnd()*H,vx:fx==='mist'?(rnd()-.5)*18:10,vy:fx==='mist'?-(8+rnd()*12):-5,g:0,l:3,m:3,c:fx==='mist'?'#b9dce9':TH[S.theme].ac,s:2+rnd()*3,a:.25});
  }

if(fx==='wisteria'&&rnd()<.3){
  pt.push({x:rnd()*W,y:H+5,vx:(rnd()-.5)*25,vy:-25-rnd()*35,g:0,l:3,m:3,c:rnd()<.5?'#bd83ed':'#ffb2d9',s:2+rnd()*3,a:.75});}
  if(fx==='bolt'&&rnd()<.005){flash=.15;bolt=[];let x=rnd()*W;for(let y=0;y<H*.6;y+=30){bolt.push([x,y]);x+=(rnd()-.5)*60}}
  tm+=dt;
  if(st!=='play')return;
  if(hitStop>0){hitStop-=dt;return}
  if(!E)return;
  if(E.ph==='in'){E.t+=dt;
    if(E.t>=E.dur){E.ph='th';sTense();burst(cx,cy+sz*.9,14,TH[S.theme].ac,160);ring(TH[S.theme].ac,300,cx,cy+sz*.9);}}
  else if(E.ph==='th'){
    // Reveal the hidden companion after the first demon arrives
    if(E.partner){E.partnerFade=M.min(1,(E.partnerFade||0)+dt/.35);}
    const t=E.th[E.i];
    t.el+=dt;
    if(t.el>=t.W){
      if(t.f){score+=5;text('Held','#8fd48f');next();}
      else{miss('Too late');}}}
  else if(E.ph==='ambush'){
    // Companion emerges from behind
    E.t+=dt;
    if(E.t>=E.dur){E.ph='th';sTense();burst(cx,cy+sz*.9,14,TH[S.theme].ac,160);ring(TH[S.theme].ac,300,cx,cy+sz*.9);}}
  else{
    // Existing death / disappearance animation
    E.sp+=dt;
    if(E.sp>(E.ph==='dead'?.6:.4)){
      if(E.ph==='dead'&&E.partner){const partner=E.partner;E={...partner,ph:'ambush',t:0,dur:.26,sp:0,partner:null};}
      else{spawn();}}
  }
}
/* ---------- Drawing ---------- */
function addTrail(a,crit){
  const bl=BLD(),r=a*M.PI/180,d=[M.cos(r),-M.sin(r)],n=[-d[1],d[0]],B=M.max(W,H),pts=[];
  for(let i=0;i<=14;i++){const u=i/7-1;let o=0;
    if(bl.st==='bolt')o=(rnd()-.5)*34;
       else if(bl.st==='wave')o=M.sin(u*9)*14;
       else if(bl.st==='flame')o=M.sin(u*5)*22*(.5+rnd()*.5);
       else if(bl.st==='mist')o=M.sin(u*4+tm*3)*10;
       else if(bl.st==='flower')o=M.sin(u*7+tm*2)*18;
    pts.push([cx+d[0]*B*u+n[0]*o,cy+d[1]*B*u+n[1]*o])}
  tr.push({pts,l:.35,m:.35,c:bl.c,w:(crit?30:20)*(bl.st==='flame'?1.4:1),x:bl.st==='eclipse'});
  if(on('spark'))burst(cx,cy,24,'#ffe27a',480);
}

// ---------- Image-based demon sprites ----------
function loadDemonImage(src) {
  const img = new Image();
  img.src = src;
  return img;
}

const DEMON_SPRITES = {
  rui: {
    front: loadDemonImage('assets/demons/rui-front.png'),
    side: loadDemonImage('assets/demons/rui-side.png'),
    attack: loadDemonImage('assets/demons/rui-attacking.png'),
    horizontal: loadDemonImage('assets/demons/rui-horizontal-slice.png'),
    vertical: loadDemonImage('assets/demons/rui-vertical-slice.png'),
    diagonal: loadDemonImage('assets/demons/rui-diagonal-slice.png')
  },

  motherSpider: {
    front: loadDemonImage('assets/demons/mother-spider-front.png'),
    side: loadDemonImage('assets/demons/mother-spider-side.png'),
    attack: loadDemonImage('assets/demons/mother-spider-attacking.png'),
    horizontal: loadDemonImage('assets/demons/mother-spider-horizontal-slice.png'),
    vertical: loadDemonImage('assets/demons/mother-spider-vertical-slice.png'),
    diagonal: loadDemonImage('assets/demons/mother-spider-diagonal-slice.png')
  }
};

function drawDemonSprite(k, x, y, s) {
  const poses = DEMON_SPRITES[k];
  if (!poses) return false;

  const wanted = E && E.ph === 'in'
  ? 'side'
  : E && E.slashPose
    ? E.slashPose
    : attack > 0
      ? 'attack'
      : 'front';

  let img = poses[wanted];

  if (!img || !img.complete || !img.naturalWidth) {
    img = poses.front;
  }

  if (!img || !img.complete || !img.naturalWidth) {
    return false;
  }

  const maxW = s * 1.8;
  const maxH = s * 1.9;

  const scale = Math.min(
    maxW / img.naturalWidth,
    maxH / img.naturalHeight
  );

  const w = img.naturalWidth * scale;
  const h = img.naturalHeight * scale;

  const flip =
  (
    wanted === 'side' &&
    (
      (k === 'rui' && E && E.sx === -1) ||
      (k === 'motherSpider' && E && E.sx === 1)
    )
  ) ||
  (
    wanted === 'diagonal' &&
    E &&
    E.slashFlip
  );

g.save();

if (flip) {
  g.translate(x * 2, 0);
  g.scale(-1, 1);
}

g.drawImage(img, x - w / 2, y - h / 2, w, h);

g.restore();

return true;
}

function drawMinion(x,y,s,T){
  g.save();
  g.fillStyle='#203b37';g.strokeStyle='#91e7bd';g.lineWidth=Math.max(2,s*.025);g.lineJoin='round';

  // Little pointed ears
  g.beginPath();g.moveTo(x-s*.2,y-s*.12);g.lineTo(x-s*.48,y-s*.48);g.lineTo(x-s*.43,y+s*.05);g.moveTo(x+s*.2,y-s*.12);g.lineTo(x+s*.48,y-s*.48);g.lineTo(x+s*.43,y+s*.05);

  // Tiny horns
  g.moveTo(x-s*.16,y-s*.3);g.lineTo(x-s*.2,y-s*.58);g.lineTo(x-s*.04,y-s*.34);g.moveTo(x+s*.16,y-s*.3);g.lineTo(x+s*.2,y-s*.58);g.lineTo(x+s*.04,y-s*.34);g.stroke();

  // Body
  g.beginPath();g.ellipse(x,y+s*.12,s*.34,s*.4,0,0,TAU);g.fill();g.stroke();

  // Glowing eyes
  g.fillStyle='#b7ffd7';g.shadowColor='#75ffc0';g.shadowBlur=12;g.beginPath();g.ellipse(x-s*.13,y-s*.04,s*.055,s*.085,-.2,0,TAU);g.ellipse(x+s*.13,y-s*.04,s*.055,s*.085,.2,0,TAU);g.fill();

  // Tiny mischievous mouth
  g.shadowBlur=0;g.strokeStyle='#d4ffe8';g.lineWidth=Math.max(1.5,s*.018);g.beginPath();g.moveTo(x-s*.07,y+s*.19);g.lineTo(x,y+s*.23);g.lineTo(x+s*.07,y+s*.19);g.stroke();

  g.restore();
}

function drawMotherSpider(x,y,s,T){
  g.save();

  // Flowing pale-lavender silhouette
  g.fillStyle='#21152b';
  g.strokeStyle='#c99bdf';
  g.lineWidth=s*.025;
  g.lineJoin='round';

  // Web-like limbs behind the body
  g.beginPath();
  for(let i=0;i<4;i++){const side=i<2?-1:1;const level=i%2;const sy=y+s*(.05+level*.3);
  g.moveTo(x+side*s*.22,sy);
  g.quadraticCurveTo(x+side*s*.68,sy-s*.35,x+side*s*.8,sy+s*.35);}
  g.stroke();

  // Long, flowing lower silhouette
  g.beginPath();
  g.moveTo(x-s*.3,y-s*.05);
  g.quadraticCurveTo(x-s*.48,y+s*.45,x-s*.35,y+s*.85);
  g.lineTo(x,y+s*.7);
  g.lineTo(x+s*.35,y+s*.85);
  g.quadraticCurveTo(x+s*.48,y+s*.45,x+s*.3,y-s*.05);
  g.closePath();
  g.fill();
  g.stroke();

  // Head and hair
  g.beginPath();
  g.ellipse(x,y-s*.38,s*.27,s*.34,0,0,TAU);
  g.fill();g.stroke();
  g.beginPath();
  g.moveTo(x-s*.25,y-s*.42);
  g.quadraticCurveTo(x-s*.42,y-s*.95,x-s*.1,y-s*.83);
  g.quadraticCurveTo(x+s*.28,y-s*.98,x+s*.3,y-s*.35);
  g.lineTo(x+s*.2,y-s*.05);g.lineTo(x+s*.12,y-s*.45);
  g.lineTo(x-s*.05,y-s*.12);g.lineTo(x-s*.13,y-s*.48);
  g.closePath();
  g.fill();
  g.stroke();

  // Six eerie eyes
  g.fillStyle='#ff8bcf';g.shadowColor='#ff4ca7';g.shadowBlur=13;

  for(let i=0;i<3;i++){const yy=y-s*(.43-i*.1);for(const side of[-1,1]){
      g.beginPath();
      g.ellipse(x+side*s*(.09+i*.035),yy,s*.035,s*.023,side*.15,0,TAU);
      g.fill();}}

  // Web markings
  g.shadowBlur=0;
  g.strokeStyle='#e8b5ed';
  g.lineWidth=s*.012;
  g.beginPath();
  g.moveTo(x,y-s*.1);
  g.lineTo(x-s*.12,y+s*.18);
  g.moveTo(x,y-s*.1);
  g.lineTo(x+s*.12,y+s*.18);
  g.moveTo(x-s*.12,y+s*.18);
  g.quadraticCurveTo(x,y+s*.12,x+s*.12,y+s*.18);
  g.stroke();

  g.restore();
}


function drawRui(x,y,s,T){
  g.save();
  g.lineJoin='round';
  g.lineCap='round';

  // Character colours
  const skin='#eee9e9';
  const hair='#f8f5f5';
  const red='#a92340';
  const darkRed='#74182e';

  // Soft character shadow
  g.save();
  g.globalAlpha=.2;
  g.fillStyle='#000';
  g.beginPath();
  g.ellipse(x,y+s*.78,s*.35,s*.09,0,0,TAU);
  g.fill();
  g.restore();

  // Neck
  g.fillStyle=skin;
  g.strokeStyle='#b9aeb4';
  g.lineWidth=s*.018;
  g.fillRect(x-s*.09,y-s*.13,s*.18,s*.3);
  g.strokeRect(x-s*.09,y-s*.13,s*.18,s*.3);

  // Kimono body
  g.fillStyle='#f1eeee';
  g.strokeStyle='#a99da5';
  g.lineWidth=s*.022;
  g.beginPath();
  g.moveTo(x-s*.2,y+s*.02);
  g.lineTo(x-s*.34,y+s*.23);
  g.lineTo(x-s*.25,y+s*.79);
  g.quadraticCurveTo(x,y+s*.88,x+s*.25,y+s*.79);
  g.lineTo(x+s*.34,y+s*.23);
  g.lineTo(x+s*.2,y+s*.02);
  g.closePath();
  g.fill();
  g.stroke();

  // Kimono sleeves
  g.fillStyle='#e8e4e7';
  g.beginPath();
  g.moveTo(x-s*.2,y+s*.08);
  g.lineTo(x-s*.43,y+s*.28);
  g.lineTo(x-s*.34,y+s*.49);
  g.lineTo(x-s*.16,y+s*.36);
  g.closePath();
  g.fill();g.stroke();

  g.beginPath();
  g.moveTo(x+s*.2,y+s*.08);
  g.lineTo(x+s*.43,y+s*.28);
  g.lineTo(x+s*.34,y+s*.49);
  g.lineTo(x+s*.16,y+s*.36);
  g.closePath();
  g.fill();g.stroke();

  // Kimono collar
  g.fillStyle='#fff';
  g.beginPath();
  g.moveTo(x-s*.17,y+s*.02);
  g.lineTo(x,y+s*.36);
  g.lineTo(x+s*.17,y+s*.02);
  g.lineTo(x+s*.09,y-s*.02);
  g.lineTo(x,y+s*.12);
  g.lineTo(x-s*.09,y-s*.02);
  g.closePath();
  g.fill();
  g.stroke();

  // Red geometric kimono details
  g.strokeStyle=red;
  g.lineWidth=s*.018;
  g.beginPath();
  g.moveTo(x-s*.23,y+s*.48);
  g.lineTo(x-s*.12,y+s*.57);
  g.lineTo(x-s*.2,y+s*.68);
  g.moveTo(x+s*.23,y+s*.48);
  g.lineTo(x+s*.12,y+s*.57);
  g.lineTo(x+s*.2,y+s*.68);
  g.stroke();

  // Face
  g.fillStyle=skin;
  g.strokeStyle='#b6aab1';
  g.lineWidth=s*.018;
  g.beginPath();
  g.ellipse(x,y-s*.37,s*.265,s*.34,0,0,TAU);
  g.fill();
  g.stroke();

  // Ears
  g.beginPath();
  g.ellipse(x-s*.26,y-s*.34,s*.055,s*.09,-.2,0,TAU);
  g.ellipse(x+s*.26,y-s*.34,s*.055,s*.09,.2,0,TAU);
  g.fill();
  g.stroke();

  // Hair base
  g.fillStyle=hair;
  g.strokeStyle='#c9c2c8';
  g.lineWidth=s*.023;
  g.beginPath();
  g.moveTo(x-s*.27,y-s*.39);
  g.quadraticCurveTo(x-s*.42,y-s*.94,x-s*.08,y-s*.87);
  g.quadraticCurveTo(x+s*.12,y-s*1.02,x+s*.3,y-s*.77);
  g.quadraticCurveTo(x+s*.39,y-s*.57,x+s*.27,y-s*.25);
  g.lineTo(x+s*.13,y-s*.12);
  g.lineTo(x+s*.07,y-s*.47);
  g.lineTo(x-s*.04,y-s*.12);
  g.lineTo(x-s*.12,y-s*.49);
  g.lineTo(x-s*.19,y-s*.13);
  g.closePath();
  g.fill();
  g.stroke();

  // Hair locks
  g.fillStyle='#fff';
  g.beginPath();
  g.moveTo(x-s*.22,y-s*.56);
  g.lineTo(x-s*.34,y-s*.78);
  g.lineTo(x-s*.16,y-s*.72);
  g.lineTo(x-s*.04,y-s*.91);
  g.lineTo(x+s*.02,y-s*.68);
  g.lineTo(x+s*.2,y-s*.84);
  g.lineTo(x+s*.17,y-s*.56);
  g.lineTo(x+s*.08,y-s*.39);
  g.lineTo(x-s*.02,y-s*.58);
  g.lineTo(x-s*.13,y-s*.38);
  g.closePath();
  g.fill();
  g.stroke();

  // Eyes
  g.fillStyle=darkRed;
  g.shadowColor='#ed3154';
  g.shadowBlur=10;

  g.beginPath();
  g.moveTo(x-s*.15,y-s*.41);
  g.lineTo(x-s*.055,y-s*.39);
  g.lineTo(x-s*.065,y-s*.35);
  g.lineTo(x-s*.15,y-s*.36);
  g.closePath();
  g.fill();

  g.beginPath();
  g.moveTo(x+s*.055,y-s*.39);
  g.lineTo(x+s*.15,y-s*.41);
  g.lineTo(x+s*.15,y-s*.36);
  g.lineTo(x+s*.065,y-s*.35);
  g.closePath();
  g.fill();

  g.shadowBlur=0;

  // Nose and mouth
  g.strokeStyle='#aa818b';
  g.lineWidth=s*.012;
  g.beginPath();
  g.moveTo(x,y-s*.31);
  g.lineTo(x-s*.015,y-s*.27);
  g.moveTo(x-s*.045,y-s*.22);
  g.quadraticCurveTo(x,y-s*.19,x+s*.045,y-s*.22);
  g.stroke();

  // Spider-web markings across the face
  g.strokeStyle=red;
  g.lineWidth=s*.018;
  g.beginPath();
  g.moveTo(x-s*.22,y-s*.23);
  g.lineTo(x-s*.12,y-s*.12);
  g.lineTo(x-s*.05,y-s*.17);
  g.lineTo(x,y-s*.09);
  g.lineTo(x+s*.08,y-s*.17);
  g.lineTo(x+s*.19,y-s*.12);

  g.moveTo(x-s*.12,y-s*.12);
  g.lineTo(x-s*.16,y-s*.02);
  g.moveTo(x+s*.08,y-s*.17);
  g.lineTo(x+s*.14,y-s*.02);
  g.stroke();

  // Markings on the kimono
  g.strokeStyle=red;
  g.lineWidth=s*.022;
  g.beginPath();
  g.moveTo(x-s*.1,y+s*.18);
  g.lineTo(x,y+s*.3);
  g.lineTo(x+s*.1,y+s*.18);
  g.moveTo(x-s*.08,y+s*.34);
  g.lineTo(x,y+s*.43);
  g.lineTo(x+s*.08,y+s*.34);
  g.stroke();

  // Final hair highlights
  g.strokeStyle='#fff';
  g.lineWidth=s*.025;
  g.beginPath();
  g.moveTo(x-s*.2,y-s*.72);
  g.quadraticCurveTo(x-s*.12,y-s*.82,x-s*.04,y-s*.79);
  g.moveTo(x+s*.08,y-s*.83);
  g.quadraticCurveTo(x+s*.19,y-s*.84,x+s*.23,y-s*.7);
  g.stroke();

  g.restore();
}

function demon(x,y,s,T){
  if(E&&E.minion){
    drawMinion(x,y,s*.46,T);
    return;
  }

  const k=P.skin||'oni';

if(k==='motherSpider'){
  if(!drawDemonSprite(k,x,y,s)) {
    drawMotherSpider(x,y,s,T);
  }
  return;
}

if(k==='rui'){
  if(!drawDemonSprite(k,x,y,s)) {
    drawRui(x,y,s,T);
  }
  return;
}
  if(k!=='oni')return demonX(k,x,y,s,T);

  g.fillStyle=T.fg;
  g.strokeStyle=T.ac;
  g.lineWidth=2;
  g.beginPath();
  g.ellipse(x,y+s*.3,s*.42,s*.62,0,0,TAU);
  g.moveTo(x+s*.22,y-s*.5);
  g.arc(x,y-s*.5,s*.22,0,TAU);
  g.moveTo(x-s*.18,y-s*.62);
  g.lineTo(x-s*.3,y-s*1);
  g.lineTo(x-s*.05,y-s*.68);
  g.moveTo(x+s*.18,y-s*.62);
  g.lineTo(x+s*.3,y-s*1);
  g.lineTo(x+s*.05,y-s*.68);
  g.fill();
  g.stroke();
  g.fillStyle=T.a2;
  g.shadowColor=T.a2;
  g.shadowBlur=10;
  g.fillRect(x-s*.12,y-s*.54,s*.07,s*.04);
  g.fillRect(x+s*.05,y-s*.54,s*.07,s*.04);
  g.shadowBlur=0;
}
/* Alternate demon silhouettes (store skins) */
function demonX(k,x,y,s,T){
  const sk=SK.find(q=>q.id===k)||SK[0];let eyes;g.fillStyle=T.fg;g.strokeStyle=T.ac;g.lineWidth=2;
  if(k==='spider'){
    g.save();g.strokeStyle=T.fg;g.lineWidth=s*.05;g.lineCap='round';g.beginPath();
    for(let i=0;i<3;i++)for(const q of[-1,1]){const yy=y+s*(.05+i*.22);g.moveTo(x+q*s*.25,yy);g.lineTo(x+q*s*.62,yy-s*.22);g.lineTo(x+q*s*.8,yy+s*.4)}
    g.stroke();g.restore();
    g.beginPath();g.ellipse(x,y+s*.38,s*.34,s*.5,0,0,TAU);g.moveTo(x+s*.24,y-s*.3);g.arc(x,y-s*.3,s*.24,0,TAU);g.fill();g.stroke();
    eyes=[[-.14,-.4],[.07,-.4],[-.2,-.32],[.13,-.32],[-.08,-.25],[.01,-.25]];
  }else if(k==='wraith'){
    g.beginPath();g.moveTo(x,y-s);g.quadraticCurveTo(x+s*.5,y-s*.6,x+s*.5,y+s*.3);
    for(let i=0;i<=6;i++)g.lineTo(x+s*(.5-i/6),y+s*(.95+(i%2?-.12:.05)));
    g.lineTo(x-s*.5,y+s*.3);g.quadraticCurveTo(x-s*.5,y-s*.6,x,y-s);g.fill();g.stroke();
    eyes=[[-.14,-.5],[.07,-.5]];
  }else{
    g.save();g.strokeStyle=sk.c;g.lineWidth=5;g.shadowColor=sk.c;g.shadowBlur=14;g.beginPath();g.arc(x,y-s*.5,s*.38,M.PI*1.1,M.PI*1.9);g.stroke();g.restore();
    g.beginPath();g.ellipse(x,y+s*.3,s*.42,s*.62,0,0,TAU);g.moveTo(x+s*.22,y-s*.5);g.arc(x,y-s*.5,s*.22,0,TAU);
    g.moveTo(x-s*.2,y-s*.68);g.lineTo(x-s*.2,y-s*.9);g.lineTo(x-s*.1,y-s*.74);g.lineTo(x,y-s*.95);g.lineTo(x+s*.1,y-s*.74);g.lineTo(x+s*.2,y-s*.9);g.lineTo(x+s*.2,y-s*.68);
    g.fill();g.stroke();eyes=[[-.12,-.54],[.05,-.54]];
  }
  g.fillStyle=sk.c;g.shadowColor=sk.c;g.shadowBlur=10;eyes.forEach(e=>g.fillRect(x+e[0]*s,y+e[1]*s,s*.07,s*.04));g.shadowBlur=0;
}

function drawWaterAtmosphere(T){
  const t=tm;
  g.save();

  // Soft, drifting water currents
  for(let layer=0;layer<4;layer++){
    const yBase=H*(.2+layer*.19);
    g.beginPath();
    for(let x=0;x<=W+8;x+=8){
      const y=yBase
        +Math.sin(x*.009+t*(.7+layer*.12))*13
        +Math.sin(x*.018-t*.5)*5;
      x===0?g.moveTo(x,y):g.lineTo(x,y);
    }
    g.strokeStyle='#55c9ed';
    g.globalAlpha=.055+layer*.012;
    g.lineWidth=1.5+layer*.35;
    g.stroke();
  }

  // Rotating water halo around the combat area
  const radius=Math.min(W,H)*.29;
  g.translate(cx,cy);
  g.rotate(t*.12);

  for(let i=0;i<3;i++){
    g.beginPath();
    g.ellipse(0,0,radius+i*13,radius*.42+i*5,
      i*.18,0,Math.PI*2);
    g.strokeStyle='#76dff7';
    g.globalAlpha=.10-i*.025;
    g.lineWidth=2;
    g.stroke();
  }

  // Small flowing highlights
  for(let i=0;i<12;i++){
    const a=t*.35+i*Math.PI*2/12;
    const r=radius+Math.sin(t+i)*8;
    const x=Math.cos(a)*r;
    const y=Math.sin(a)*r*.42;

    g.beginPath();
    g.arc(x,y,1.5+(i%3),0,TAU);
    g.fillStyle='#b8f3ff';
    g.globalAlpha=.25;
    g.fill();
  }

  g.restore();
  g.globalAlpha=1;
}
function draw(){
  const T=TH[S.theme],bl=BLD();g.save();
  if(shake>0)g.translate((rnd()-.5)*shake,(rnd()-.5)*shake);
  const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,T.bg[0]);gr.addColorStop(1,T.bg[1]);g.fillStyle=gr;g.fillRect(-20,-20,W+40,H+40);
  if(S.theme==='water'||S.theme==='dark'){drawWaterAtmosphere(T);}
  if(T.fx==='wave'){g.strokeStyle=T.ac;g.globalAlpha=.25;g.lineWidth=2;for(let k=0;k<3;k++){g.beginPath();for(let x=0;x<=W;x+=10){const y=H*(.78+k*.07)+M.sin(x/60+tm*(1+k*.4))*8;x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}g.globalAlpha=1}
  if(flash>0&&bolt){g.strokeStyle=T.ac;g.lineWidth=3;g.shadowColor=T.ac;g.shadowBlur=18;g.beginPath();bolt.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();g.shadowBlur=0}
  if(on('banner')){g.fillStyle='#c0392b';g.globalAlpha=.35;[W*.06,W*.94-24].forEach(x=>{g.fillRect(x,0,24,H*.45);g.beginPath();g.moveTo(x,H*.45);g.lineTo(x+12,H*.5);g.lineTo(x+24,H*.45);g.fill()});g.globalAlpha=1}
  g.strokeStyle=bl.c;g.shadowColor=bl.c;g.shadowBlur=12;g.lineWidth=4;g.beginPath();g.moveTo(16,H-16);g.lineTo(76,H-76);g.stroke();g.shadowBlur=0; // equipped blade accent
  for(const p of pt){g.globalAlpha=M.max(0,p.l/p.m)*(p.a||1);g.fillStyle=p.c;g.beginPath();g.arc(p.x,p.y,p.s,0,TAU);g.fill()}g.globalAlpha=1;
  if(E&&st!=='menu')drawEnemy(T);
  for(const r of rings){g.globalAlpha=r.l/r.m;g.strokeStyle=r.c;g.lineWidth=3;g.beginPath();g.arc(r.x,r.y,r.r,0,TAU);g.stroke()}g.globalAlpha=1;
  // Progressive damage around the screen edges
  if(st==='play'&&lives<6){const damage=(6-lives)/2;const strength=(damage===1?.16:.30)+hurt*.22;const inner=M.min(W,H)*.28;const outer=M.max(W,H)*.78;const wound=g.createRadialGradient(cx,cy,inner,cx,cy,outer);wound.addColorStop(0,'rgba(120,0,20,0)');wound.addColorStop(.55,'rgba(120,0,20,0)');wound.addColorStop(1,`rgba(150,0,25,${strength})`);g.fillStyle=wound;g.fillRect(0,0,W,H);}
  if(st==='play'){const th=E&&E.ph==='th'?.35:0,lo=lives<=2?.25+.1*M.sin(tm*6):0; // focus vignette / low-life pulse
  if(th||lo){const v=g.createRadialGradient(cx,cy,M.min(W,H)*.3,cx,cy,M.max(W,H)*.75);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,lo?`rgba(200,20,30,${lo})`:`rgba(0,0,0,${th})`);g.fillStyle=v;g.fillRect(-20,-20,W+40,H+40)}}
  if(cfl>0){g.fillStyle='#fff';g.globalAlpha=cfl*4;g.fillRect(-20,-20,W+40,H+40);g.globalAlpha=1}
  
  for(const t of tr){
  const a=t.l/t.m;

  for(let i=0;i<14;i++){
    const wave=Math.sin(Math.PI*(i+.5)/14);
    const width=wave*t.w*a;

    // Outer coloured water glow
    g.save();
    g.globalAlpha=a*.32;
    g.strokeStyle=t.c;
    g.shadowColor=t.c;
    g.shadowBlur=24;
    g.lineWidth=width*1.8+2;
    g.lineCap='round';
    g.beginPath();
    g.moveTo(t.pts[i][0],t.pts[i][1]);
    g.lineTo(t.pts[i+1][0],t.pts[i+1][1]);
    g.stroke();

    // Bright inner blade trail
    g.globalAlpha=a*.9;
    g.strokeStyle='#e8fbff';
    g.shadowColor='#a5edff';
    g.shadowBlur=10;
    g.lineWidth=width*.28+1;
    g.beginPath();
    g.moveTo(t.pts[i][0],t.pts[i][1]);
    g.lineTo(t.pts[i+1][0],t.pts[i+1][1]);
    g.stroke();
    g.restore();
  }
}
  g.globalAlpha=1;
  if(sw){g.strokeStyle=T.ac;
         g.lineWidth=3;
         g.globalAlpha=.7;
         g.beginPath();
         g.moveTo(sw.x0,sw.y0);
         g.lineTo(sw.x1,sw.y1);
         g.stroke();
         g.globalAlpha=1}
  g.textAlign='center';g.font='700 28px system-ui,sans-serif';
  for(const f of fl){g.globalAlpha=1-f.t;g.fillStyle=f.c;g.fillText(f.s,f.x,f.y-f.t*40)}g.globalAlpha=1;
  g.restore();
}

function drawEnemy(T){
  let x=cx;

  if(E.ph==='in'){
    const k=M.min(1,E.t/E.dur);
    x=cx+E.sx*W*.55*(1-k)*(1-k);
  }

  if(E.ph==='dead'){
       // Keep the companion visible behind the dying demon
    if(E.partner){
      g.save();
      g.globalAlpha=.28;
      g.shadowColor=TH[S.theme].ac;
      g.shadowBlur=16;
      g.scale(.9,.9);
      demon(0,0,sz,T);
      g.restore();}
    // Split silhouette along the last slash
    const k=M.min(1,E.sp/.6);
    const r=E.sa*M.PI/180;
    const d=[M.cos(r),-M.sin(r)];
    const B=M.max(W,H);

    [1,-1].forEach(sg=>{
      const n=[-d[1]*sg,d[0]*sg];
      g.save();
      g.globalAlpha=1-k;
      g.beginPath();
      g.moveTo(cx-d[0]*B,cy-d[1]*B);
      g.lineTo(cx+d[0]*B,cy+d[1]*B);
      g.lineTo(cx+d[0]*B+n[0]*B,cy+d[1]*B+n[1]*B);
      g.lineTo(cx-d[0]*B+n[0]*B,cy-d[1]*B+n[1]*B);
      g.closePath();
      g.clip();
      if(P.skin!=='rui'&&P.skin!=='motherSpider'){g.translate(n[0]*k*50,n[1]*k*50);}  // Only simpler demon skins drift apart
      demon(cx,cy,sz,T);
      g.restore();
    });
    return;
  }
  // Companion gradually materialises after the first demon arrives
if(E.partner&&E.partnerFade>0&&E.ph!=='gone'&&E.ph!=='dead'){
  g.save();
  g.globalAlpha=.28*E.partnerFade;
  g.shadowColor=TH[S.theme].ac;
  g.shadowBlur=16;
  g.translate(x+sz*.2,cy-sz*.04);
  g.scale(.9,.9);
  demon(0,0,sz,T);
  g.restore();
}
// Minion entrance aura
if(E.minion&&E.ph==='in'){
  const pulse=1+Math.sin(tm*9)*.08;
  g.save();
  g.globalAlpha=.35;
  g.strokeStyle='#91e7bd';
  g.shadowColor='#75ffc0';
  g.shadowBlur=18;
  g.lineWidth=3;
  g.beginPath();
  g.arc(x,cy,sz*.28*pulse,0,TAU);
  g.stroke();
  g.restore();
}
  // Draw the demon exactly once
  g.save();

  if(E.ph==='gone'){
    g.globalAlpha=1-E.sp/.4;
  }

  if(E.ph==='in'){
  const k=M.min(1,E.t/E.dur);
  const scale=.88+.12*k;

  g.globalAlpha=.25+.75*k;
  g.translate(x,cy);
  g.scale(scale,scale);
  demon(0,0,sz,T);

}else if(E.ph==='ambush'){
  const k=M.min(1,E.t/E.dur);

  g.globalAlpha=.28+.72*k;
  g.translate(
    cx+sz*.2*(1-k),
    cy-sz*.04*(1-k)
  );

  const scale=.9+.1*k;
  g.scale(scale,scale);
  demon(0,0,sz,T);

}else{
    // Gentle idle movement
    const bob=E.ph==='th'
      ? M.sin(tm*2.6)*sz*.025
      : 0;

    // Lunge after a missed strike
    const lunge=attack>0?attack/.42:0;
    const scale=1+lunge*.22;

    // Demon-specific hit reactions
const react=hitReact>0
  ? M.sin((hitReact/.26)*M.PI)
  : 0;

const angle=(E.sa||0)*M.PI/180;

let dx=0;
let dy=0;
let tilt=0;
let sx=scale;
let sy=scale;

// Rui: strong directional recoil
if(P.skin==='rui'&&react>0){
  dx=-M.cos(angle)*sz*.28*react;
  dy=M.sin(angle)*sz*.22*react;
  tilt=-M.sin(angle)*.16*react;

  sx+=.16*react;
  sy-=.22*react;
}

// Mother Spider: startled backward shudder
if(P.skin==='motherSpider'&&react>0){
  dx=-M.cos(angle)*sz*.18*react;
  dy=-sz*.13*react;
  tilt=.12*react;

  sx-=.16*react;
  sy+=.12*react;
}

g.translate(x+dx,cy+bob+dy);
g.rotate(tilt);
g.scale(sx,sy);
demon(0,0,sz,T);
  }

    g.restore();

// Brief impact flash around the demon
if(hitFlash>0 && E.ph!=='dead'){
  const power=hitFlash/.14;
  const radius=sz*(.65+(1-power)*.35);

  g.save();
  g.globalAlpha=power*.55;

  const glow=g.createRadialGradient(
    x,cy,0,
    x,cy,radius
  );

  glow.addColorStop(0,'rgba(255,255,255,.95)');
  glow.addColorStop(.35,'rgba(255,245,220,.65)');
  glow.addColorStop(1,'rgba(255,255,255,0)');

  g.fillStyle=glow;
  g.beginPath();
  g.arc(x,cy,radius,0,TAU);
  g.fill();

  g.restore();
}

// Minion identification
if(E.minion&&E.ph!=='gone'&&E.ph!=='dead'){
  g.save();
  g.textAlign='center';
  g.font='800 13px system-ui,sans-serif';
  g.fillStyle='#91e7bd';
  g.shadowColor='#75ffc0';
  g.shadowBlur=10;
  g.fillText('MINION DEMON',cx,cy+sz*.55);
  g.restore();
}

if(E.ph!=='th')return;
  const t=E.th[E.i];
  const p=t.el/t.W;
  const r=t.a*M.PI/180;
  const d=[M.cos(r),-M.sin(r)];
  const n=[-d[1],d[0]];
    const L=sz*1.05;

  // Rui's small, incomplete spider web
if(E.th.some(q=>q.silk)&&E.th.length>=2){
  const first=E.th.find(q=>q.silk);
  const second=E.th.filter(q=>q.silk)[1];

  const start=first.a;
  const gap=(second.a-start+360)%360;
  const webR=sz*.58;

  g.save();
  g.strokeStyle='#ffd9ea';
  g.shadowColor='#ff80b5';
  g.shadowBlur=8;
  g.globalAlpha=.7;
  g.lineWidth=1.4;

  // Small curved web rings
  [.25,.45,.65,.85,1].forEach(size=>{
    g.beginPath();
    g.arc(
      cx,cy,webR*size,
      -start*M.PI/180,
      -(start+gap)*M.PI/180,
      true
    );
    g.stroke();
  });

  // Delicate radial silk strands
  [0,.25,.5,.75,1].forEach(part=>{
    const a=start+gap*part;
    const r=-a*M.PI/180;

    g.beginPath();
    g.moveTo(
      cx+M.cos(r)*webR*.15,
      cy+M.sin(r)*webR*.15
    );
    g.lineTo(
      cx+M.cos(r)*webR,
      cy+M.sin(r)*webR
    );
    g.stroke();
  });

  g.restore();
}

  g.lineCap='round';

  if(t.f){
    g.strokeStyle='#e0203a';
    g.shadowColor='#e0203a';
    g.shadowBlur=14;
    g.lineWidth=4;
    g.beginPath();

    for(let i=0;i<=12;i++){
      const u=i/6-1;
      const o=(i%2?1:-1)*9;
      const px=cx+d[0]*L*u+n[0]*o;
      const py=cy+d[1]*L*u+n[1]*o;
      i?g.lineTo(px,py):g.moveTo(px,py);
    }

    g.stroke();
  }else{
    const silk=!!t.silk;
const spider=P.skin==='motherSpider';
const rui=P.skin==='rui';

g.strokeStyle=silk?'#ffb6cf':
  spider?'#d99be9':
  rui?'#c52d4b':T.ac;

g.shadowColor=silk?'#ff4f91':g.strokeStyle;
g.shadowBlur=silk?24:18;
g.lineWidth=(silk?3.5:spider?4:rui?2.2:3)+(1-p)*2;

    const v=M.sin(tm*70)*p*6;
    const tipX=cx+d[0]*L;
    const tipY=cy+d[1]*L;

    // Direction line — layered spider silk
g.beginPath();
g.moveTo(cx-d[0]*L,cy-d[1]*L);
g.quadraticCurveTo(
  cx+n[0]*v,cy+n[1]*v,
  tipX,tipY
);

// Soft outer glow
if(silk){
  g.strokeStyle='#ff80b5';
  g.lineWidth=7;
  g.shadowColor='#ff4f91';
  g.shadowBlur=20;
  g.globalAlpha=.35;
  g.stroke();

  // Pink silk body
  g.strokeStyle='#ffb6cf';
  g.lineWidth=3;
  g.globalAlpha=1;
  g.shadowBlur=8;
  g.stroke();

  // Fine pale centre
  g.strokeStyle='#fff4fa';
  g.lineWidth=1;
  g.shadowBlur=3;
  g.stroke();
}else{
  g.stroke();
}

    // Tiny arrowhead
    const al=10,aw=6;
    g.lineWidth=2.5;
    g.globalAlpha=.85;
    g.beginPath();
    g.moveTo(
      tipX-d[0]*al+n[0]*aw,
      tipY-d[1]*al+n[1]*aw
    );
    g.lineTo(tipX,tipY);
    g.lineTo(
      tipX-d[0]*al-n[0]*aw,
      tipY-d[1]*al-n[1]*aw
    );
    g.stroke();
    g.globalAlpha=1;
  }

  g.shadowBlur=0;

  const R0=sz*1.3;
  const Rf=sz*.55;
  const rr=q=>R0+(Rf-R0)*q;
  const sweet=p>.6&&p<.95;

  // Sweet spot band
  g.strokeStyle=T.ac;
  g.globalAlpha=.18;
  g.lineWidth=rr(.6)-rr(.95);
  g.beginPath();
  g.arc(cx,cy,(rr(.6)+rr(.95))/2,0,TAU);
  g.stroke();
  g.globalAlpha=1;

  // Moving ring
  g.strokeStyle=t.f?'#e0203a':(sweet?T.a2:T.ac);
  g.lineWidth=3;
  g.beginPath();
  g.arc(cx,cy,rr(p),0,TAU);
  g.stroke();

  // Key hint
  if(S.hints&&!t.f){
    g.fillStyle=T.a2;
    g.font='800 22px system-ui,sans-serif';
    g.textAlign='center';
    g.fillText(
      LAB[t.a/45],
      cx+d[0]*(L+24),
      cy+d[1]*(L+24)+8
    );
  }

  g.fillStyle=T.tx;
  g.font='600 14px system-ui,sans-serif';
  g.textAlign='center';
  g.fillText(
    t.f?'False Thread — let it pass':
    'Swipe along the thread'+(S.hints?' or press ['+LAB[t.a/45]+']':''),
    cx,H-18
  );

  if(E.th.length>1){
    g.fillText(
      (E.i+1)+' / '+E.th.length,
      cx,
      cy-sz*1.5<12?12:cy-sz*1.5
    );
  }
}


/* ---------- Loop & HUD ---------- */
let last=0;
function loop(t){const dt=M.min(.05,(t-last)/1000);last=t;update(dt);draw();
  $('hS').textContent=String(score).padStart(5,'0');$('hC').textContent='x'+combo;$('hW').textContent='W'+wave;
  const full=M.floor(lives/2),half=lives%2;
$('hL').textContent='♦'.repeat(full)+(half?'◈':'')+'◇'.repeat(3-full-(half?1:0));$('hK').textContent=P.coins;requestAnimationFrame(loop)}

/* ---------- Input ---------- */
const pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
cv.addEventListener('pointerdown',e=>{const[x,y]=pos(e);sw={x0:x,y0:y,x1:x,y1:y};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(sw){[sw.x1,sw.y1]=pos(e)}});
cv.addEventListener('pointerup',e=>{if(!sw)return;const[x,y]=pos(e),dx=x-sw.x0,dy=y-sw.y0;sw=null;
  if(M.hypot(dx,dy)>30)attempt((M.atan2(-dy,dx)*180/M.PI+360)%360)});
addEventListener('keydown',e=>{
  if(e.target.tagName==='INPUT')return;
  const k=e.key.toLowerCase();
  if(k===' '){e.preventDefault();if(st==='over'){startGame();}
    else if(st==='menu'&&!$('start').classList.contains('hid')){$('sGo').click();}
    else if(st==='play'){show('pause');}
    else if(st==='pause'&&!$('pause').classList.contains('hid')){hide('pause');}
    return;}
  if(k==='escape'||k==='p'){
    if(anyOpen()){
      document.querySelectorAll('.modal:not(.hid):not(#start):not(#over)')
        .forEach(m=>hide(m.id));}
    else if(st==='play'){show('pause');}
   return;}
  if(k in KEYS){e.preventDefault();au();attempt(KEYS[k]);}});

/* ---------- UI: modals, themes, profile, store ---------- */
const anyOpen=()=>document.querySelector('.modal:not(.hid):not(#start):not(#over)');
function show(id){$(id).classList.remove('hid');if(st==='play'&&id!=='over')st='pause'}
function hide(id){$(id).classList.add('hid');if(st==='pause'&&!anyOpen())st='play'}
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>hide(b.dataset.close));
function applyTheme(){const T=TH[S.theme],r=document.documentElement.style;
  r.setProperty('--bg',T.bg[0]);r.setProperty('--pn',T.pn);r.setProperty('--tx',T.tx);r.setProperty('--ac',T.ac);r.setProperty('--a2',T.a2);
  $('thS2').value=S.theme;$('bSn').textContent=S.mute?'🔇':'🔊';$('sHint').textContent='Key Hints: '+(S.hints?'ON':'OFF');
  $('badge').textContent='Player: '+P.name+' · Best '+P.hs;const nm=P.name==='Guest'?'':P.name;$('sIn').textContent=nm||'Sign in';$('bPr').textContent='👤'+(nm?' '+nm:'');syncSet();save()}
function syncSet(){$('thS3').value=S.theme;$('vM').value=S.vol.m*100;$('vS').value=S.vol.s*100;$('vU').value=S.vol.u*100;$('muteC').checked=S.mute;$('hintC').checked=S.hints}
['thS2','thS3'].forEach(i=>{$(i).innerHTML=Object.keys(TH).map(k=>`<option value="${k}">${TH[k].n}</option>`).join('');$(i).onchange=e=>{if(st==='play')show('pause');S.theme=e.target.value;applyTheme()};$(i).addEventListener('pointerdown',()=>{if(st==='play')show('pause')})});
$('bSn').onclick=()=>{S.mute=!S.mute;applyTheme()};$('sHint').onclick=()=>{S.hints=!S.hints;applyTheme()};
$('bQ').onclick=()=>$('guide').classList.contains('hid')?show('guide'):hide('guide');
$('sTut').onclick=()=>{tutGo=false;show('tut')};let tutGo=false;
$('sGo').onclick=()=>{au();if(!db.seen){tutGo=true;show('tut')}else startGame()};
$('tOk').onclick=()=>{if($('tChk').checked){db.seen=true;save()}hide('tut');if(tutGo){tutGo=false;startGame()}};
$('oRe').onclick=startGame;
$('oHome').onclick=home;
const openProf=()=>{$('pInfo').innerHTML=`<p>Signed in as <b>${P.name}</b><br>High score ${P.hs} · Best streak x${P.streak} · 🪙 ${P.coins}</p>`;$('pErr').textContent='';show('prof')};
$('bPr').onclick=$('sIn').onclick=openProf;
function setP(p){P=migratePlayer(p);p=P;const s=p.set||{};S.theme=s.theme&&TH[s.theme]?s.theme:S.theme;S.mute=!!s.mute;S.hints=s.hints!==false;S.vol={m:1,s:1,u:1,...(s.vol||{})};applyTheme();openProf()}
$('pGo').onclick=()=>{const n=$('pName').value.trim().slice(0,12);if(!n){$('pErr').textContent='Enter a callsign.';return}
  const p=Auth.signIn(n,$('pPin').value);if(!p){$('pErr').textContent='Wrong PIN for that callsign.';return}setP(p)};
$('pGuest').onclick=()=>setP(mk('Guest'));$('pOut').onclick=()=>{Auth.signOut();setP(mk('Guest'))};
let tab='b';const msg=t=>{$('stMsg').textContent=t};
function renderStore(){$('stC').textContent=P.coins;
  $('sl').innerHTML=(tab==='b'?BL:tab==='s'?SK:EX).map(it=>{const own=has(it.id)||!it.p,eq=tab==='b'?P.blade===it.id:P.skin===it.id;
    const btn=tab!=='x'?(own?(eq?'<b>Equipped</b>':`<button class="b" data-a="eq" data-id="${it.id}">Equip</button>`):`<button class="b" data-a="buy" data-id="${it.id}">🪙 ${it.p}</button>`)
      :(own?`<button class="b" data-a="tog" data-id="${it.id}">${on(it.id)?'Unequip':'Equip'}</button>`:`<button class="b" data-a="buy" data-id="${it.id}">🪙 ${it.p}</button>`);
    return`<div class="it"><div class="sw" style="background:${it.c};box-shadow:0 0 12px ${it.c}"></div><div class="d"><b>${it.n}</b><br>${it.d}</div>${btn}</div>`}).join('')}
$('sl').onclick=e=>{const b=e.target.closest('button');if(!b)return;const id=b.dataset.id,it=[...BL,...SK,...EX].find(x=>x.id===id);
  if(b.dataset.a==='buy'&&P.coins<it.p){msg('Need '+(it.p-P.coins)+' more coins')}
  else if(b.dataset.a==='buy'){P.coins-=it.p;P.owned.push(id);msg('Bought '+it.n);if(BL.includes(it))P.blade=id;if(SK.includes(it))P.skin=id;sBuy();save()}
  else if(b.dataset.a==='tog'){P.off=P.off||[];const i=P.off.indexOf(id);i<0?P.off.push(id):P.off.splice(i,1);save()}
  else if(b.dataset.a==='eq'){if(SK.some(x=>x.id===id))P.skin=id;else P.blade=id;save()}renderStore()};
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;msg('');document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('on',x===b));renderStore()});
$('bSt').onclick=$('sSt').onclick=()=>{msg('');renderStore();show('store')};

/* Settings: theme + volume mixer */
$('bSet').onclick=$('sSet').onclick=()=>show('set');
const vb=(id,k)=>$(id).oninput=e=>{S.vol[k]=e.target.value/100;save();(k==='s'?sSlash:sCoin)()};
vb('vM','m');vb('vS','s');vb('vU','u');
$('muteC').onchange=e=>{S.mute=e.target.checked;applyTheme()};$('hintC').onchange=e=>{S.hints=e.target.checked;applyTheme()};
/* Pause / restart / home */
const closeAll=ids=>ids.forEach(i=>$(i).classList.add('hid'));
function restart(){closeAll(['pause','guide','store','prof','tut']);startGame()}
function home(){closeAll(['pause','guide','store','prof','tut','over']);reset();st='menu';$('start').classList.remove('hid');applyTheme()}
$('bPa').onclick=()=>{if(st==='play')show('pause');else if(!$('pause').classList.contains('hid'))hide('pause')};
$('pResume').onclick=()=>hide('pause');
$('bRe').onclick=$('pRestart').onclick=()=>{if(st!=='menu')restart()};
$('bHm').onclick=$('pHome').onclick=home;

resize();applyTheme();requestAnimationFrame(loop);
})();
