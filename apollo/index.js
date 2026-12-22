import * as T from 'three'
import {saturn,trajectory} from './saturn.js'
import {exhaust} from './exhaust.js'
import {sound} from './audio.js'
import {view} from './view.js'
import {shoreline} from './shoreline.js'

const start=-20,end=90
const $=id=>document.getElementById('launch-'+id)
export function apollo(){
  const root=new T.Group(),rocket=saturn(),audio=sound()
  const sun=new T.DirectionalLight(0xfff2db,2.75)
  sun.position.set(8,6,3)
  root.add(sun,new T.HemisphereLight(0xe0eeff,0xc6aea2,1.71),rocket)
  const sky=new T.TextureLoader().load(new URL('../jumbo/maps/sky.webp',import.meta.url).href)
  sky.colorSpace=T.SRGBColorSpace
  const photo=view(root,sky),vr=shoreline(root,sky),effects=exhaust(root,rocket)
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
    document.body.classList.toggle('running',playing)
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
    playing=magnify=false;t=start;audio.quiet();photo.reset();display()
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
  return {root,launch:{toggle,wake},hand:toggle,leave:reset,useFeet:true,spawn:{x:0,z:0,pitch:0,yaw:0},fog:null,far:35000,
    canWalk:(x,z)=>Math.abs(x)<10&&z>-2&&z<7,
    pan:(x,y)=>photo.pan(x,y),
    update(seconds,pos,renderer,scene,camera){
      const xr=renderer.xr.isPresenting
      camera.near=xr ? .23 : 180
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
      photo.frame.visible=!xr;vr.group.visible=xr
      if(xr)vr.update(animation,playing?$('time').textContent:'Trigger to '+$('playText').textContent.toLowerCase())
      else photo.update(camera,rocket.position,t,animation,magnify,dt)
    }}
}
