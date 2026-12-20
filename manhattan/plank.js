import * as T from 'three'
import {atmosphere} from './atmosphere.js'
import {city} from './city.js'
import {landscape} from './landscape.js'
import {roof,fittings} from './roof.js'
import {street} from './street.js'

// The deck sits just above the quantised survey roof. Feet stay at local Y=0.
const elevation=149.16
const spawn={name:'Return to roof',x:77,z:58.35,yaw:0,pitch:-.30}
const views=[spawn,{name:'At the edge',x:77,z:55.7,yaw:0,pitch:-.64}]

export function plank(){
  const root=new T.Group()
  const uniforms=atmosphere(root,elevation)
  const ready=Promise.all([city(root,uniforms,'./plank.bin.gz',elevation),landscape(root,uniforms,elevation)])
  roof(root)
  const traffic=street(root)
  const fly=helicopter(root)
  const audio=soundscape()
  // A fixed downward lens captures the intersection without pitching the headset.
  const lens=new T.PerspectiveCamera(38,1.5,.15,600)
  lens.position.set(77,1.55,50.83);lens.up.set(0,0,-1);lens.lookAt(65,-130,30)
  const film=new T.WebGLRenderTarget(900,600)
  const print=new T.Group()
  const paper=new T.Mesh(new T.BoxGeometry(1.21,.89,.025),new T.MeshBasicMaterial({color:0xfff6e1}))
  const image=new T.Mesh(new T.PlaneGeometry(1.13,.753),new T.MeshBasicMaterial({map:film.texture}))
  image.position.set(0,.03,.014)
  print.add(paper,image);print.visible=false
  print.position.set(75.69,1.57,55.12);print.rotation.y=.16;root.add(print)
  let snapping=false,lastZ=spawn.z,loaded=false
  ready.then(()=>loaded=true,()=>{})
  return {root,ready,views,spawn,shadows:true,far:38000,near:.065,fov:71,fog:null,
    useFeet:true,speed:1.08,viewLabel:'Rooftop',audio,
    canWalk(x,z){
      const width=z<55.4?.31:3.72
      return Math.abs(x-77)<=width&&z>=50.91&&z<=61.85
    },
    atTip:()=>lastZ<51.72,
    snap(){
      if(!loaded||lastZ>=51.72)return false
      snapping=true
      return true
    },
    update(t,position,renderer,scene){
      lastZ=position.z
      uniforms.time.value=t
      traffic(t)
      const aircraft=fly(t)
      audio.update(t,position,aircraft)
      if(snapping){
        snapping=false
        print.visible=false
        const xr=renderer.xr.enabled,previous=renderer.getRenderTarget()
        renderer.xr.enabled=false
        renderer.setRenderTarget(film)
        try{renderer.render(scene,lens)}
        finally{renderer.setRenderTarget(previous);renderer.xr.enabled=xr}
        print.visible=true
        audio.shutter()
      }
    }
  }
}

// A brief pass along the open cross street, well above the adjacent roofs.
function helicopter(root){
  const body=new T.Group(),rotor=new T.Group()
  const {box,tube,finish}=fittings(body)
  const dark=0x212734
  box(-3.5,.36,0,6,.41,.42,dark,0,0,-.13)
  box(-6.2,1.11,0,.61,1.95,.17,0xad3925,0,0,.3)
  box(-5.5,.71,0,1,.14,3,dark)
  box(0,1.15,0,2.86,.75,1.34,0xbb4531)
  tube(0,1.81,0,.19,.83,.19,dark)
  for(const side of [-1,1]){
    box(0,-1.5,side,4.54,.13,.14,dark)
    for(const x of [-1,1])box(x,-1,side*.89,.11,1.07,.12,dark)
  }
  finish()
  const cabin=new T.Mesh(new T.SphereGeometry(1,16,12),new T.MeshStandardMaterial({color:0x424b56}))
  cabin.scale.set(2.9,1.28,1.21);body.add(cabin)
  const blades=fittings(rotor)
  for(const angle of [0,Math.PI/2])blades.box(0,0,0,11,.07,.21,dark,0,angle)
  blades.finish()
  rotor.position.y=2.17;body.add(rotor);root.add(body)
  return t=>{
    const x=((t+6)%48-12)*26
    body.visible=Math.abs(x)<300
    body.position.set(77+x,43,-39)
    rotor.rotation.y=t*29
    return x
  }
}

// Synthesised sounds start on a user gesture. Disconnect when leaving the world.
function soundscape(){
  let ctx,wind,cutoff,last,rotor,pan,travel=0,nextHorn=0
  function start(){
    if(!window.AudioContext)return
    if(ctx){if(ctx.state==='suspended')ctx.resume();return}
    ctx=new AudioContext()
    const noise=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate)
    const samples=noise.getChannelData(0)
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
    const source=ctx.createBufferSource()
    source.buffer=noise;source.loop=true
    cutoff=ctx.createBiquadFilter();wind=ctx.createGain()
    wind.gain.value=.06
    source.connect(cutoff).connect(wind).connect(ctx.destination)
    source.start()
    const motor=ctx.createOscillator()
    motor.type='triangle';motor.frequency.value=54
    rotor=ctx.createGain();rotor.gain.value=0
    pan=ctx.createStereoPanner()
    motor.connect(rotor).connect(pan).connect(ctx.destination)
    motor.start()
  }
  function tone(hz,end,duration,volume,delay=0){
    if(!ctx)return
    const osc=ctx.createOscillator(),amp=ctx.createGain(),t=ctx.currentTime+delay
    osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(end,t+duration)
    amp.gain.setValueAtTime(.0001,t);amp.gain.linearRampToValueAtTime(volume,t+.01)
    amp.gain.exponentialRampToValueAtTime(.0001,t+duration)
    osc.connect(amp).connect(ctx.destination);osc.start(t);osc.stop(t+duration)
  }
  return {start,stop(){if(ctx)ctx.suspend();last=null},
    shutter(){tone(1200,78,.065,.11);tone(830,60,.088,.08,.105)},
    update(t,p,x){
      if(!ctx||ctx.state!=='running')return
      const open=T.MathUtils.clamp((57-p.z)/5,0,1)
      wind.gain.value=.067+.09*open
      cutoff.frequency.value=340+110*Math.sin(t*1.36)+open*240
      const passing=Math.max(0,1-Math.abs(x)/300)
      pan.pan.value=Math.tanh(x/120)
      rotor.gain.value=.046*passing*passing
      if(t>nextHorn){
        if(nextHorn){
          tone(395,390,.44,.013)
          tone(491,487,.39,.009)
        }
        nextHorn=t+7+Math.random()*12
      }
      if(last){
        const delta=last.distanceTo(p)
        if(delta<.4)travel+=delta
        last.copy(p)
      }else last=p.clone()
      if(travel>.54){
        travel=0
        tone(128,42,.15,.085)
        if(p.z<56.1){
          tone(241+Math.random()*55,133,.35,.035,.03)
          tone(391,282,.22,.014,.07)
        }
      }
    }
  }
}
