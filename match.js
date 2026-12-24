/* Match simulation: 5-a-side in a caged pitch. No drawing here. Units are metres; team 0 attacks +y. */
const PW=14.5,PL=22,GW=3.3,GH=2.5,GR=12;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot,rand=(a=1,b=0)=>b+Math.random()*(a-b);
class Match{
  constructor(lv,emit){this.lv=lv;this.emit=emit;this.score=[0,0];this.t=0;this.len=CONFIG.seconds;this.input={x:0,y:0};this.charge=-1;this.shots=[0,0];
    const slots=[[0,-11],[-7.5,-2],[7.5,-2],[0,7]],nums=[1,5,7,11,10];this.pl=[];
    for(let t=0;t<2;t++)for(let i=0;i<5;i++)this.pl.push({t,i,num:nums[i],gk:i===0,s:t?-1:1,slot:i?slots[i-1]:[0,-PL+1],x:0,y:0,vx:0,vy:0,fx:0,fy:t?-1:1,ph:Math.random()*6,skin:Math.floor(rand(4)),hair:Math.floor(rand(4)),stun:0,tack:0,cool:0,kick:0,dive:0,dx:0,think:0,seed:rand(9),sp:0});
    this.ball={x:0,y:0,z:0,vx:0,vy:0,vz:0,own:null,last:null,free:0,shot:null,spin:0};this.kickoff(0)}
  team(t){return this.pl.filter(p=>p.t===t)}
  kickoff(t){for(const p of this.pl){p.x=p.slot[0]*p.s*.9;p.y=p.gk?p.slot[1]*p.s:p.s*(p.i===4?(p.t===t?-1.1:-4.5):p.slot[1]-4);p.vx=p.vy=0;p.stun=p.tack=p.dive=0;p.fx=0;p.fy=p.s;p.party=0}
    const k=this.pl.find(p=>p.t===t&&p.i===4),b=this.ball;Object.assign(b,{x:0,y:0,z:0,vx:0,vy:0,vz:0,last:null,shot:null,free:0});this.give(k);k.grace=1.2;this.state='ready';this.wait=1.1;this.ctrl=this.pl[4];this.lock=0;this.charge=-1}
  give(p){const b=this.ball;b.own=p;b.shot=null;b.last=p;p.grace=.55;p.think=rand(.3,.1);p.hold=0;if(p.t===0&&!p.gk){this.ctrl=p;this.lock=.3}}
  near(t,x,y,skip){let r=null,m=1e9;for(const p of this.pl)if(p.t===t&&p!==skip){const d=hyp(p.x-x,p.y-y);if(d<m){m=d;r=p}}return[r,m]}
  kick(p,vx,vy,vz){const b=this.ball;b.own=null;b.last=p;b.free=.22;b.vx=vx;b.vy=vy;b.vz=vz;b.z=Math.max(b.z,.1);p.kick=.28;const d=hyp(vx,vy)||1;p.fx=vx/d;p.fy=vy/d;this.emit('kick',d)}
  /* How open is a pass from p to q? Higher is better. */
  lane(p,q){const dx=q.x-p.x,dy=q.y-p.y,d=hyp(dx,dy);let c=9;for(const o of this.pl)if(o.t!==p.t){const k=clamp(((o.x-p.x)*dx+(o.y-p.y)*dy)/(d*d),0,1);if(k>.08)c=Math.min(c,hyp(p.x+dx*k-o.x,p.y+dy*k-o.y))}return c}
  pass(p,ax,ay){let best=null,bs=-1e9;const aim=hyp(ax,ay)>.25;for(const q of this.pl)if(q.t===p.t&&q!==p&&!q.gk){const dx=q.x-p.x,dy=q.y-p.y,d=hyp(dx,dy);if(d<2)continue;let s=Math.min(3,this.lane(p,q))*1.2-d*.09+dy*p.s*.1;if(aim)s+=6*(dx*ax+dy*ay)/(d*hyp(ax,ay));if(s>bs){bs=s;best=q}}
    if(!best)return;const d0=hyp(best.x-p.x,best.y-p.y),sp=clamp(9+d0*.75,11,22),T=d0/sp*1.1,tx=clamp(best.x+best.vx*T*.8,-PW+1,PW-1),ty=clamp(best.y+best.vy*T*.8,-PL+1,PL-1),d=hyp(tx-p.x,ty-p.y);
    this.kick(p,(tx-p.x)/d*sp,(ty-p.y)/d*sp,d>15?2.4:.5);this.ball.to=best;if(p.t===0){this.ctrl=best;this.lock=1.3}}
  shoot(p,ax,pow){const gy=p.s*PL,d=hyp(p.x,gy-p.y),sp=16+pow*10,k=this.pl[p.t?0:5];let tx=Math.abs(ax)>.25?clamp(ax*1.2,-1,1)*2.75:(k.x>p.x*.1?-1:1)*rand(2.7,1.3);
    const [,m]=this.near(1-p.t,p.x,p.y),err=(.25+d*.035)*(m<1.5?1.7:1);tx+=(Math.random()+Math.random()-1)*err*1.8;let tz=.3+pow*1.75+(pow>.86?(pow-.86)*9:0)+(Math.random()-.5)*err*.8;tz=Math.max(.15,tz);
    const dx=tx-p.x,dy=gy-p.y,D=hyp(dx,dy),T=D/sp;this.kick(p,dx/D*sp,dy/D*sp,(tz-this.ball.z+.5*GR*T*T)/T);this.ball.shot={t:p.t};this.shots[p.t]++;k.react=k.t?.3-this.lv*.045:.16}
  /* --- player buttons --- */
  btnPass(){if(this.state!=='play')return;const b=this.ball,c=this.ctrl;if(b.own&&b.own.t===0){if(!b.own.gk)this.pass(b.own,this.input.x,this.input.y)}else{const r=this.team(0).filter(p=>!p.gk&&p!==c).sort((p,q)=>hyp(p.x-b.x,p.y-b.y)-hyp(q.x-b.x,q.y-b.y));this.ctrl=r[0];this.lock=.9}}
  btnDown(){if(this.state!=='play')return;const b=this.ball,c=this.ctrl;if(b.own===c)this.charge=0;else if(!(b.own&&b.own.t===0)&&c.tack<=0&&c.cool<=0){let dx=b.x-c.x,dy=b.y-c.y,d=hyp(dx,dy)||1;if(d>4){dx=c.fx;dy=c.fy;d=1}c.tack=.38;c.cool=1;c.tx=dx/d;c.ty=dy/d;this.emit('slide')}}
  btnUp(){if(this.charge>=0&&this.ball.own===this.ctrl&&this.state==='play')this.shoot(this.ctrl,this.input.x,clamp(this.charge/.75,.12,1));this.charge=-1}

