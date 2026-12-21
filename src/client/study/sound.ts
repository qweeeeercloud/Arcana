import type { Sound } from "./palaceData";

export type Mix = "rain" | "fire" | "fan";
const scale = [0,2,4,7,9,12];

export class RoomSound {
  private ctx?:AudioContext;
  private master?:GainNode;
  private noise?:AudioBuffer;
  private layers=new Map<Mix,()=>void>();
  muted=false;

  wake(){
    if(this.muted || !window.AudioContext) return;
    if(!this.ctx) {
      const ctx=this.ctx=new AudioContext();
      this.master=ctx.createGain();this.master.connect(ctx.destination);
      this.master.gain.value=.42;
      this.noise=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate);
      const samples=this.noise.getChannelData(0);
      for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
    }
    if(this.ctx.state==="suspended") void this.ctx.resume().catch(()=>{});
    return this.ctx;
  }
  mute(value:boolean){
    this.muted=value;
    if(value) window.speechSynthesis?.cancel();
    if(this.master && this.ctx) this.master.gain.setTargetAtTime(value?0:.42,this.ctx.currentTime,.016);
  }
  private tone(hz:number,duration:number,level:number,delay=0,texture=false){
    const ctx=this.ctx!;
    const at=ctx.currentTime+delay, gain=ctx.createGain();
    gain.gain.setValueAtTime(.0001,at);
    gain.gain.exponentialRampToValueAtTime(level,at+.006);
    gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
    gain.connect(this.master!);
    if(texture){
      const s=ctx.createBufferSource(),f=ctx.createBiquadFilter();
      s.buffer=this.noise!;f.type="bandpass";f.frequency.value=hz;
      s.connect(f).connect(gain);s.start(at,Math.random()*2);s.stop(at+duration);
    }else{
      const s=ctx.createOscillator();s.type="sine";
      s.frequency.setValueAtTime(hz*1.02,at);s.frequency.exponentialRampToValueAtTime(hz,at+.035);
      s.connect(gain);s.start(at);s.stop(at+duration);
    }
  }
  tap(type:Sound,step=1){
    if(!this.wake())return;
    const f=261.63*2**(scale[(step-1)%6]/12);
    const long=type==="glass"||type==="brass";
    this.tone(type==="wood"?f/2:f,long?.43:.18,long?.16:.088);
    if(type==="glass") {this.tone(f*2,.29,.045);this.tone(f*1.5,.13,.07,.075);}
    if(type==="wood") this.tone(560,.29,.24,0,true);
    if(type==="paper"||type==="chalk") {
      this.tone(type==="paper"?2900:4600,.17,.14,0,true);this.tone(1900,.12,.085,.06,true);
    }
    if(type==="brass"||type==="drive"){
      for(const d of [0,.047,.075]) this.tone(1850,.04,.2,d,true);
      this.tone(type==="drive"?140:f*2.52,.13,.05,.063);
    }
    if(type==="fur")this.tone(f*.75,.23,.075,.09);
    if(step===5)this.chord();
  }
  chord(){
    if(this.wake()) [261.63,329.63,392,523.25].forEach((f,i)=>this.tone(f,.75,.095,i*.065));
  }
  mix(key:Mix,on:boolean){
    this.layers.get(key)?.();this.layers.delete(key);
    if(!on)return;
    const ctx=this.wake();if(!ctx)return;
    const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),gain=ctx.createGain();
    s.buffer=this.noise!;s.loop=true;
    f.type=key==="rain"?"bandpass":"lowpass";
    f.frequency.value={rain:1150,fire:390,fan:155}[key];
    gain.gain.value=0;gain.gain.setTargetAtTime(key==="rain"?.106:.29,ctx.currentTime,.12);
    s.connect(f).connect(gain).connect(this.master!);s.start(0,Math.random()*3);
    const timer=key==="fire"?window.setInterval(()=>{
      if(Math.random()<.46 && !this.muted) this.tone(670+Math.random()*1900,.09,.06+Math.random()*.07,0,true);
    },145):undefined;
    this.layers.set(key,()=>{
      clearInterval(timer);gain.gain.setTargetAtTime(0,ctx.currentTime,.035);s.stop(ctx.currentTime+.22);
    });
  }
  destroy(){
    this.layers.forEach(stop=>stop());this.layers.clear();
    void this.ctx?.close();this.ctx=undefined;this.master=undefined;
  }
}
