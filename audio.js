/* Crowd and sound effects only, synthesised live. There is no music, melody or drum. */
const SND=(()=>{let a,master,mus,on=true,next=0,noiseBuf;
  const init=()=>{if(a){a.resume();return}try{a=new(window.AudioContext||window.webkitAudioContext)}catch(e){return}
    master=a.createGain();master.gain.value=on?.8:0;master.connect(a.destination);mus=a.createGain();mus.gain.value=0;mus.connect(master);
    noiseBuf=a.createBuffer(1,a.sampleRate*.4,a.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;next=a.currentTime+.1;setInterval(tick,60)};
  const tone=(f,f2,d,type='square',v=.12,at=a?.currentTime,out=master)=>{if(!a)return;const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(f2,at+d);g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(v,at+.006);g.gain.exponentialRampToValueAtTime(.0001,at+d);o.connect(g).connect(out);o.start(at);o.stop(at+d+.02)};
  const noise=(d,v,fq,at=a?.currentTime,out=master)=>{if(!a)return;const s=a.createBufferSource(),g=a.createGain(),f=a.createBiquadFilter();s.buffer=noiseBuf;f.type='bandpass';f.frequency.value=fq;g.gain.setValueAtTime(v,at);g.gain.exponentialRampToValueAtTime(.0001,at+d);s.connect(f).connect(g).connect(out);s.start(at);s.stop(at+d)};
  /* Stadium: a looping bed of overlapping voices, random cheers and loose applause. */
  let bed;
  const crowd=()=>{const s=a.createBufferSource(),len=a.sampleRate*8,b=a.createBuffer(2,len,a.sampleRate);
    for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let x1=0,x2=0;
      // hundreds of short overlapping voice-like bursts read as people, plain noise reads as wind
      for(let v=0;v<420;v++){const st=Math.floor(Math.random()*len),n=Math.floor(a.sampleRate*(.15+Math.random()*.5)),f=130+Math.random()*260,fm=500+Math.random()*900,am=.3+Math.random()*.7;let ph=0;
        for(let i=0;i<n;i++){const e=Math.sin(Math.PI*i/n),t=i/a.sampleRate;ph=(ph+f*(1+.04*Math.sin(t*30+v))/a.sampleRate)%1;d[(st+i)%len]+=am*e*Math.exp(-ph*5)*Math.sin(TAU*fm*ph/f)*.05}}
      for(let i=0;i<len;i++){x1+=.12*((Math.random()*2-1)-x1);x2+=.02*(x1-x2);d[i]+=(x1-x2)*.16}}
    s.buffer=b;s.loop=true;bed=a.createGain();bed.gain.value=BED;s.connect(bed).connect(mus);s.start()};
  const BED=3.6;
  // loose applause: many claps at random moments, thinning out
  const applause=(d,v)=>{for(let i=0;i<d*38;i++){const r=Math.random();noise(.045,v*(.4+Math.random()*.6)*(1-r*.7),900+Math.random()*1700,a.currentTime+r*d,mus)}};
  // a fan's shout: rough voice sliding up then down, no fixed pitch
  const shout=(at,v)=>{const o=a.createOscillator(),f=a.createBiquadFilter(),g=a.createGain(),d=.35+Math.random()*.5,h=170+Math.random()*190;o.type='sawtooth';o.frequency.setValueAtTime(h,at);o.frequency.linearRampToValueAtTime(h*1.45,at+d*.35);o.frequency.linearRampToValueAtTime(h*.85,at+d);f.type='bandpass';f.Q.value=2.5;f.frequency.setValueAtTime(600,at);f.frequency.linearRampToValueAtTime(1050,at+d*.4);f.frequency.linearRampToValueAtTime(650,at+d);g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(v,at+.06);g.gain.linearRampToValueAtTime(.0001,at+d);o.connect(f).connect(g).connect(mus);o.start(at);o.stop(at+d+.02)};
  const tick=()=>{if(!a||a.state!=='running')return;if(!bed){crowd();next=a.currentTime+2}if(a.currentTime>next){cheer(.3+Math.random()*.6);next=a.currentTime+4+Math.random()*6}};
  const cheer=v=>{if(!a||!bed)return;const t=a.currentTime;bed.gain.cancelScheduledValues(t);bed.gain.setTargetAtTime(BED*(1+v*1.3),t,.15);bed.gain.setTargetAtTime(BED,t+.7+v,.6);applause(1+v*1.8,.16*v+.05);for(let i=0;i<v*16;i++)shout(t+Math.random()*(.4+v),.09+Math.random()*.09)};
  const groan=()=>{if(!bed)return;const t=a.currentTime;for(let i=0;i<16;i++){const o=a.createOscillator(),f=a.createBiquadFilter(),g=a.createGain(),s=t+Math.random()*.15,h=150+Math.random()*130;o.type='sawtooth';o.frequency.setValueAtTime(h,s);o.frequency.linearRampToValueAtTime(h*.6,s+1.1);f.type='bandpass';f.frequency.value=480;f.Q.value=2;g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(.06,s+.15);g.gain.linearRampToValueAtTime(.0001,s+1.1);o.connect(f).connect(g).connect(mus);o.start(s);o.stop(s+1.15)}};
  return{init,tone,cheer,ctx:()=>a,out:()=>master,crowd(v){if(mus)mus.gain.setTargetAtTime(v,a.currentTime,.15)},mute(m){on=!m;if(master)master.gain.value=on?.8:0},sleep(s){if(a)s?a.suspend():a.resume()},
    kick(v){tone(150,55,.1,'sine',Math.min(.5,.16+v*.013));noise(.04,.25,1500)},board(v){if(v>3)noise(.12,Math.min(.35,v*.02),320)},post(){tone(620,560,.35,'square',.09);noise(.05,.3,2500)},slide(){noise(.22,.2,900)},
    whistle(n=1){if(!a)return;for(let k=0;k<n;k++){const t=a.currentTime+k*.42,d=k===n-1&&n>1?.7:.28,o=a.createOscillator(),l=a.createOscillator(),lg=a.createGain(),g=a.createGain();o.type='square';o.frequency.value=2350;l.frequency.value=34;lg.gain.value=190;l.connect(lg).connect(o.frequency);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.05,t+.02);g.gain.setValueAtTime(.05,t+d-.05);g.gain.linearRampToValueAtTime(.0001,t+d);o.connect(g).connect(master);o.start(t);l.start(t);o.stop(t+d);l.stop(t+d)}},groan(){groan()}}})();
