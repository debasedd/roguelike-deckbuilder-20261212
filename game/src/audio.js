// Synthesized WebAudio bleeps — no audio files, no network.
let ctx=null, muted=false;
export function toggleMute(){ muted=!muted; return muted; }
export function isMuted(){ return muted; }
function tone(freq,dur,type='sine',gain=0.06,slide=0){
  if(muted) return;
  try{
    ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();
    if(ctx.state==='suspended') ctx.resume();
    const o=ctx.createOscillator(), g=ctx.createGain(), t=ctx.currentTime;
    o.type=type; o.frequency.setValueAtTime(freq,t);
    if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(40,freq+slide),t+dur);
    g.gain.setValueAtTime(gain,t); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t+dur);
  }catch(e){/* audio is optional */}
}
export const sfx={
  play:()=>tone(520,0.12,'triangle',0.05,240),
  hit:()=>tone(180,0.16,'sawtooth',0.05,-90),
  block:()=>tone(320,0.12,'square',0.03,60),
  hurt:()=>tone(140,0.22,'sawtooth',0.06,-60),
  coin:()=>{tone(880,0.09,'sine',0.05);setTimeout(()=>tone(1320,0.14,'sine',0.05),70);},
  win:()=>[523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,0.22,'triangle',0.06),i*110)),
  lose:()=>[392,330,262,196].forEach((f,i)=>setTimeout(()=>tone(f,0.3,'triangle',0.06),i*150)),
  select:()=>tone(700,0.06,'sine',0.03),
};
