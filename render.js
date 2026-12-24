/* Pseudo-3D canvas renderer: everything on the pitch is drawn from code. */
const TAU=Math.PI*2,INK='#10211b';
const R=(()=>{const cv=document.getElementById('game'),c=cv.getContext('2d');let W=1,H=1,D=1,f=1,hy=.5;const cam={x:0,y:-10,z:11,a:.62,cos:1,sin:0};
  const size=()=>{const r=cv.getBoundingClientRect();D=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;cv.width=W*D;cv.height=H*D};addEventListener('resize',size);size();
  const P=(x,y,z)=>{const dy=y-cam.y,dz=z-cam.z,d=Math.max(.4,dy*cam.cos-dz*cam.sin),u=dy*cam.sin+dz*cam.cos;return[W/2+f*(x-cam.x)/d,H*hy-f*u/d,f/d]};
  const poly=(pts,fill,stroke,lw)=>{c.beginPath();for(const p of pts){const q=P(...p);c.lineTo(q[0],q[1])}c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}};
  // draw an image on an upright wall from (x0,y0) to (x1,y1); image left edge is at the first point
  const wall=(img,x0,y0,x1,y1,z0,z1,n=1)=>{for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,ya=y0+(y1-y0)*a,yb=y0+(y1-y0)*b;if(Math.min(ya,yb)<cam.y+1)continue;const xa=x0+(x1-x0)*a,xb=x0+(x1-x0)*b,p=P(xa,ya,z1),q=P(xb,yb,z1),r=P(xa,ya,z0),r2=P(xb,yb,z0),w=img.width/n,h=img.height;if(Math.max(p[0],q[0])<0||Math.min(p[0],q[0])>W)continue;
      const vx=(r[0]-p[0]+r2[0]-q[0])/2,vy=(r[1]-p[1]+r2[1]-q[1])/2;c.save();c.transform((q[0]-p[0])/w,(q[1]-p[1])/w,vx/h,vy/h,p[0],p[1]);c.drawImage(img,i*w,0,w,h,0,0,w+.6,h);c.restore()}};
  const mk=(w,h,fn)=>{const k=document.createElement('canvas');k.width=w;k.height=h;fn(k.getContext('2d'),w,h);return k};
  const star=(x,cx,cy,r,q,n,col)=>{x.beginPath();for(let i=0;i<n*2;i++){const a=i*Math.PI/n-Math.PI/2,d=i%2?r*q:r;x.lineTo(cx+Math.cos(a)*d,cy+Math.sin(a)*d)}x.closePath();x.fillStyle=col;x.fill()};
  const zel=(x,x0,w,h)=>{x.save();x.beginPath();x.rect(x0,0,w,h);x.clip();x.fillStyle='#f6efdc';x.fillRect(x0,0,w,h);const s=h/2;for(let i=-1;i<w/s+1;i++)for(let j=0;j<3;j++){star(x,x0+i*s,j*s,s*.5,.72,8,(i+j)&1?'#0b7a43':'#b9202c');star(x,x0+i*s,j*s,s*.22,.72,8,'#e6b84a')}x.restore()};
  let art;const crest=(x,s)=>{x.save();x.scale(s,s);const sh=()=>{x.beginPath();x.moveTo(0,-50);x.quadraticCurveTo(22,-40,42,-42);x.bezierCurveTo(46,6,30,38,0,54);x.bezierCurveTo(-30,38,-46,6,-42,-42);x.quadraticCurveTo(-22,-40,0,-50);x.closePath()};
    sh();x.fillStyle='#0b7a43';x.fill();x.save();x.clip();x.fillStyle='#b9202c';x.fillRect(0,-60,60,130);x.fillStyle='#fff';x.fillRect(-60,-34,120,20);x.restore();sh();x.strokeStyle='#e6b84a';x.lineWidth=6;x.stroke();x.fillStyle='#0b7a43';x.font='800 17px Alexandria,Tahoma';x.textAlign='center';x.textBaseline='middle';x.fillText('الإتحاد',0,-24);
    x.beginPath();x.arc(0,16,21,0,TAU);x.fillStyle='#fff';x.fill();x.strokeStyle='#10211b';x.lineWidth=2;x.stroke();star(x,0,16,12,.72,8,'#0b7a43');star(x,0,16,6,.72,8,'#e6b84a');for(let i=0;i<5;i++){const a=i*TAU/5-Math.PI/2;star(x,Math.cos(a)*17,16+Math.sin(a)*17,4,.6,5,'#b9202c')}x.restore()};
  const build=()=>{const txt=(x,s,cx,cy,size,col)=>{x.fillStyle=col;x.font=`800 ${size}px Alexandria,Tahoma`;x.textAlign='center';x.textBaseline='middle';x.fillText(s,cx,cy)};
    const flag=(x,x0,y0,w,h)=>{x.fillStyle='#0b7a43';x.fillRect(x0,y0,w/2,h);x.fillStyle='#fff';x.fillRect(x0+w/2,y0,w/2,h);const a=x0+w/2,b=y0+h/2,r=h*.27;x.fillStyle='#d21034';x.beginPath();x.arc(a,b,r,.75,TAU-.75);x.arc(a+r*.28,b,r*.78,TAU-.95,.95,true);x.fill();x.save();x.translate(a+r*.42,b);x.rotate(-Math.PI/2);star(x,0,0,r*.5,.4,5,'#d21034');x.restore()};
    const board=(s,g)=>mk(640,96,(x,w,h)=>{x.fillStyle=g?'#0b6b3c':'#f6f1e2';x.fillRect(0,0,w,h);zel(x,0,72,h);zel(x,w-72,72,h);txt(x,s,w/2,h/2+4,50,g?'#fff':'#0b6b3c');x.fillStyle='#e6b84a';x.fillRect(0,0,w,5);x.fillRect(0,h-5,w,5)});
    art={boards:[board('الحومة ستاديوم'),board('في الإتحاد قوة',1),board('فريق الإتحاد'),board('طريق الإتحاد',1)],flag:mk(180,120,(x,w,h)=>flag(x,0,0,w,h)),
      banner:mk(560,150,(x,w,h)=>{x.fillStyle='#0b7a43';x.fillRect(0,0,w,h);x.strokeStyle='#e6b84a';x.lineWidth=6;x.strokeRect(5,5,w-10,h-10);txt(x,'فريق الإتحاد',w/2,h/2+5,54,'#fff');for(const a of[62,w-62]){x.save();x.translate(a,h/2);crest(x,1.05);x.restore()}}),
      crest:mk(120,140,(x)=>{x.translate(60,68);crest(x,1.2)}),
      glow:mk(256,256,(x)=>{const g=x.createRadialGradient(128,128,4,128,128,128);g.addColorStop(0,'#ffffffee');g.addColorStop(.18,'#e6f4ff88');g.addColorStop(1,'#cfe8ff00');x.fillStyle=g;x.fillRect(0,0,256,256)}),
      net:null}};
  const rn=i=>{const x=Math.sin(i*127.1+3.3)*43758.5453;return x-Math.floor(x)};
  const walls=['#6d5a52','#5f4c4a','#7a6656','#574548','#6a5a5c'];
  function block(i,x0,y0,x1,y1,h){ // façade between two ground points
    const col=walls[Math.floor(rn(i)*5)],L=hyp(x1-x0,y1-y0),n=Math.max(2,Math.round(L/2.6)),fl=Math.round(h/3);poly([[x0,y0,0],[x1,y1,0],[x1,y1,h],[x0,y0,h]],col);poly([[x0,y0,h-.35],[x1,y1,h-.35],[x1,y1,h],[x0,y0,h]],'#8f7a68');
    const at=t=>[x0+(x1-x0)*t,y0+(y1-y0)*t];for(let a=0;a<n;a++)for(let k=1;k<fl;k++){const s=i*50+a*7+k,lit=rn(s)>.45,p=at((a+.32)/n),q=at((a+.68)/n),z=k*3+.2;poly([[...p,z],[...q,z],[...q,z+1.75],[...p,z+1.75]],lit?'#ffc766':'#25303f','#6b4a35',1);
      if(rn(s+9)>.5){const u=at((a+.18)/n),v=at((a+.82)/n);poly([[...u,z-.1],[...v,z-.1],[...v,z+.75],[...u,z+.75]],'#1d2a2a88','#1a2422',1.2)}}}
  function fans(x0,y0,x1,y1,n,t,seed,jump){for(let i=0;i<n;i++){const k=(i+.5)/n,x=x0+(x1-x0)*k,y=y0+(y1-y0)*k;if(y<cam.y+3)continue;const r=rn(i+seed),z=1.15+Math.abs(Math.sin(t*(jump?9:4)+r*9))*(jump?.45:.14),[a,b,s]=P(x,y,z);if(a<-20||a>W+20)continue;const col=['#fff','#0b7a43','#c8202f','#e9e2cf','#17323a'][Math.floor(rn(i+seed+40)*5)];c.fillStyle=col;c.beginPath();c.roundRect(a-s*.3,b-s*.15,s*.6,s*.75,s*.2);c.fill();c.fillStyle=['#c98d62','#e3b089','#9a633f','#d6a077'][i&3];if(jump||r>.72){c.lineWidth=s*.15;c.lineCap='round';c.strokeStyle=c.fillStyle;c.beginPath();c.moveTo(a-s*.24,b);c.lineTo(a-s*.38,b-s*.75);c.moveTo(a+s*.24,b);c.lineTo(a+s*.38,b-s*.75);c.stroke()}c.beginPath();c.arc(a,b-s*.36,s*.24,0,TAU);c.fill();c.fillStyle='#241712';c.beginPath();c.arc(a,b-s*.42,s*.24,Math.PI,0);c.fill()}}
  function scene(t,jump){
    const hz=P(0,400,0)[1],g=c.createLinearGradient(0,Math.min(0,hz-H*.6),0,Math.max(10,hz));g.addColorStop(0,'#0b1838');g.addColorStop(.6,'#33385f');g.addColorStop(1,'#c07a5c');c.fillStyle=g;c.fillRect(0,0,W,H);
    c.fillStyle='#fff';for(let i=0;i<40;i++){c.globalAlpha=.3+.5*rn(i+70);const y=hz-H*.9*rn(i+99)-60;c.fillRect((rn(i)*W-cam.x*4+W)%W,y,1.6,1.6)}c.globalAlpha=1;
    const far=PL+7;const yb=cam.y+.6;c.fillStyle='#2b2a30';c.fillRect(0,Math.max(0,P(0,far,0)[1]),W,H);
    let x=-34;for(let i=0;i<9;i++){const w=7+rn(i)*3;block(i,x,far+(i%2)*1.2,x+w,far+(i%2)*1.2,7+rn(i+20)*5);x+=w}
    for(const s of[-1,1]){let y=far;for(let i=0;i<6;i++){const l=7+rn(i+s*9+30)*2;const X=s*(PW+6.5);if(y-l>yb-6){const y0=Math.max(y-l,yb+2.5);if(y0<y-1)block(i+40+s*20,X,y,X,y0,9+rn(i+s*7+60)*4)}y-=l}}
    // floodlights
    for(const[sx,sy]of[[-1,PL+3],[1,PL+3],[-1,2],[1,2]]){if(sy<cam.y+4)continue;const X=sx*(PW+3.8),a=P(X,sy,0),b=P(X,sy,11.5);c.strokeStyle='#7d8a92';c.lineWidth=Math.max(2,a[2]*.2);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke();const s=b[2];c.fillStyle='#2b3640';c.fillRect(b[0]-s*1.4,b[1]-s*.9,s*2.8,s*1.8);c.fillStyle='#fff';for(let i=0;i<4;i++)for(let j=0;j<3;j++){c.beginPath();c.arc(b[0]-s*1.02+i*s*.68,b[1]-s*.55+j*s*.55,s*.22,0,TAU);c.fill()}c.globalCompositeOperation='lighter';c.drawImage(art.glow,b[0]-s*6,b[1]-s*6,s*12,s*12);c.globalCompositeOperation='source-over'}
    // turf with mowing stripes
    const y0=Math.max(-PL-3,yb);poly([[-PW-1.6,y0,0],[PW+1.6,y0,0],[PW+1.6,PL+2.4,0],[-PW-1.6,PL+2.4,0]],'#8a3f34');
    const lo=Math.max(-PL-1.8,yb);for(let i=0;i<14;i++){const a=-PL+i*PL/7,b=a+PL/7,A=Math.max(i?a:-PL-1.8,lo),B=i===13?PL+1.8:b;if(B>A)poly([[-PW-.1,A,0],[PW+.1,A,0],[PW+.1,B+.03,0],[-PW-.1,B+.03,0]],i%2?'#1f7436':'#288442')}
    const ln=(pts)=>{c.strokeStyle='#ffffffd8';c.lineJoin='round';c.beginPath();let m=0,on=0;for(const p of pts){if(p[1]<yb){on=0;continue}const q=P(p[0],p[1],0);on?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]);on=1;m=Math.max(m,q[2])}c.lineWidth=Math.max(1.3,m*.075);c.stroke()};
    const seg=(a,b,n=14)=>Array.from({length:n+1},(_,i)=>[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n]),w=PW-.3,l=PL-.05;
    for(const s of[-w,w])for(let i=0;i<30;i++)ln([[s,-l+i*l/15],[s,-l+(i+1)*l/15]]);ln(seg([-w,0],[w,0]));ln(Array.from({length:33},(_,i)=>[Math.cos(i*TAU/32)*3.6,Math.sin(i*TAU/32)*3.6]));
    for(const s of[-1,1]){ln(seg([-w,s*l],[w,s*l]));ln([...seg([-6.5,s*l],[-6.5,s*(l-5.5)]),...seg([-6.5,s*(l-5.5)],[6.5,s*(l-5.5)]),...seg([6.5,s*(l-5.5)],[6.5,s*l])]);ln(Array.from({length:13},(_,i)=>{const a=.35+i*(Math.PI-.7)/12;return[Math.cos(a)*2.6,s*(l-5.5-Math.sin(a)*1.9+.65)]}));const q=P(0,s*(PL-9),0);if(s*(PL-9)>yb){c.fillStyle='#fff';c.beginPath();c.ellipse(q[0],q[1],q[2]*.13,q[2]*.07,0,0,TAU);c.fill()}}
    // floodlight pools
    c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.26;for(const x of[-7,7]){const q=P(x,cam.y+17,0);c.drawImage(art.glow,q[0]-q[2]*12,q[1]-q[2]*6,q[2]*24,q[2]*12)}c.restore();
    // supporters, boards, fence
    fans(-PW-1,PL+3.4,PW+1,PL+3.4,34,t,5,jump);fans(-PW,PL+2.4,PW,PL+2.4,30,t,90,jump);for(const s of[-1,1]){fans(s*(PW+2.5),PL+1,s*(PW+2.5),-PL,46,t,200+s*60,jump);fans(s*(PW+1.6),PL+1,s*(PW+1.6),-PL,44,t,400+s*60,jump)}
    const by=PL+1.7,bx=PW+.55;for(let i=0;i<4;i++){const a=-bx+i*bx/2;wall(art.boards[i],a,by,a+bx/2,by,0,1.1)}
    for(let i=0;i<6;i++){const L=2*PL/6,a=-PL+i*L;wall(art.boards[(i+1)%4],-bx,a,-bx,a+L,0,1.1,5);wall(art.boards[(i+2)%4],bx,a+L,bx,a,0,1.1,5)}
    c.strokeStyle='#4f7a72';const pole=(x,y)=>{if(y<yb)return;const a=P(x,y,0),b=P(x,y,4.4);c.lineWidth=Math.max(1,a[2]*.09);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()};
    for(let i=0;i<=8;i++)pole(-bx+i*bx/4,by);for(let i=0;i<=10;i++)for(const s of[-1,1])pole(s*bx,-PL+i*(PL+by)/10);
    c.globalAlpha=.32;c.lineWidth=.8;for(let i=0;i<=46;i++){const x=-bx+i*bx/23,a=P(x-1.4,by,1.1),b=P(x+1.4,by,4.4),d=P(x+1.4,by,1.1),e=P(x-1.4,by,4.4);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.moveTo(d[0],d[1]);c.lineTo(e[0],e[1]);c.stroke()}c.globalAlpha=1;
    wall(art.flag,-12.6,by,-9.6,by,2.1,4.1);wall(art.flag,9.6,by,12.6,by,2.1,4.1);wall(art.banner,-8.9,by,-4,by,2.5,3.8);wall(art.banner,4,by,8.9,by,2.5,3.8);
    for(const s of[-1,1])for(const[y,im,l]of[[14,'flag',3],[6,'banner',5.5],[-3,'flag',3],[-12,'banner',5.5]])s<0?wall(art[im],-bx,y,-bx,y+l,2.1,s&&im==='flag'?4.1:3.6,4):wall(art[im],bx,y+l,bx,y,2.1,im==='flag'?4.1:3.6,4);
  }
  function goal(s,a=1){const y=s*PL,yb=y+s*1.5;if(y<cam.y+1)return;c.save();c.globalAlpha=a;c.strokeStyle='#ffffff77';c.lineWidth=1;c.beginPath();const L=(p,q)=>{p=P(...p);q=P(...q);c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1])};
    for(let i=0;i<=16;i++){const x=-GW+i*GW/8;L([x,yb,0],[x,yb,GH*.86]);L([x,yb,GH*.86],[x,y,GH])}for(let i=0;i<=6;i++){const z=i*GH*.86/6;L([-GW,yb,z],[GW,yb,z]);for(const x of[-GW,GW])L([x,yb,z],[x,y,z*1.16])}for(let i=1;i<4;i++)for(const x of[-GW,GW])L([x,y+s*i*.4,0],[x,y+s*i*.4,GH*(1-.035*i)]);c.stroke();
    const k=P(0,y,1)[2];for(const[col,w]of[[INK,.2],['#fff',.13]]){c.strokeStyle=col;c.lineWidth=k*w+(col===INK?2:0);c.lineCap='round';c.lineJoin='round';c.beginPath();for(const p of[[-GW,y,0],[-GW,y,GH],[GW,y,GH],[GW,y,0]]){const q=P(...p);c.lineTo(q[0],q[1])}c.stroke()}c.restore()}
  const SK=['#e0a67a','#c68657','#f0c39c','#9a5f3a'],HR=['#1d1411','#2b1a12','#120d0c','#4a2c18'];
  /* A player is a small 3D skeleton (feet, knees, hips, hands, head), so any facing looks right. */
  function player(p,kit,o={}){
    const S=1.12,fx=p.fx,fy=p.fy,rx=fy,ry=-fx,[bx,by,k]=P(p.x,p.y,0);if(bx<-90||bx>W+90||by<-60)return;const lean=p.dive>0?p.dx*1.25*Math.min(1,p.dive*6):0,sp=p.sp||0,run=Math.min(1,sp/5.5),air=p.dive>0?.55:0;
    c.fillStyle='#04180c55';for(const q of[-1,1]){c.beginPath();c.ellipse(bx+q*k*.42,by,k*.7,k*.17,q*.12,0,TAU);c.fill()}
    c.save();if(lean||p.tack>0){c.translate(bx,by);c.rotate(p.tack>0?(p.tx>=0?-.85:.85):lean);c.translate(-bx,-by-air*k*.7)}
    const T=(r,f,z)=>P(p.x+(rx*r+fx*f)*S,p.y+(ry*r+fy*f)*S,z*S),line=(pts,w,col)=>{const w1=Math.max(1.5,w*k*S);for(const[cc,ww]of[[INK,w1+Math.max(1.6,k*.07)],[col,w1]]){c.strokeStyle=cc;c.lineWidth=ww;c.lineCap=c.lineJoin='round';c.beginPath();for(const q of pts)c.lineTo(q[0],q[1]);c.stroke()}};
    const kitS=p.gk?kit.gk:kit.shirt,shorts=p.gk?'#1c2626':kit.shorts,skin=SK[p.skin],up=o.up||p.party||p.dive>0,bob=Math.abs(Math.sin(p.ph))*.07*run,idle=Math.sin(p.ph)*.012;
    const leg=s=>{const a=p.ph+(s>0?0:Math.PI);let ft=Math.sin(a)*.52*run,fz=.08+Math.max(0,Math.cos(a))*.34*run;if(p.kick>0&&s>0){const q=1-p.kick/.28;ft=-.35+q*1.1;fz=.12+q*.35}const hip=T(s*.13,0,.82+bob),knee=T(s*.15,ft*.5+.13*run+.03,.45+fz*.35),foot=T(s*.15,ft,fz);line([knee,foot],.13,p.gk?kit.gk:kit.sock);line([hip,[(hip[0]+knee[0])/2+(knee[0]-hip[0])*.3,(hip[1]+knee[1])/2+(knee[1]-hip[1])*.3]],.25,shorts);line([foot,T(s*.15,ft+.14,fz*.9)],.13,p.gk?'#ffe14d':'#e8f13a')};
    const arm=s=>{const a=p.ph+(s>0?Math.PI:0),q=Math.sin(a)*.42*run,sh=T(s*.31,0,1.42+bob),el=up?T(s*.52,.05,1.72):T(s*.45,q*.4-.05,1.16+bob),ha=up?T(s*.5,.08,2.15+Math.sin(p.ph*2)*.05):T(s*.42,q+.12*run,.98+Math.max(0,q)*.5+bob);line([el,ha],.12,p.gk?'#f4f4f4':skin);line([sh,el],.18,kitS)};
    const near=ry<0?1:-1;leg(-near);arm(-near);leg(near);
    const a=T(-.22,0,.9+bob),b=T(.22,0,.9+bob),d=T(.27,0,1.44+bob),e=T(-.27,0,1.44+bob),tor=(col,w)=>{c.beginPath();for(const q of[a,b,d,e])c.lineTo(q[0],q[1]);c.closePath();c.lineWidth=w;c.lineJoin='round';c.strokeStyle=col;c.fillStyle=col;c.stroke();c.fill()};
    tor(INK,k*.27+Math.max(1.6,k*.07));tor(kitS,k*.27);const m=T(0,0,1.2+bob);if(!p.gk){c.strokeStyle=kit.trim;c.lineWidth=k*.09;c.beginPath();c.moveTo(a[0]-0,a[1]+k*.02);c.lineTo(b[0],b[1]+k*.02);c.stroke()}
    if(k>17&&Math.abs(fy)>.35){c.fillStyle=p.gk?INK:kit.num;c.font=`800 ${k*.46}px Alexandria,Arial`;c.textAlign='center';c.textBaseline='middle';c.fillText(p.num||1,m[0],m[1]+k*.02)}
    arm(near);
    const h=T(0,.05,1.92+bob+idle),r=k*.34;c.beginPath();c.arc(h[0],h[1],r,0,TAU);c.fillStyle=skin;c.fill();c.save();c.clip();c.fillStyle=HR[p.hair];if(fy>.25)c.fillRect(h[0]-r,h[1]-r,r*2,r*1.45);else{c.beginPath();c.ellipse(h[0]-fx*r*.35,h[1]-r*.72,r*1.05,r*.62,0,0,TAU);c.fill();if(Math.abs(fx)>.5)c.fillRect(fx>0?h[0]-r:h[0]+r*.45,h[1]-r,r*.55,r*1.2)}c.restore();c.lineWidth=Math.max(1.4,k*.05);c.strokeStyle=INK;c.beginPath();c.arc(h[0],h[1],r,0,TAU);c.stroke();
    if(fy<.3){for(const s of[-1,1]){const ex=h[0]+fx*r*.55+s*rx*-0+s*r*.34*Math.max(.25,Math.abs(fy)),ey=h[1]+r*.12;c.fillStyle='#fff';c.beginPath();c.ellipse(ex,ey,r*.19,r*.24,0,0,TAU);c.fill();c.fillStyle=INK;c.beginPath();c.arc(ex+fx*r*.06,ey+r*.03,r*.12,0,TAU);c.fill()}c.strokeStyle=INK;c.lineWidth=Math.max(1,r*.1);c.beginPath();c.arc(h[0]+fx*r*.5,h[1]+r*.45,r*.22,.2,Math.PI-.2);c.stroke()}
    c.restore()}
  function ball(b,big=1){const s=P(b.x,b.y,0),q=P(b.x,b.y,b.z+.24),r=Math.max(4,q[2]*.25*big);c.fillStyle='#04180c66';c.beginPath();c.ellipse(s[0],s[1],s[2]*.27,s[2]*.1,0,0,TAU);c.fill();c.save();c.translate(q[0],q[1]);c.beginPath();c.arc(0,0,r,0,TAU);c.fillStyle='#fff';c.fill();c.save();c.clip();c.rotate(b.spin||0);star(c,0,0,r*.62,.72,8,'#0b7a43');star(c,0,0,r*.28,.72,8,'#e6b84a');for(let i=0;i<5;i++){const a=i*TAU/5;star(c,Math.cos(a)*r*.95,Math.sin(a)*r*.95,r*.34,.6,5,'#c8202f')}c.restore();c.lineWidth=Math.max(1.4,r*.13);c.strokeStyle=INK;c.stroke();c.restore()}
  const setCam=(x,y,z,a,F,h)=>{Object.assign(cam,{x,y,z,a,cos:Math.cos(a),sin:Math.sin(a)});f=F;hy=h};
  let lookX=0,lookY=0;const conf=[];
  const party=n=>{for(let i=0;i<n;i++)conf.push({x:Math.random()*W,y:-Math.random()*H*.6,v:90+Math.random()*130,w:Math.random()*9,c:['#e6b84a','#fff','#0b9a55','#d21034'][i&3]})};
  const confetti=dt=>{for(const q of conf){q.y+=q.v*dt;q.w+=dt*6;c.save();c.translate(q.x+Math.sin(q.w)*12,q.y);c.rotate(q.w);c.scale(1,Math.cos(q.w*1.7));c.fillStyle=q.c;c.fillRect(-6,-3.5,12,7);c.restore()}for(let i=conf.length;i--;)if(conf[i].y>H+20)conf.splice(i,1)};
  return{size,build,crest:()=>art.crest,party,star,get W(){return W},get H(){return H},
    cut(){lookX=lookY=0},
    match(m,kits,t,dt,mini){c.setTransform(D,0,0,D,0,0);const b=m.ball,k=Math.min(1,dt*4),tall=H>W;lookX+=(b.x*(tall?.82:.55)-lookX)*k;lookY+=(clamp(b.y,-PL+4,PL-6)-lookY)*k;const F=Math.min(H*1.12,W*1.32);tall?setCam(lookX,lookY-15.5,14.5,.74,F,.5):setCam(lookX,lookY-16.5,10.8,.53,F,.5);
      scene(t,m.state==='goal'&&m.scoredBy===0);
      const list=m.pl.map(p=>[p.y,()=>{const me=p===m.ctrl&&!m.auto;if(me){const q=P(p.x,p.y,0);c.strokeStyle='#ffe14d';c.lineWidth=3;c.beginPath();c.ellipse(q[0],q[1],q[2]*.75,q[2]*.36,0,0,TAU);c.stroke();const i=m.input,n=hyp(i.x,i.y);if(n>.2){const e=P(p.x+i.x/n*1.5,p.y+i.y/n*1.5,0);c.fillStyle='#ffe14d';c.beginPath();c.arc(e[0],e[1],q[2]*.13,0,TAU);c.fill()}}
        player(p,kits[p.t]);if(me){const q=P(p.x,p.y,2.95);c.fillStyle='#ffe14d';c.strokeStyle=INK;c.lineWidth=2;c.beginPath();c.moveTo(q[0]-9,q[1]-11);c.lineTo(q[0]+9,q[1]-11);c.lineTo(q[0],q[1]+1);c.closePath();c.fill();c.stroke();if(m.charge>=0){const w=64,v=Math.min(1,m.charge/.75);c.fillStyle=INK;c.beginPath();c.roundRect(q[0]-w/2-3,q[1]-31,w+6,14,7);c.fill();c.fillStyle=v>.86?'#e8332b':'#3ddc7c';c.beginPath();c.roundRect(q[0]-w/2,q[1]-28,w*v,8,4);c.fill()}}}]);
      list.push([b.y-(b.own&&b.own.gk?-.0:.02),()=>ball(b)],[PL,()=>goal(1)],[-PL,()=>goal(-1,.75)]);list.sort((a,b)=>b[0]-a[0]);for(const q of list)q[1]();
      if(mini){const w=tall?66:74,h=w*1.35,x=tall?12:W/2-w/2,y=tall?64:H-h-12;c.globalAlpha=.8;c.fillStyle='#0a3b20';c.beginPath();c.roundRect(x,y,w,h,8);c.fill();c.strokeStyle='#ffffff99';c.lineWidth=1.2;c.stroke();c.beginPath();c.moveTo(x,y+h/2);c.lineTo(x+w,y+h/2);c.stroke();c.globalAlpha=1;const dot=(p,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x+w/2+p.x/PW*(w/2-4),y+h/2-p.y/PL*(h/2-4),r,0,TAU);c.fill()};for(const p of m.pl){dot(p,p===m.ctrl?4.6:3.4,p===m.ctrl?'#ffe14d':'#000');dot(p,2.7,kits[p.t].shirt)}dot(b,2.4,'#ff3b30')}
      confetti(dt)},
    pens(s,kits,t,dt){c.setTransform(D,0,0,D,0,0);const tall=H>W;setCam(0,PL-17.5,tall?4.6:3.8,tall?.16:.17,Math.min(H*1.35,W*1.75),tall?.46:.5);scene(t,s.state==='done'&&((s.res==='goal')===(s.turn===0)));goal(1);
      const k=s.k,sh=s.turn,kk={x:k.x,y:k.y,fx:0,fy:-1,vx:0,vy:0,sp:0,ph:t*4,gk:true,num:1,skin:1,hair:1,dive:k.go&&k.dive>0?1:0,dx:k.dx,party:0};const pl={x:s.p.x,y:s.p.y,fx:.25,fy:.97,sp:s.state==='run'?5:0,ph:t*(s.state==='run'?14:3),num:10,skin:2,hair:0,kick:s.state==='fly'?Math.max(.01,.28-s.r):0};if(s.state==='aim'&&sh===1){pl.fx=s.tell*.55;pl.fy=.84}
      if(s.state==='aim'&&s.turn===1){for(const i of[-1,0,1]){const a=P(i*2.2-1.05,PL-.1,0),b=P(i*2.2+1.05,PL-.1,GH-.1);c.fillStyle=s.pick===i?'#ffe14d99':'#ffffff26';c.beginPath();c.roundRect(a[0],b[1],b[0]-a[0],a[1]-b[1],8);c.fill()}}
      const inNet=s.state==='done'&&s.res==='goal';if(inNet)ball(s.ball,1.15);player(kk,kits[1-sh]);if(!inNet&&s.ball.y>s.p.y)ball(s.ball,1.15);player(pl,kits[sh]);
      if(s.state==='aim'&&s.turn===0){const[x,z]=s.target(),q=P(x,PL,Math.max(.15,z)),r=q[2]*.42;for(const[col,w]of[[INK,7],['#ffe14d',4]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(q[0],q[1],r,0,TAU);c.moveTo(q[0]-r*1.4,q[1]);c.lineTo(q[0]-r*.5,q[1]);c.moveTo(q[0]+r*.5,q[1]);c.lineTo(q[0]+r*1.4,q[1]);c.moveTo(q[0],q[1]-r*1.4);c.lineTo(q[0],q[1]-r*.5);c.moveTo(q[0],q[1]+r*.5);c.lineTo(q[0],q[1]+r*1.4);c.stroke()}}
      confetti(dt)}}
})();