  move(p,tx,ty,sp,dt){let dx=tx-p.x,dy=ty-p.y;const d=hyp(dx,dy);if(d<.15){dx=dy=0}else{const k=Math.min(1,d/1.2)*sp/d;dx*=k;dy*=k}this.steer(p,dx,dy,dt)}
  steer(p,vx,vy,dt){const k=Math.min(1,dt*9);p.vx+=(vx-p.vx)*k;p.vy+=(vy-p.vy)*k}
  step(dt){
    this.wait-=dt;const b=this.ball;
    if(this.state==='ready'){if(this.wait<=0){this.state='play';this.emit('whistle')}for(const p of this.pl)p.ph+=dt*2;this.carry(dt);return}
    if(this.state==='goal'){this.fly(dt);for(const p of this.pl){if(p.party){const s=this.scorer;p===s?this.steer(p,Math.sin(this.wait*2)*4,p.s*1.5,dt):this.move(p,s.x+Math.sin(p.seed)*1.6,s.y+Math.cos(p.seed)*1.6,6,dt)}else this.steer(p,0,0,dt);this.integrate(p,dt)}if(this.wait<=0){if(this.t>=this.len)this.end();else this.kickoff(1-this.scoredBy)}return}
    if(this.state!=='play')return;
    this.t+=dt;if(this.charge>=0){this.charge+=dt;if(this.charge>1.05||b.own!==this.ctrl)this.btnUp()}
    this.lock-=dt;
    // automatic player switching in defence
    if(this.lock<=0&&!(b.own&&b.own.t===0&&!b.own.gk)){const px=b.x+b.vx*.25,py=b.y+b.vy*.25,cd=hyp(this.ctrl.x-px,this.ctrl.y-py);let r=null,m=1e9;for(const p of this.team(0))if(!p.gk){const d=hyp(p.x-px,p.y-py)+(p.y>py?1.5:0);if(d<m){m=d;r=p}}if(r!==this.ctrl&&m<cd-1.6){this.ctrl=r;this.lock=.5}}
    const att=b.own?b.own.t:b.last?b.last.t:-1,chaser=[0,1].map(t=>{let r=null,m=1e9;for(const p of this.pl)if(p.t===t&&!p.gk&&p.stun<=0){const T=.3,d=hyp(p.x-b.x-b.vx*T,p.y-b.y-b.vy*T);if(d<m){m=d;r=p}}return r});
    for(const p of this.pl){
      for(const k of['stun','cool','kick','grace','react'])p[k]=Math.max(0,(p[k]||0)-dt);
      if(p.dive>0){p.dive-=dt;p.vx*=1-dt*3;p.vy*=1-dt*6;this.integrate(p,dt);continue}
      if(p.stun>0){this.steer(p,0,0,dt);this.integrate(p,dt);continue}
      if(p.tack>0){p.tack-=dt;p.vx=p.tx*10.5;p.vy=p.ty*10.5;const o=b.own;if(o&&o.t!==p.t&&!(o.grace>.3)&&hyp(p.x-b.x,p.y-b.y)<1.25){if(Math.random()<.9){o.stun=.5;this.give(p);p.tack=0;this.emit('steal',p)}else p.tack=0}else if(p.tack<=0)p.stun=.35;this.integrate(p,dt);continue}
      if(p.gk)this.keeper(p,dt);
      else if(p===this.ctrl&&!this.auto)this.human(p,dt);
      else if(b.own===p)this.dribble(p,dt);
      else this.support(p,dt,att,chaser[p.t]);
      this.integrate(p,dt)}
    // keep bodies apart
    for(let i=0;i<10;i++)for(let j=i+1;j<10;j++){const p=this.pl[i],q=this.pl[j],dx=q.x-p.x,dy=q.y-p.y,d=hyp(dx,dy)||.01;if(d<.8){const k=(.8-d)/2/d;p.x-=dx*k;p.y-=dy*k;q.x+=dx*k;q.y+=dy*k}}
    if(b.own){this.carry(dt);this.duel(dt)}else this.fly(dt);
    if(this.state==='play'&&this.t>=this.len&&!b.shot)this.end()}
  end(){this.state='end';this.emit('end')}
  integrate(p,dt){p.x=clamp(p.x+p.vx*dt,-PW+.4,PW-.4);p.y=clamp(p.y+p.vy*dt,-PL+.4,PL-.4);const s=hyp(p.vx,p.vy);p.sp=s;p.ph+=dt*(2+s*2.1);if(s>.6&&p.kick<=0&&!p.dive){const k=Math.min(1,dt*11),fx=p.fx+(p.vx/s-p.fx)*k,fy=p.fy+(p.vy/s-p.fy)*k,d=hyp(fx,fy)||1;p.fx=fx/d;p.fy=fy/d}}
  human(p,dt){const b=this.ball,i=this.input,m=hyp(i.x,i.y);
    if(m>.15){const s=(b.own===p?6.5:7.1)*Math.min(1,m*1.15)*(this.charge>=0?.65:1);this.steer(p,i.x/m*s,i.y/m*s,dt)}
    else if(b.own===p||b.own)this.steer(p,0,0,dt);else this.chase(p,6.8,dt)}
  chase(p,sp,dt){const b=this.ball;let T=0;for(let k=0;k<3;k++)T=hyp(b.x+b.vx*T*.75-p.x,b.y+b.vy*T*.75-p.y)/sp;T=Math.min(T,1.3);this.move(p,clamp(b.x+b.vx*T*.75,-PW+.5,PW-.5),clamp(b.y+b.vy*T*.75,-PL+.5,PL-.5),sp,dt)}
  speed(p){return p.t?5.5+this.lv*.32:6.1}
  dribble(p,dt){const b=this.ball,gy=p.s*PL,d=hyp(p.x,gy-p.y),[,press]=this.near(1-p.t,p.x+p.fx*.6,p.y+p.fy*.6),sk=p.t?this.lv/3:.5;p.think-=dt;p.hold+=dt;
    if(p.think<=0){p.think=.22;const clear=d<8.5+sk*4&&Math.abs(p.x)<9;
      if(clear&&Math.random()<(d<7?.65:.18+sk*.14))return this.shoot(p,rand(1,-1),rand(.75,.25));
      if((press<2.3&&Math.random()<.3+sk*.3)||(p.hold>2.4&&Math.random()<.35)){let ok=false;for(const q of this.pl)if(q.t===p.t&&q!==p&&!q.gk&&this.lane(p,q)>1.5)ok=true;if(ok)return this.pass(p,0,p.s*.2)}}
    let vx=-p.x*.09,vy=p.s;for(const o of this.pl)if(o.t!==p.t){const dx=p.x-o.x,dy=p.y-o.y,e=hyp(dx,dy);if(e<4&&(o.y-p.y)*p.s>-1){const k=(4-e)/4*1.5;vx+=(dx/e||p.seed-4)*k+(dx>=0?1:-1)*k*.5;vy+=dy/e*k*.35}}
    const m=hyp(vx,vy)||1,s=this.speed(p)*.94;this.steer(p,vx/m*s,vy/m*s,dt)}
  support(p,dt,att,ch){const b=this.ball,o=b.own;
    if(p===ch&&!(o&&o.t===p.t)&&!(p.t===0&&p!==this.ctrl&&o&&hyp(p.x-this.ctrl.x,p.y-this.ctrl.y)<5)){if(!o)return this.chase(p,this.speed(p)*1.05,dt);
      const lead=.35;return this.move(p,o.x+o.vx*lead,o.y+o.vy*lead-p.s*.7,this.speed(p),dt)}
    if(b.to===p&&!o)return this.chase(p,6.4,dt);
    const a=att===p.t,w=Math.sin(this.t*.8+p.seed)*1.6;let x=p.slot[0]*p.s*(a?1.15:.7)+b.x*(a?.12:.4)+w,y=(p.slot[1]+b.y*p.s*(a?.62:.6)+(a?6:-3.5))*p.s+w;
    if(!a&&p.i===1){x=b.x*.55;y=(b.y-p.s*PL)*.0+(b.y+(-p.s*PL-b.y)*.5)}
    if(a&&o)for(const q of this.pl)if(q.t!==p.t){const dx=x-q.x,e=hyp(dx,y-q.y);if(e<2.5)x+=(dx>=0?1:-1)*1.8}
    this.move(p,clamp(x,-PW+1.5,PW-1.5),clamp(y,-PL+2.5,PL-2.5),this.speed(p)*.92,dt)}
  keeper(p,dt){const b=this.ball,gy=-p.s*PL,ly=gy+p.s*.9,sk=p.t?this.lv/3:.75;
    if(b.own===p){this.steer(p,0,0,dt);p.fx=0;p.fy=p.s;p.hold+=dt;if(p.hold>.9)this.pass(p,0,0);return}
    const s=b.shot;if(s&&s.t!==p.t){if(p.react>0)return this.steer(p,0,0,dt);const T=(ly-b.y)/(b.vy||1e-6);if(T>0&&T<1.6){const x=clamp(b.x+b.vx*T,-GW-.3,GW+.3),d=x-p.x,sp=3+sk*2.3;this.steer(p,Math.sign(d)*Math.min(Math.abs(d)/Math.max(T,.06),sp),(ly-p.y)*4,dt);p.fx=0;p.fy=p.s;if(T<.24&&Math.abs(d)>.55){p.dive=.55;p.dx=Math.sign(d);p.vx=Math.sign(d)*(sp+1.8)}return}}
    if(!b.own&&!s&&Math.abs(b.x)<6.5&&Math.abs(b.y-gy)<5.5){const[,m]=this.near(1-p.t,b.x,b.y);if(hyp(p.x-b.x,p.y-b.y)<m+.6)return this.chase(p,6,dt)}
    const far=Math.abs(b.y-gy),out=clamp(far*.09,.6,1.5)+(b.own&&b.own.t!==p.t&&far<7?.9:0);this.move(p,clamp(b.x*(far<9?.42:.22),-2.3,2.3),gy+p.s*out,3.6+sk,dt);if(p.sp<1){p.fx=0;p.fy=p.s}}
  carry(dt){const b=this.ball,p=b.own;if(!p)return;const k=Math.min(1,dt*16),side=p.gk?0:.62,lead=p.gk?.45:.72+Math.max(0,Math.sin(p.ph))*.05*p.sp;b.x+=(p.x+p.fx*lead+p.fy*side-b.x)*k;b.y+=(p.y+p.fy*lead-p.fx*side-b.y)*k;b.z+=((p.gk?1.1:0)-b.z)*k;b.vx=p.vx;b.vy=p.vy;b.vz=0;b.spin+=(p.sp||0)*dt*2;b.x=clamp(b.x,-PW+.25,PW-.25);b.y=clamp(b.y,-PL+.25,PL-.25)}
  duel(dt){const b=this.ball,o=b.own;if(o.gk||o.grace>0)return;for(const p of this.pl)if(p.t!==o.t&&p.stun<=0&&!p.dive){const d=hyp(p.x-b.x,p.y-b.y);if(d<1.05){const r=p.gk?4:p===this.ctrl?2.2:p.t?.75+this.lv*.42:.8;if(Math.random()<r*dt){o.stun=.4;this.give(p);this.emit('steal',p);return}}}}
  fly(dt){const b=this.ball,oy=b.y;b.free-=dt;b.spin+=hyp(b.vx,b.vy)*dt*1.4;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.vz-=GR*dt;
    if(b.z<0){b.z=0;b.vz=b.vz<-1.6?-b.vz*.52:0;b.vx*=.93;b.vy*=.93}if(b.z<.05){const f=1-dt*.75;b.vx*=f;b.vy*=f}
    if(this.state==='goal'){const g=Math.sign(b.y);if(Math.abs(b.y)>PL+1.35){b.y=g*(PL+1.35);b.vy*=-.12;b.vx*=.4}b.x=clamp(b.x,-GW+.2,GW-.2);b.vx*=1-dt*2;b.vy*=1-dt*2;return}
    if(Math.abs(b.x)>PW-.2){b.x=Math.sign(b.x)*(PW-.2);b.vx*=-.6;b.shot=null;this.emit('board',hyp(b.vx,b.vy))}
    if(Math.abs(b.y)>PL){const ax=Math.abs(b.x),g=Math.sign(b.y);
      if(ax<GW-.12&&b.z<GH-.12){const t=g>0?0:1;this.score[t]++;this.scoredBy=t;const own=b.last.t!==t;this.scorer=own?this.near(t,b.x,b.y)[0]:b.last;this.state='goal';this.wait=3.4;for(const p of this.pl)if(p.t===t&&!p.gk)p.party=1;b.shot=null;this.emit('goal',{t,p:this.scorer,own});return}
      const post=(Math.abs(ax-GW)<.2&&b.z<GH+.1)||(ax<GW&&Math.abs(b.z-GH)<.16);b.y=g*PL;b.vy*=-.55;b.shot=null;this.emit(post?'post':'board',hyp(b.vx,b.vy))}
    // keeper saves
    if(b.shot){const k=this.pl[b.shot.t?0:5],ky=k.y;if((oy-ky)*(b.y-ky)<=0||Math.abs(b.y-ky)<.5){const d=Math.abs(b.x-k.x),reach=k.dive>0?1.25:.8;if(d<reach&&b.z<2.45){const v=hyp(b.vx,b.vy);b.shot=null;this.emit('save',k);if(v<20.5&&Math.random()<.65){k.dive=Math.min(k.dive,.3);this.give(k)}else{b.vx=(b.x>=k.x?1:-1)*rand(9,4);b.vy=k.s*rand(8,3);b.vz=rand(4,1);b.free=.15;b.last=k}return}}}
    if(b.free>0||b.z>1.7)return;let r=null,m=1;const v=hyp(b.vx,b.vy);
    for(const p of this.pl){if(p.stun>0||p.dive>0||(p===b.last&&p.kick>0))continue;const d=hyp(p.x-b.x,p.y-b.y),R=b.shot?.5:p===b.to?1.1:p.t===b.last?.t?.95:v>15?.6:.8;if(d<R&&d<m){m=d;r=p}}
    if(r){if(b.shot&&!r.gk){b.vx=-b.vx*.3+rand(3,-3);b.vy*=-.25;b.vz=2;b.shot=null;b.free=.2;b.last=r;this.emit('board',9);return}this.give(r);b.to=null;this.emit('trap')}}
}

