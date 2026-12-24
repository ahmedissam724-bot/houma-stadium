'use strict';{
const $=s=>document.querySelector(s),save={round:0,res:[],cups:0,muted:false};
try{Object.assign(save,JSON.parse(localStorage.getItem(CONFIG.saveKey))||{})}catch(e){}
const store=()=>{try{localStorage.setItem(CONFIG.saveKey,JSON.stringify(save))}catch(e){}};
const SC=['menu','road','help','paused','end','sharer'];let screen='menu',mode=null,m=null,s=null,rival=CONFIG.rivals[0],demo,time=0,last=0,shoutT=0,wasShare='menu',lastMsg='';
const touch=matchMedia('(pointer:coarse)').matches;
const emit=(e,d)=>{if(!mode)return;
  if(e==='kick')SND.kick(d);else if(e==='board')SND.board(d);else if(e==='slide')SND.slide();else if(e==='trap')SND.kick(3);else if(e==='whistle')SND.whistle();
  else if(e==='post'){SND.post();SND.cheer(.5);shout('في القائم!',1)}else if(e==='save'){SND.kick(12);SND.cheer(.6);shout(d.t?'تصدّى الحارس!':'يا سلام على الحارس!',1)}
  else if(e==='steal'){SND.kick(5);if(d.t===0&&d===m.ctrl)SND.cheer(.15)}
  else if(e==='goal'){SND.whistle();if(d.t===0){SND.cheer(1);setTimeout(()=>SND.cheer(1),900);R.party(110);shout(d.own?'هدف!':'هدف! سجّلها رقم '+d.p.num,2.6)}else{SND.groan();shout('هدف لـ'+rival.name,2.2)}hud()}
  else if(e==='end'){SND.whistle(3);const[a,b]=m.score;if(a===b&&mode!=='friendly'){shout('تعادل! ركلات الترجيح',2);setTimeout(()=>{if(m&&m.state==='end')startPens()},2100)}else setTimeout(()=>{if(m&&m.state==='end')finish(a,b)},1500)}
  else if(e==='pen'){const good=(d.r==='goal')===(d.turn===0);shout({goal:'هدف!',save:d.turn?'تصدّيت لها!':'أوقفها الحارس',post:'في القائم!',miss:'خارج المرمى!'}[d.r],1.3);if(d.r==='post')SND.post();good?SND.cheer(.9):SND.groan();if(d.r==='goal'&&!d.turn)R.party(40);hud()}
  else if(e==='pensEnd'){const a=m?m.score:[0,0];finish(a[0],a[1],[s.sum(0),s.sum(1)])}};
const shout=(t,d,tip)=>{$('#shout').classList.toggle('tip',!!tip);$('#shout').textContent=t;$('#shout').classList.add('show');shoutT=d};
const quiet=()=>{$('#shout').classList.remove('show');shoutT=0};
function show(n){screen=n;for(const k of SC)$('#'+k).classList.toggle('off',k!==n);const play=n===null;$('#hud').classList.toggle('off',!play);$('#pad').classList.toggle('off',!play||!!s);$('#dots').classList.toggle('off',!play||!s);SND.crowd(play?.75:n==='paused'?0:.35);if(!play)release();if(n==='road')road();$('#st').textContent=save.muted?'شغّل الصوت':'أوقف الصوت'}
function hud(){$('#n0').textContent=CONFIG.me.name;$('#n1').textContent=rival.name;$('#n0').style.borderColor=CONFIG.me.trim;$('#n1').style.borderColor=rival.shirt;
  if(s){$('#s0').textContent=s.sum(0);$('#s1').textContent=s.sum(1);$('#clock').textContent='ترجيح';$('#dots').innerHTML=[0,1].map(t=>'<span>'+Array.from({length:Math.max(3,s.log[0].length,s.log[1].length)},(_,i)=>`<i class="${s.log[t][i]===undefined?'':s.log[t][i]?'y':'n'}"></i>`).join('')+'</span>').join('')}
  else{$('#s0').textContent=m.score[0];$('#s1').textContent=m.score[1]}}
let tip='';const tick=()=>{if(m&&!s){const v=Math.min(90,Math.floor(m.t/m.len*90))+"'";if($('#clock').textContent!==v)$('#clock').textContent=v;const o=m.ball.own,at=o&&o.t===0,k=at?'a':'d';if(tip!==k){tip=k;$('#bShoot').textContent=at?'سدّد':'افتك';$('#bPass').textContent=at?'مرّر':'بدّل'}}};
function start(md,r){mode=md;rival=r;s=null;tip='';m=new Match(r.lv,emit);R.cut();hud();show(null);shout(md==='cup'?CONFIG.rounds[save.round]:'مباراة ودية',1.3);if(!save.seen){save.seen=1;store();setTimeout(()=>mode&&shout(touch?'يسارًا للتحرك، ويمينًا للتمرير والتسديد':'الأسهم للتحرك، Z للتمرير، المسافة للتسديد',3.2,1),1500)}}
let turn=-1;function startPens(){if(!mode)mode='pens';s=new Pens(rival.lv,emit);turn=-1;show(null);hud();SND.whistle()}
function finish(a,b,p){const win=p?p[0]>p[1]:a>b,draw=!p&&a===b,cup=mode==='cup',champ=cup&&win&&save.round===3,line=p?(mode==='pens'?`${p[0]} - ${p[1]}`:`${a} - ${b}`):`${a} - ${b}`;
  if(cup&&win){save.res[save.round]=line+(p?` (${p[0]}-${p[1]} ترجيح)`:'');save.round++;if(champ)save.cups++;store()}
  $('#cup').classList.toggle('off',!champ);$('#eT').textContent=champ?'أبطال الحومة!':win?'فوز فريق الإتحاد!':draw?'تعادل':'هذه المرة خسرنا';$('#eS').textContent=line;
  $('#eP').textContent=champ?'الكأس لكم. في الإتحاد قوة.':(p&&mode!=='pens'?`حُسمت بركلات الترجيح ${p[0]}-${p[1]}. `:'')+(cup?win?`تأهلتم إلى ${CONFIG.rounds[save.round]}.`:'أعد المباراة وواصل الطريق.':`أمام ${rival.name}`);
  $('#cont').textContent=champ?'بطولة جديدة':cup&&win?'المباراة التالية':'العب مجددًا';
  lastMsg=champ?`رفعت كأس الحومة مع فريق الإتحاد! النهائي ${line} أمام ${rival.name}.`:`نتيجتي مع فريق الإتحاد ${line} أمام ${rival.name}${p&&mode!=='pens'?` (ترجيح ${p[0]}-${p[1]})`:''}.`;
  if(win){SND.cheer(1);R.party(champ?260:90)}endMode=mode;endChamp=champ;quiet();show('end')}
let endMode,endChamp;
function road(){const r=save.round;$('#roadP').textContent=r>3?'أنتم الأبطال! ابدأوا بطولة جديدة.':`أربع مباريات تفصلك عن الكأس${save.cups?`. كؤوسك: ${save.cups}`:''}`;$('#steps').innerHTML=CONFIG.rivals.map((t,i)=>`<li class="${i<r?'won':i===r?'now':''}"><i style="background:${t.shirt}"></i><span><b>${t.name}</b><small>${CONFIG.rounds[i]}</small></span><small>${i<r?`<bdi>${save.res[i]||''}</bdi>`:''}</small></li>`).join('');$('#next').textContent=r>3?'بطولة جديدة':'ابدأ المباراة'}
const reset=()=>{save.round=0;save.res=[];store()};
const url=()=>CONFIG.shareUrl||(/^https?:/.test(location.href)&&window.top===window?location.href.split('#')[0]:'');
const ACT={cup(){show('road')},reset(){reset();show('road')},next(){if(save.round>3){reset();return show('road')}start('cup',CONFIG.rivals[save.round])},friendly(){start('friendly',CONFIG.rivals[Math.floor(Math.random()*3)])},pens(){m=null;mode='pens';rival=CONFIG.rivals[1+Math.floor(Math.random()*2)];startPens()},help(){show('help')},
  home(){mode=null;m=s=null;quiet();show('menu')},pause(){if(screen===null)show('paused')},resume(){show(null)},sound(){save.muted=!save.muted;store();snd()},soundText(){ACT.sound();show('paused')},
  cont(){if(endMode==='cup'){if(endChamp)reset();m=s=null;mode=null;show('road')}else endMode==='pens'?ACT.pens():ACT.friendly()},
  share(){wasShare=screen;const u=url();$('#msg').textContent=(screen==='end'?lastMsg:'لعبة كرة قدم على المتصفح، بدون تحميل: قُد فريق الإتحاد إلى كأس الحومة.')+'\nهل تقدر عليها؟ '+CONFIG.title+(u?'\n'+u:'');$('#fb').href='https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(u);$('#fb').classList.toggle('off',!u);$('#copy').textContent='انسخ الرسالة والرابط';show('sharer')},
  unshare(){show(wasShare)},copy(){const ok=()=>$('#copy').textContent='تم النسخ، ألصقها في فيسبوك',no=()=>{const r=document.createRange();r.selectNodeContents($('#msg'));const g=getSelection();g.removeAllRanges();g.addRange(r);$('#copy').textContent='النص محدد، انسخه يدويًا'};try{navigator.clipboard.writeText($('#msg').textContent).then(ok,no)}catch(e){no()}}};
const snd=()=>{$('#sound').classList.toggle('muted',save.muted);SND.mute(save.muted)};
document.addEventListener('click',e=>{const b=e.target.closest('button[data-a]');SND.init();if(b){b.blur();ACT[b.dataset.a]()}});

/* ---- controls ---- */
const inp={x:0,y:0},keys=new Set();let sid=null,ox=0,oy=0;const knob=$('#stick i'),stick=$('#stick');
const live=()=>screen===null,release=()=>{sid=null;inp.x=inp.y=0;keys.clear();knob.style.transform='';stick.style.left=stick.style.top=stick.style.bottom='';if(m)m.charge=-1};
const cv=$('#game');cv.addEventListener('pointerdown',e=>{if(!live())return;SND.init();e.preventDefault();if(s)return s.tap(e.clientX<innerWidth*.36?-1:e.clientX>innerWidth*.64?1:0);if(sid===null&&e.clientX<innerWidth*.6){sid=e.pointerId;ox=e.clientX;oy=e.clientY;stick.style.left=ox-63+'px';stick.style.top=oy-63+'px';stick.style.bottom='auto'}});
addEventListener('pointermove',e=>{if(e.pointerId!==sid)return;let x=e.clientX-ox,y=e.clientY-oy;const d=Math.hypot(x,y),M=48;if(d>M){x*=M/d;y*=M/d}knob.style.transform=`translate(${x}px,${y}px)`;inp.x=x/M;inp.y=-y/M});
for(const e of['pointerup','pointercancel'])addEventListener(e,e=>{if(e.pointerId===sid){sid=null;inp.x=inp.y=0;knob.style.transform='';stick.style.left=stick.style.top=stick.style.bottom=''}});
$('#bPass').addEventListener('pointerdown',e=>{e.preventDefault();m&&m.btnPass()});const bs=$('#bShoot');bs.addEventListener('pointerdown',e=>{e.preventDefault();try{bs.setPointerCapture(e.pointerId)}catch(_){}m&&m.btnDown()});for(const e of['pointerup','pointercancel'])bs.addEventListener(e,()=>m&&m.btnUp());
const DIR={ArrowUp:[0,1],KeyW:[0,1],ArrowDown:[0,-1],KeyS:[0,-1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]},kd=()=>{let x=0,y=0;for(const k of keys){x+=DIR[k][0];y+=DIR[k][1]}const d=Math.hypot(x,y)||1;inp.x=x/d;inp.y=y/d};
addEventListener('keydown',e=>{if(e.code==='Escape'||e.code==='KeyP'){if(live())ACT.pause();else if(screen==='paused')ACT.resume();return}if(!live())return;if(DIR[e.code]||e.code==='Space')e.preventDefault();if(e.repeat)return;SND.init();
  if(s){if(s.turn===0){if(e.code==='Space'||e.code==='Enter')s.tap(0)}else if(DIR[e.code])s.tap(DIR[e.code][0]);return}
  if(DIR[e.code]){keys.add(e.code);kd()}else if(e.code==='Space'||e.code==='KeyX')m.btnDown();else if(e.code==='KeyZ'||e.code==='KeyC')m.btnPass()});
addEventListener('keyup',e=>{if(keys.delete(e.code))kd();if((e.code==='Space'||e.code==='KeyX')&&m)m.btnUp()});addEventListener('contextmenu',e=>e.preventDefault());addEventListener('blur',()=>release());
document.addEventListener('visibilitychange',()=>{if(document.hidden)ACT.pause();SND.sleep(document.hidden)});

function frame(n){const dt=Math.min(.05,(n-last)/1000||0);last=n;if(screen!=='menu'){
  if(screen!=='paused'){time+=dt;if(shoutT>0&&(shoutT-=dt)<=0)quiet()}
  const run=screen===null?dt:0;
  if(s){for(let i=0;i<3;i++)if(s.state!=='end')s.step(run/3);if(s.state==='aim'&&(turn!==s.turn||tag!==s.log[0].length+s.log[1].length)){turn=s.turn;tag=s.log[0].length+s.log[1].length;shout(turn?'أنت الحارس: اختر جهتك':'المس حين يكون الهدف في الزاوية',1.9,1)}R.pens(s,[CONFIG.me,rival],time,screen==='paused'?0:dt)}
  else{const M=m||(demo||=Object.assign(new Match(1,()=>{}),{auto:true}));if(m)Object.assign(m.input,inp);const q=m?run:dt;for(let i=0;i<3;i++)M.step(q/3);if(!m&&M.state==='end')demo=null;R.match(M,[CONFIG.me,m?rival:CONFIG.rivals[2]],time,screen==='paused'?0:dt,!!m&&screen===null);if(m&&screen===null)tick()}}
  requestAnimationFrame(frame)}
let tag=-1;
window.GAME={get m(){return m},get s(){return s},save,ACT,start,emit,show};
snd();show('menu');R.build();document.fonts.load('800 20px Alexandria','الإتحاد').then(()=>R.build(),()=>{});requestAnimationFrame(frame);
}
