// The visible launch and its pressure wave have different arrival times.
export function sound(){
  let ctx,master,roar,wind,surge,last
  function init(){
    ctx=new AudioContext()
    master=ctx.createGain();master.gain.value=0
    master.connect(ctx.destination)
    function noise(f,q){
      const buf=ctx.createBuffer(2,ctx.sampleRate*8,ctx.sampleRate)
      for(let c=0;c<2;c++){
        const a=buf.getChannelData(c)
        for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
      }
      const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
      src.loop=true;src.buffer=buf
      filter.type='lowpass';filter.frequency.value=f;filter.Q.value=q
      src.connect(filter).connect(gain).connect(master)
      gain.gain.value=0;src.start()
      return gain.gain
    }
    roar=noise(125,5);surge=noise(490,1);wind=noise(2100,-2)
  }
  function tick(t){
    const osc=ctx.createOscillator(),env=ctx.createGain(),now=ctx.currentTime
    osc.frequency.value=t===0?1050:700
    env.gain.value=.045;env.gain.exponentialRampToValueAtTime(.0001,now+(t===0?.68:.17))
    osc.connect(env).connect(master);osc.start();osc.stop(now+.7)
  }
  return {
    start(){if(!ctx)init();ctx.resume()},
    quiet(){if(ctx)master.gain.setTargetAtTime(0,ctx.currentTime,.03)},
    update(t){
      if(!ctx)return
      const now=ctx.currentTime,n=Math.ceil(-t)
      if(n!==last&&n>=0&&n<=10)tick(n)
      last=n
      const arrival=t+8.9-4850/344
      const power=Math.min(1,Math.max(0,arrival/7))**2*Math.exp(-Math.max(0,t-32)*.032)
      const pulse=.88+.09*Math.sin(t*9)+.23*Math.random()
      master.gain.setTargetAtTime(1,now,.06)
      wind.setTargetAtTime(.034+.009*Math.sin(t*1.7)+.006*Math.sin(t*3.1),now,.25)
      roar.setTargetAtTime(power*2.5*pulse,now,.05)
      surge.setTargetAtTime(power*(.25+.41*Math.random()**3),now,.022)
    }
  }
}
