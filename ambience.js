// Short mechanical sounds made locally, after the visitor's first gesture.
let audio, master, noise;
let muted = localStorage.getItem('quietStudy')==='yes';
function unlock() {
  if(muted)return;
  try {
    if(!audio){
      const a=audio=new (window.AudioContext||window.webkitAudioContext)();
      master=a.createGain();master.gain.value=.61;master.connect(a.destination);
      noise=a.createBuffer(1,a.sampleRate,a.sampleRate);
      const data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    }
    if(audio.state==='suspended')audio.resume().catch(()=>{});
  }catch{}
}
for(const e of ['pointerdown','keydown'])document.addEventListener(e,unlock,{capture:true,passive:true});
export function sound(k){
 if(!master||muted)return;
 const a=audio,now=a.currentTime;
 function note(hz,vol,delay,len,end=hz,attack=.002,bw=0){
  const start=now+delay,g=a.createGain();g.connect(master);
  const s=bw?a.createBufferSource():a.createOscillator(),f=bw?a.createBiquadFilter():s;
  if(bw){s.buffer=noise;f.type='bandpass';f.Q.value=bw;s.connect(f)}
  f.frequency.setValueAtTime(hz,start);f.frequency.exponentialRampToValueAtTime(end,start+len);
  g.gain.setValueAtTime(0,start);g.gain.linearRampToValueAtTime(vol,start+attack);g.gain.exponentialRampToValueAtTime(.0001,start+len);
  f.connect(g);s.start(start);s.stop(start+len+.01);
 }
 function knock(t,p,v){note(p,v,t,.09,p*.57);note(1400,v*1.3,t,.05,500,.001,.8)}
 switch(k){
 case 'drawer':case 'shut':
  knock(0,185,.13);note(480,.23,.016,.36,970,.08,1.5);note(133,.04,.05,.26,92,.05);knock(.28,k==='drawer'?220:125,.18);break;
 case 'page':
  note(1200,.15,0,.18,6100,.04,.95);note(3200,.19,.084,.29,510,.072,1.15);note(510,.14,.245,.12,175,.012,.65);break;
 case 'unwrap':
  for(const t of [0,.022,.05,.072,.107,.151,.177])note(4200,.22,t,.062,1550,.003,.6);break;
 case 'frame':knock(0,418,.102);note(1730,.022,.017,.24);break;
 case 'paper':note(1400,.19,0,.13,2800,.029,1);note(2650,.16,.074,.14,690,.037,.9);break;
 case 'cup':note(1820,.053,0,.35);note(3160,.022,.02,.28);break;
 case 'bell':
  for(const t of [0,.31,.62])for(const [hz,v] of [[1240,.075],[2510,.05],[3320,.03],[5040,.014]])note(hz,v,t,.9);break;
 case 'bite':
  knock(0,530,.18);for(const t of [0,.026,.068,.143,.22]){knock(t,320,.083);note(2650,.32,t,.068,910,.003,1.1)}break;
 case 'coin':
  for(const [t,v] of [[0,.11],[.087,.08],[.155,.041]]){for(const [hz,r] of [[2350,1],[3725,.57],[5470,.23]])note(hz,v*r,t,.28);knock(t,506,v)}break;
 case 'phone':knock(0,235,.23);knock(.05,470,.13);note(1060,.026,.044,.24);break;
 case 'glasses':note(3720,.034,0,.145);knock(.03,630,.08);break;
 case 'box':knock(0,256,.14);note(730,.06,.01,.31,1160,.07,6);knock(.35,170,.12);break;
 default:knock(0,690,.19);knock(.034,391,.16);note(3560,.15,.023,.041,2600,.002,.75);
 }
}
const toggle=document.querySelector('#sound');
function status(){toggle.textContent=muted?'Room sounds off':'Room sounds on';toggle.setAttribute('aria-pressed',String(!muted))}
toggle.onclick=()=>{muted=!muted;localStorage.setItem('quietStudy',muted?'yes':'no');unlock();if(master)master.gain.value=muted?0:.61;status();sound('click')};
status();
