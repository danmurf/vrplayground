import * as T from 'three'
import {places} from './worlds.js'
const $=s=>document.querySelector(s)
const scene=new T.Scene(),rig=new T.Group(),camera=new T.PerspectiveCamera(70,1,.04,160)
scene.add(rig);rig.add(camera);camera.position.y=1.65
const renderer=new T.WebGLRenderer({antialias:true})
renderer.xr.enabled=true
renderer.xr.setReferenceSpaceType('local-floor')
renderer.setPixelRatio(Math.min(devicePixelRatio,1.75))
document.body.append(renderer.domElement)
function resize(){
  renderer.setSize(innerWidth,innerHeight)
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
}
resize();window.onresize=resize
const worlds=[],dialog=$('dialog'),menu=new T.Group()
scene.add(menu);menu.visible=false
let current,active,notice
function message(t){
  clearTimeout(notice);$('#status').hidden=false;$('#status').textContent=t
  notice=setTimeout(()=>$('#status').hidden=true,5500)
}
const canWalk=(x,z)=>worlds[current].canWalk(x,z)
function move(x,z){
  const p=camera.getWorldPosition(new T.Vector3())
  rig.position.x+=x-p.x
  rig.position.z+=z-p.z
  rig.updateMatrixWorld(true)
}
// Slide along solid faces, keeping the same collision rules for both inputs.
function walk(p,delta){
  const {x,z}=p
  const dx=canWalk(x+delta.x,z)?delta.x:0
  rig.position.x+=dx
  if(canWalk(x+dx,z+delta.z))rig.position.z+=delta.z
}
const head=new T.Vector3(),step=new T.Vector3(),up=new T.Vector3(0,1,0)
const orientation=new T.Quaternion(),look=new T.Euler(0,0,0,'YXZ')
let turnReady=true
function walkVR(frame,dt){
  if(menu.visible||frame.session.visibilityState!=='visible')return
  let x=0,z=0,turn=0
  for(const {handedness,gamepad} of frame.session.inputSources){
    // xr-standard reserves axes 0 and 1 for the touchpad.
    if(gamepad?.mapping!=='xr-standard'||gamepad.axes.length<4)continue
    if(handedness==='left'){
      x=gamepad.axes[2];z=gamepad.axes[3]
    }else if(handedness==='right')turn=gamepad.axes[2]
  }
  if(Math.abs(turn)<.3)turnReady=true
  const snap=turnReady&&Math.abs(turn)>.7
  const strength=Math.hypot(x,z),deadZone=.15
  if(!snap&&strength<=deadZone)return
  const pose=frame.getViewerPose(renderer.xr.getReferenceSpace())
  if(!pose)return
  rig.localToWorld(head.copy(pose.transform.position))
  if(snap){
    // Pivot around the headset, even after a physical step away from the origin.
    turnReady=false
    rig.rotation.y-=Math.sign(turn)*Math.PI/6
    rig.position.copy(head).sub(step.copy(pose.transform.position).applyQuaternion(rig.quaternion))
  }
  if(strength>deadZone){
    look.setFromQuaternion(orientation.copy(pose.transform.orientation))
    const speed=1.6*(Math.min(strength,1)-deadZone)/(1-deadZone)
    step.set(x,0,z).multiplyScalar(speed*dt/strength).applyAxisAngle(up,rig.rotation.y+look.y)
    if(canWalk(head.x,head.z))walk(head,step)
    else rig.position.add(step) // Allow recovery after a physical step into a solid.
  }
  rig.updateMatrixWorld(true)
}
function choose(i){
  if(current!==undefined){
    worlds[current].reset?.()
    scene.remove(worlds[current].root)
  }
  worlds[i]??=places[i].create()
  const world=worlds[i]
  world.reset?.()
  document.body.classList.toggle('apollo',!!world.toggle)
  document.body.classList.remove('hide-ui')
  camera.fov=70;camera.far=world.far??160
  camera.near=world.far ? .15 : .04
  camera.updateProjectionMatrix()
  renderer.shadowMap.enabled=!!worlds[i].shadows
  current=i;scene.add(worlds[i].root);scene.fog=worlds[i].fog
  $('#name').textContent=places[i].name;$('#label').textContent=places[i].location.toUpperCase()
  menu.visible=false;dialog.close()
  const {x,z,yaw,pitch}=worlds[i].spawn
  rig.rotation.y=renderer.xr.isPresenting?yaw:0
  if(!renderer.xr.isPresenting)camera.rotation.set(pitch,yaw,0,'YXZ')
  move(x,z)
}
function panel(text,y,index){
  const c=document.createElement('canvas');c.width=960;c.height=168
  const g=c.getContext('2d')
  g.fillStyle=index===undefined?'#122538':'#ecf1e4';g.beginPath();g.roundRect(0,0,960,168,32);g.fill()
  g.fillStyle=index===undefined?'#ddffa7':'#122538';g.font='bold 56px system-ui';g.fillText(text,52,104,856)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
  const m=new T.Mesh(new T.PlaneGeometry(1.2,.21),new T.MeshBasicMaterial({map,transparent:true,fog:false,depthTest:false}))
  m.position.y=y;m.renderOrder=10;m.userData.index=index;menu.add(m)
}
panel('Choose a place',.26)
places.forEach((p,i)=>{
  const b=document.createElement('button');b.textContent=p.name+'   ·   '+p.location
  b.onclick=()=>choose(i);$('#options').append(b)
  panel(p.name,i*-.245,i)
})
panel('Left stick to walk · Right stick to turn',places.length*-.245)
function toggle(){
  if(!renderer.xr.isPresenting)return dialog.open?dialog.close():dialog.showModal()
  menu.visible=!menu.visible
  if(menu.visible){
    const eye=camera,dir=eye.getWorldDirection(new T.Vector3())
    dir.y=0;dir.normalize()
    eye.getWorldPosition(menu.position);menu.position.addScaledVector(dir,1.65)
    menu.rotation.y=Math.atan2(-dir.x,-dir.z);menu.updateMatrixWorld(true)
  }
}
$('#places').onclick=$('#close').onclick=toggle
const keys=new Set()
onkeydown=e=>{
  if(e.code==='KeyH'&&!e.repeat&&!dialog.open)document.body.classList.toggle('hide-ui')
  if(e.code==='KeyM'&&!e.repeat)toggle()
  if(e.code==='Space'&&!e.repeat&&!dialog.open&&worlds[current].toggle){
    e.preventDefault();worlds[current].toggle();wake()
  }
  keys.add(e.code)
}
onkeyup=e=>keys.delete(e.code)
onblur=()=>keys.clear()
const canvas=renderer.domElement
let press
canvas.onpointerdown=e=>{
  press={x:e.clientX,y:e.clientY}
  canvas.setPointerCapture(e.pointerId)
}
canvas.onpointerup=e=>{
  if(!press||renderer.xr.isPresenting||worlds[current].pan)return
  if(Math.hypot(press.x-e.clientX,press.y-e.clientY)>5)return
  ray.setFromCamera({x:e.clientX*2/innerWidth-1,y:1-e.clientY*2/innerHeight},camera)
  const target=ray.ray.intersectPlane(floor,new T.Vector3())
  if(target&&canWalk(target.x,target.z)&&clearPath(ray.ray.origin,target))move(target.x,target.z)
}
canvas.onpointermove=e=>{
  if(!canvas.hasPointerCapture(e.pointerId)||renderer.xr.isPresenting)return
  if(worlds[current].pan){
    const scale=camera.fov*Math.PI/180/innerHeight
    worlds[current].pan(e.movementX*scale,e.movementY*scale)
    return
  }
  camera.rotation.y-=e.movementX*.004
  camera.rotation.x=T.MathUtils.clamp(camera.rotation.x-e.movementY*.004,-1.45,1.45)
}
const ray=new T.Raycaster(),floor=new T.Plane(new T.Vector3(0,1,0),0)
function clearPath(start,end){
  const steps=Math.ceil(start.distanceTo(end)/.23)
  for(let i=1;i<steps;i++){
    const f=i/steps
    if(!canWalk(start.x+(end.x-start.x)*f,start.z+(end.z-start.z)*f))return false
  }
  return true
}
const hands=[0,1].map(i=>{
  const hand=renderer.xr.getController(i);rig.add(hand)
  const line=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3(0,0,-1)]),new T.LineBasicMaterial({color:0xdafe99,fog:false,depthTest:false}))
  line.renderOrder=12;hand.add(line)
  const dot=new T.Mesh(new T.RingGeometry(.08,.115,32),new T.MeshBasicMaterial({color:0xdafe99,side:T.DoubleSide}))
  dot.rotation.x=-Math.PI/2;dot.visible=false;scene.add(dot)
  function aim(){
    ray.setFromXRController(hand);dot.visible=false;line.scale.z=menu.visible?2:.35
    if(menu.visible){
      const hit=ray.intersectObjects(menu.children)[0]
      if(hit){line.scale.z=hit.distance;return hit.object.userData.index}
    }else{
      if(worlds[current].toggle)return
      const p=ray.ray.intersectPlane(floor,new T.Vector3())
      if(p&&canWalk(p.x,p.z)&&clearPath(ray.ray.origin,p)){
        dot.position.copy(p);dot.position.y=.04;dot.visible=true;line.scale.z=p.distanceTo(ray.ray.origin)
        return p
      }
    }
  }
  hand.addEventListener('squeezestart',toggle)
  hand.addEventListener('select',()=>{
    const target=aim()
    if(typeof target==='number')choose(target)
    else if(!menu.visible&&worlds[current].toggle)worlds[current].toggle()
    else if(target)move(target.x,target.z)
  })
  return {hand,aim,dot}
})
$('#enter').onclick=async()=>{
  try{
    if(!navigator.xr||!await navigator.xr.isSessionSupported('immersive-vr'))return message('Open this page in your Quest browser to enter VR.')
    dialog.close()
    active=await navigator.xr.requestSession('immersive-vr',{requiredFeatures:['local-floor']})
    active.addEventListener('end',()=>{
      menu.visible=false;hands.forEach(h=>h.dot.visible=false);active=null;turnReady=true
      camera.position.set(0,1.65,0);camera.quaternion.identity();camera.updateMatrixWorld();choose(current);resize()
    })
    const yaw=camera.rotation.y
    await renderer.xr.setSession(active)
    rig.rotation.y=yaw
  }catch(e){if(active)await active.end();message('Could not enter VR. Check headset permissions and try again.')}
}
choose(Math.max(0,places.findIndex(p=>p.hash===location.hash)));$('#status').hidden=true
let timeout
function wake(){
  document.body.classList.remove('watching')
  clearTimeout(timeout)
  timeout=setTimeout(()=>{
    if(document.body.classList.contains('running')&&!dialog.open)document.body.classList.add('watching')
  },3200)
}
for(const type of ['pointermove','pointerdown','click','keydown'])addEventListener(type,wake)
$('#full').onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  }catch{message('Fullscreen is unavailable in this browser.')}
}
let last=0
renderer.setAnimationLoop((t,frame)=>{
  const dt=T.MathUtils.clamp((t-last)/1000,0,.05);last=t
  if(renderer.xr.isPresenting){
    walkVR(frame,dt)
    menu.children.forEach(m=>m.material.color.set(0xffffff))
    for(const {hand,aim,dot} of hands){
      if(!hand.visible){dot.visible=false;continue}
      const i=aim()
      if(typeof i==='number')menu.children[i+1].material.color.set(0xcaff80)
    }
  }else if(!dialog.open&&!worlds[current].pan){
    const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
    camera.rotation.y+=axis('ArrowLeft','ArrowRight')*dt*1.5
    const speed=keys.has('ShiftLeft')||keys.has('ShiftRight')?5:2.5
    const v=new T.Vector3(axis('KeyD','KeyA'),0,axis('KeyS','KeyW')).normalize().multiplyScalar(dt*speed)
    v.applyAxisAngle(new T.Vector3(0,1,0),camera.rotation.y)
    if(v.lengthSq())walk(rig.position,v)
  }
  worlds[current].update(t*.001,rig.position,renderer,scene,camera)
  renderer.render(scene,camera)
})
