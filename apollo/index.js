import * as T from 'three'
import {saturn,trajectory} from './saturn.js'
import {exhaust} from './exhaust.js'
import {sound} from './audio.js'
import {complex} from './pad.js'
import {view} from './view.js'
import {shoreline} from './shoreline.js'

const start=-20,end=90
const $=id=>document.getElementById('launch-'+id)
export function apollo(){
  const root=new T.Group(),rocket=saturn(),audio=sound()
  const sun=new T.DirectionalLight(0xfff2db,2.75)
  sun.position.set(12,12,6)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-16,right:16,bottom:-16,top:16,near:.5,far:46})
  sun.shadow.mapSize.set(2048,2048)
  sun.shadow.normalBias=.013;sun.shadow.bias=-.00016
  sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true
  root.add(sun,new T.HemisphereLight(0xe0eeff,0xc6aea2,1.71))
  const sky=new T.TextureLoader().load(new URL('../jumbo/maps/sky.webp',import.meta.url).href)
  sky.colorSpace=T.SRGBColorSpace
  // Compress only the distant range about the eye to keep the depth buffer
  // precise on the pad while retaining its angular size and parallax.
  const range=new T.Group(),eye=new T.Vector3()
  range.scale.setScalar(1/32);range.add(rocket);root.add(range)
  const lens=view(),shore=shoreline(root,sky),effects=exhaust(range,rocket),arms=complex(range)
  let t=start,playing=false,muted=false,magnify=false,last=performance.now()/1000,animation=0
  let state
  function display(){
    const key=[Math.floor(t),playing,muted,magnify].join()
    if(key===state)return
    state=key
    const n=t<0?Math.ceil(-t):Math.floor(t)
    const pad=x=>String(x).padStart(2,'0')
    const time='T'+(t<0?'−':'+')+'00:'+pad(Math.floor(n/60))+':'+pad(n%60)
    if($('time').textContent!==time)$('time').textContent=time
    $('counter').textContent=t<0?time:''
    $('playText').textContent=playing?'Pause':t===start?'Start countdown':t>=end?'Replay':'Resume'
    $('play').classList.toggle('playing',playing)
    $('reset').hidden=t===start&&!playing
    $('zoom').setAttribute('aria-pressed',magnify)
    $('sound').setAttribute('aria-pressed',!muted)
    if(!playing)document.body.classList.remove('watching')
  }
  let timeout
  function wake(){
    document.body.classList.remove('watching')
    clearTimeout(timeout)
    if(playing)timeout=setTimeout(()=>{
      if(!document.querySelector('dialog').open)document.body.classList.add('watching')
    },3200)
  }
  function reset(){
    clearTimeout(timeout)
    playing=magnify=false;t=start;audio.quiet();lens.reset();display()
  }
  function toggle(){
    if(t>=end)reset()
    playing=!playing
    if(playing&&!muted)audio.start()
    else audio.quiet()
    last=performance.now()/1000;display();wake()
  }
  $('play').onclick=toggle
  $('reset').onclick=reset
  $('zoom').onclick=()=>{magnify=!magnify;display()}
  $('sound').onclick=()=>{
    muted=!muted
    if(muted)audio.quiet()
    else if(playing)audio.start()
    display()
  }
  reset()
  function release(){
    lens.release()
    if(magnify){magnify=false;display()}
  }
  const obstacles=[[-1.06,-2.83],[6.1,-3.2],[-6.8,-3.44],[-3.5,2.9],[-2.5,3.2],
    [4.6,1],[5.6,1.6],[-6,-2],[-1.53,3.1],[3.9,.78]]
  return {root,launch:{toggle,wake,release},hand:toggle,leave:reset,useFeet:true,shadows:true,
    spawn:{x:0,z:0,pitch:.023,yaw:0},fov:30,near:.1,far:2400,
    fog:new T.FogExp2(0xaac5dd,.0025),
    canWalk:(x,z)=>Math.abs(x)<9&&z>-4.39&&z<7&&obstacles.every(([a,b])=>Math.hypot(a-x,b-z)>.58),
    update(seconds,pos,renderer,scene,camera){
      const xr=renderer.xr.isPresenting
      camera.getWorldPosition(eye)
      range.position.copy(eye).multiplyScalar(1-range.scale.x)
      const now=performance.now()/1000,dt=Math.max(0,now-last);last=now
      if(playing){
        t=Math.min(end,t+dt)
        if(!muted)audio.update(t)
        if(t>=end){playing=false;audio.quiet()}
        display()
      }
      if(playing||t===start)animation+=dt
      rocket.position.copy(trajectory(t))
      rocket.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),trajectory(t+.05).sub(trajectory(t)).normalize())
      effects(t,animation)
      arms(t)
      shore(animation,t,rocket,eye,xr&&!playing?'Trigger to '+$('playText').textContent.toLowerCase():$('time').textContent)
      if(xr)camera.near=.1
      else lens.update(camera,rocket,magnify,dt)
    }}
}