/* Penalty shoot-out. Kicks always go to the far goal. Turn 0: we shoot at the moving target. Turn 1: we choose a side to dive. */
class Pens{
  constructor(lv,emit){this.lv=lv;this.emit=emit;this.log=[[],[]];this.turn=0;this.begin()}
  begin(){this.state='aim';this.t=0;this.x=0;this.z=1.2;this.ball={x:0,y:PL-9,z:0,spin:0};this.k={x:0,y:PL-.5,dive:0,dx:0,lean:0,hi:.5};this.p={x:-1,y:PL-11.4};this.pick=null;this.res=null;
    const r=Math.random();this.side=r<.4?-1:r<.8?1:0;this.tell=Math.random()<.78-this.lv*.1?this.side:-this.side}
  target(){const n=this.log[0].length,s=1.7+this.lv*.22+n*.12;return[Math.sin(this.t*s)*3.7,1.42+Math.sin(this.t*s*1.63+1)*1.45]}
  tap(side){if(this.state!=='aim'||this.t<.35)return;if(this.turn===0){const[x,z]=this.target();this.go(x,Math.max(.15,z))}else this.pick=side}
  go(x,z){this.state='run';this.r=0;this.tx=x;this.tz=z;const L=this.lv;
    if(this.turn===0){const g=Math.random()<.42+L*.07?Math.sign(Math.round(x/1.5)):Math.floor(rand(3))-1;this.k.go=g}else this.k.go=this.pick??0}
  step(dt){this.t+=dt;const k=this.k,b=this.ball;
    if(this.state==='aim'&&this.turn===1&&this.t>2.1)this.go(this.side*rand(2.8,1.7)+(this.side?0:rand(.5,-.5)),rand(2.1,.3));
    if(this.state==='run'){this.r+=dt;const q=Math.min(1,this.r/.55);this.p.x=-1+q*.75;this.p.y=PL-11.4+q*1.9;if(q>=1){this.state='fly';this.r=0;this.emit('kick',20)}}
    else if(this.state==='fly'){this.r+=dt;const q=this.r/.46;b.x=this.tx*q;b.y=PL-9+9*q;b.z=this.tz*q+Math.sin(Math.min(1,q)*Math.PI)*.35;b.spin+=dt*20;k.dx=k.go;k.dive=Math.min(1,q*1.15);k.x=k.go*2.05*Math.min(1,q);
      if(q>=1)this.judge()}
    else if(this.state==='done'){this.r+=dt;if(this.res==='goal'){b.y=Math.min(PL+1.3,b.y+dt*9);b.z=Math.max(0,b.z-dt*3*this.r)}else if(this.res==='save'){b.x+=dt*4*(b.x>=0?1:-1);b.y-=dt*5;b.z=Math.max(0,b.z-dt*4)}else{b.y+=this.res==='post'?-dt*7:dt*12;b.z=this.res==='post'?Math.max(0,b.z-dt*3):b.z+dt*1.5}
      if(this.r>1.7)this.after()}}
  judge(){const x=this.tx,z=this.tz,ax=Math.abs(x);let r='goal';if(ax>GW+.12||z>GH+.12)r='miss';else if(ax>GW-.14||z>GH-.14)r='post';else{const zone=ax<1.05?0:Math.sign(x);if(zone===this.k.go){const tough=ax>2.65||z>2;if(Math.random()<(this.turn?(tough?.72:.95):(tough?.3:.88)))r='save'}}
    this.res=r;this.state='done';this.r=0;this.log[this.turn].push(r==='goal'?1:0);this.emit('pen',{r,turn:this.turn})}
  sum(t){return this.log[t].reduce((a,b)=>a+b,0)}
  after(){const[a,b]=this.log,N=Math.max(3,a.length,b.length),A=this.sum(0),B=this.sum(1);let w=null;if(A>B+N-b.length)w=0;else if(B>A+N-a.length)w=1;else if(a.length===b.length&&a.length>=3&&A!==B)w=A>B?0:1;
    if(w!==null){this.state='end';this.emit('pensEnd',w);return}this.turn=1-this.turn;this.begin()}
}
