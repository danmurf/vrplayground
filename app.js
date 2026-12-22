import * as T from 'three'
import {places} from './worlds.js'
const $=s=>document.querySelector(s)
const scene=new T.Scene(),rig=new T.Group(),camera=new T.PerspectiveCamera(70,1,.04,160)
scene.add(rig);rig.add(camera);camera.position.y=1.65
const renderer=new T.WebGLRenderer({antialias:true})
const gl=renderer.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info')
const software=info&&/SwiftShader|llvmpipe|software/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))
renderer.xr.enabled=true
renderer.xr.setReferenceSpaceType('local-floor')
renderer.setPixelRatio(Math.min(devicePixelRatio,1.75))
document.body.append(renderer.domElement)
let redraw=true,lastView=''
function resize(){
  redraw=true
  renderer.setSize(innerWidth,innerHeight)
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
}
resize();window.onresize=resize
const worlds=[],dialog=$('dialog'),menu=new T.Group()
scene.add(menu);menu.visible=false
let current,active,notice,alignEntry,previousView,dive
function message(t){
  clearTimeout(notice);$('#status').hidden=false;$('#status').textContent=t
  notice=setTimeout(()=>$('#status').hidden=true,5500)
}
const canWalk=(x,z)=>worlds[current].canWalk(x,z)
// Keep the virtual foot position independent of headset lean and snap turns.
const feet=new T.Vector3()
function move(x,z){
  feet.set(x,0,z)
  const p=camera.getWorldPosition(new T.Vector3())
  rig.position.x+=x-p.x
  rig.position.z+=z-p.z
  rig.updateMatrixWorld(true)
}
// Slide along solid faces, keeping the same collision rules for both inputs.
function walk(p,delta){
  const {x,z}=p
  const dx=canWalk(x+delta.x,z)?delta.x:0
  const dz=canWalk(x+dx,z+delta.z)?delta.z:0
  rig.position.x+=dx
  rig.position.z+=dz
  feet.x+=dx
  feet.z+=dz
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
    const speed=(worlds[current].speed??1.6)*(Math.min(strength,1)-deadZone)/(1-deadZone)
    step.set(x,0,z).multiplyScalar(speed*dt/strength).applyAxisAngle(up,rig.rotation.y+look.y)
    if(worlds[current].useFeet)walk(feet,step)
    else if(canWalk(head.x,head.z))walk(head,step)
    else rig.position.add(step) // Allow recovery after a physical step into a solid.
  }
  rig.updateMatrixWorld(true)
}
function visit(view){
  menu.visible=false
  if(renderer.xr.isPresenting){
    // Turn the world around the tracked head. Keep pitch under headset control.
    const dir=camera.getWorldDirection(new T.Vector3())
    rig.rotation.y+=view.yaw-Math.atan2(-dir.x,-dir.z)
    rig.updateMatrixWorld(true)
  }else{
    rig.rotation.y=0
    camera.rotation.set(view.pitch,view.yaw,0,'YXZ')
    camera.zoom=1
    camera.updateProjectionMatrix()
  }
  if(worlds[current].snap&&notice){
    clearTimeout(notice)
    $('#status').hidden=true
  }
  move(view.x,view.z)
}
function choose(i){
  if(dive){
    dive.leave()
    rig.quaternion.identity()
    rig.updateMatrixWorld(true)
  }
  if(current!==undefined){
    worlds[current].audio?.stop()
    worlds[current].leave?.()
    scene.remove(worlds[current].root)
  }
  worlds[i]??=places[i].create(software)
  const world=worlds[i]
  document.body.classList.toggle('apollo',!!world.launch)
  dive=world.dive
  document.body.classList.toggle('diving',!!dive&&!world.scenic)
  document.body.classList.remove('hide-ui')
  rig.position.y=0
  if(!renderer.xr.isPresenting)renderer.setPixelRatio(Math.min(devicePixelRatio,dive?1.35:1.75))
  dive?.activate(renderer.xr.isPresenting)
  document.body.classList.toggle('eagle',!!world.stations)
  $('#station').selectedIndex=0
  redraw=true
  previousView=null
  $('#earth span').textContent='Find Earth'
  for(const id of ['#tools','#coords','#moonInfo'])$(id).hidden=!world.earthView
  $('#preview').hidden=!!world.earthView
  document.title=places[i].name+' · VR Playground'
  if(location.hash!==places[i].hash)history.replaceState(null,'',places[i].hash)
  const nav=$('#views')
  nav.replaceChildren()
  nav.setAttribute('aria-label',world.viewLabel??'Terrace views')
  $('#photo').hidden=true
  $('#guide').hidden=!world.snap
  $('#normal').hidden=!!world.snap||!!world.earthView||!!world.scenic
  if(navigator.userActivation?.isActive)world.audio?.start()
  $('#zoom').hidden=!world.views
  for(const view of world.views??[]){
    const button=document.createElement('button')
    button.textContent=view.name
    button.onclick=()=>visit(view)
    nav.append(button)
  }
  camera.zoom=1
  camera.near=world.near??.04
  camera.far=world.far??160
  camera.fov=world.fov??70
  camera.updateProjectionMatrix()
  clearTimeout(notice);notice=null
  $('#status').hidden=!world.ready
  if(world.ready){
    $('#status').textContent='Loading '+places[i].name+'…'
    world.ready.then(()=>{world.loaded=true;redraw=true;if(current===i)$('#status').hidden=true}).catch(error=>{
      console.error(error)
      if(current===i)message('Could not load this place. Please reload the page.')
    })
  }
  renderer.shadowMap.type=world.earthView?T.BasicShadowMap:T.PCFShadowMap
  renderer.shadowMap.enabled=!!world.shadows
  current=i;scene.add(worlds[i].root);scene.fog=worlds[i].fog
  $('#name').textContent=places[i].name;$('#label').textContent=places[i].location.toUpperCase()
  if(world.earthView)$('#label').textContent='APOLLO 11   ·   21 JUL 1969'
  dialog.close()
  buildMenu(world)
  visit(world.portraitSpawn&&!renderer.xr.isPresenting&&camera.aspect<1.15?world.portraitSpawn:world.spawn)
}
function panel(text,y,index,x=0){
  const c=document.createElement('canvas');c.width=x?464:960;c.height=168
  const g=c.getContext('2d')
  g.fillStyle=index===undefined?'#122538':'#ecf1e4';g.beginPath();g.roundRect(0,0,c.width,168,32);g.fill()
  g.fillStyle=index===undefined?'#ddffa7':'#122538';g.font='bold 56px system-ui';g.fillText(text,44,104,c.width-88)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
  const m=new T.Mesh(new T.PlaneGeometry(c.width/800,.21),new T.MeshBasicMaterial({map,transparent:true,fog:false,depthTest:false}))
  m.position.set(x,y,0);m.renderOrder=10;m.userData.index=index;menu.add(m)
}
places.forEach((p,i)=>{
  const b=document.createElement('button');b.textContent=p.name+'   ·   '+p.location
  b.onclick=()=>choose(i);$('#options').append(b)
})
function buildMenu(world){
  menu.clear()
  if(!world.panels){
    const rows=Math.ceil((world.views?.length??0)/2)
    let y=(places.length+rows+1)*.1225
    panel('Choose a place',y)
    places.forEach((place,i)=>panel(place.name,y-=.245,i))
    panel(world.launch||world.scenic?'Trigger to start or pause · Grip for Places':rows?(world.viewLabel??'Terrace views'):world.dive?'Trigger to pause · Right stick for chapters':'Left stick to walk · Right stick to turn',y-=.245)
    world.views?.forEach((view,i)=>{
      if(i%2===0)y-=.245
      panel(view.name,y,places.length+i,i%2?.31:-.31)
    })
    world.panels=menu.children.slice()
  }
  menu.add(...world.panels)
}
function showDialog(help){
  const flight=!!worlds[current].stations
  const scenic=!!worlds[current].scenic
  $('#scenicHelp').hidden=!help||!scenic
  $('#flightGuide').hidden=!help||!flight
  $('#controls').hidden=!help||flight||scenic
  $('#destinations').hidden=help
  dialog.showModal()
}
$('#flightHelp').onclick=()=>showDialog(true)
$('#station').onchange=e=>visit(worlds[current].stations[e.target.selectedIndex])
$('#help').onclick=()=>showDialog(true)
$('#reset').onclick=()=>choose(current)
$('#full').hidden=!document.fullscreenEnabled
$('#full').onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  }catch{message('Fullscreen is unavailable in this browser.')}
}
$('#launch-full').hidden=$('#full').hidden
$('#launch-full').onclick=$('#full').onclick
$('#earth').onclick=()=>{
  const target=previousView||worlds[current].earthView
  previousView=previousView?null:{pitch:camera.rotation.x,yaw:camera.rotation.y}
  camera.rotation.set(target.pitch,target.yaw,0,'YXZ')
  $('#earth span').textContent=previousView?'Back to view':'Find Earth'
}
function toggle(){
  if(!renderer.xr.isPresenting)return dialog.open?dialog.close():showDialog(false)
  menu.visible=!menu.visible
  if(menu.visible){
    const eye=camera,dir=eye.getWorldDirection(new T.Vector3())
    dir.y=0;dir.normalize()
    eye.getWorldPosition(menu.position);menu.position.addScaledVector(dir,1.65)
    menu.rotation.y=Math.atan2(-dir.x,-dir.z);menu.updateMatrixWorld(true)
  }
}
$('#places').onclick=$('#close').onclick=toggle
function photograph(){
  if(!worlds[current].snap?.())return false
  if(!renderer.xr.isPresenting)message('Photo ready · Return to roof to see it')
  return true
}
$('#photo').onclick=photograph
const wake=()=>worlds[current]?.audio?.start()
window.addEventListener('pointerdown',wake)
window.addEventListener('keydown',wake)
for(const type of ['pointermove','pointerdown','click','keydown']){
  window.addEventListener(type,()=>worlds[current]?.launch?.wake())
}
const keys=new Set()
onkeydown=e=>{
  const world=worlds[current]
  if(world.launch&&e.code==='Space'&&!dialog.open&&!renderer.xr.isPresenting){
    if(e.target.matches('button:focus-visible')&&e.target.id!=='launch-play')return
    e.preventDefault()
    if(!e.repeat)world.launch.toggle()
  }
  if(world.stations&&!dialog.open&&!renderer.xr.isPresenting){
    if(e.target.matches('select,input,button')&&['Space','Enter','ArrowLeft','ArrowRight'].includes(e.code))return
    if(!e.repeat)world.key(e.code)
    if(/^Digit[1-5]$/.test(e.code)){
      const i=Number(e.code.at(-1))-1
      $('#station').selectedIndex=i
      visit(world.stations[i])
    }
  }
  if(e.code==='KeyH'&&!e.repeat&&!dialog.open)document.body.classList.toggle('hide-ui')
  if(e.code==='KeyM'&&!e.repeat)toggle()
  if(worlds[current].snap&&!e.repeat&&!dialog.open){
    if(e.code==='KeyR')visit(worlds[current].spawn)
    if(e.code==='Space'){e.preventDefault();photograph()}
  }
  if(dive&&!dialog.open&&!renderer.xr.isPresenting){
    if(e.target.matches('input')&&e.code.startsWith('Arrow'))return
    if(e.code==='Space'){
      if(e.target.matches('button:focus-visible')&&e.target.id!=='dive-play')return
      e.preventDefault()
    }
    if(!e.repeat)dive.key(e.code)
  }
  keys.add(e.code)
}
onkeyup=e=>keys.delete(e.code)
onblur=()=>keys.clear()
const canvas=renderer.domElement
canvas.onwheel=e=>{
  if(dive&&!renderer.xr.isPresenting&&!dialog.open)return dive.zoom(e.deltaY)
  if(!worlds[current].views||renderer.xr.isPresenting||dialog.open)return
  e.preventDefault()
  camera.zoom=T.MathUtils.clamp(camera.zoom*Math.exp(-e.deltaY*.0015),1,3.5)
  camera.updateProjectionMatrix()
}
let press
canvas.onpointerdown=e=>{
  document.activeElement.blur()
  press={x:e.clientX,y:e.clientY}
  canvas.setPointerCapture(e.pointerId)
}
canvas.onpointerup=e=>{
  if(dive||!press||renderer.xr.isPresenting)return
  if(Math.hypot(press.x-e.clientX,press.y-e.clientY)>5)return
  ray.setFromCamera({x:e.clientX*2/innerWidth-1,y:1-e.clientY*2/innerHeight},camera)
  const target=groundHit()
  if(target&&canWalk(target.x,target.z)&&clearPath(ray.ray.origin,target))move(target.x,target.z)
}
canvas.onpointermove=e=>{
  if(!canvas.hasPointerCapture(e.pointerId)||renderer.xr.isPresenting)return
  if(dive){
    dive.drag(e.clientX-press.x,e.clientY-press.y)
    press={x:e.clientX,y:e.clientY}
    return
  }
  worlds[current].launch?.release()
  const sensitivity=worlds[current].launch?Math.max(.0018,camera.fov*Math.PI/180/innerHeight):.004
  camera.rotation.y-=e.movementX*sensitivity
  camera.rotation.x=T.MathUtils.clamp(camera.rotation.x-e.movementY*sensitivity,-1.45,1.45)
}
const ray=new T.Raycaster(),floor=new T.Plane(new T.Vector3(0,1,0),0)
function groundHit(){
  const {height}=worlds[current]
  if(!height)return ray.ray.intersectPlane(floor,new T.Vector3())
  const p=new T.Vector3()
  for(let d=0;d<145;d+=.08){
    ray.ray.at(d,p)
    if(Math.hypot(p.x,p.z)>70)return null
    if(p.y<=height(p.x,p.z)){
      p.y=height(p.x,p.z)
      return p
    }
  }
  return null
}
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
    }else if(dive||worlds[current].hand){line.scale.z=.001}
    else if(!worlds[current].atTip?.()){
      const p=groundHit()
      if(p&&canWalk(p.x,p.z)&&clearPath(ray.ray.origin,p)){
        dot.position.copy(p);dot.position.y+=.04;dot.visible=true;line.scale.z=p.distanceTo(ray.ray.origin)
        return p
      }
    }
  }
  hand.addEventListener('squeezestart',()=>{wake();toggle()})
  let side
  hand.addEventListener('connected',e=>side=e.data.handedness)
  hand.addEventListener('select',()=>{
    if(dive&&!menu.visible)return dive.toggle()
    if(!menu.visible&&worlds[current].hand)return worlds[current].hand(side)
    wake()
    if(!menu.visible&&photograph())return
    const target=aim()
    if(typeof target==='number'){
      if(target<places.length)choose(target)
      else visit(worlds[current].views[target-places.length])
    }
    else if(target)move(target.x,target.z)
  })
  return {hand,aim,dot}
})
$('#enter').onclick=async()=>{
  try{
    if(!navigator.xr||!await navigator.xr.isSessionSupported('immersive-vr'))return message('You’re viewing a preview. Open the HTTPS site in your headset browser to enter VR.')
    dialog.close()
    active=await navigator.xr.requestSession('immersive-vr',{requiredFeatures:['local-floor']})
    active.addEventListener('end',()=>{
      menu.visible=false;hands.forEach(h=>h.dot.visible=false);active=null;turnReady=true
      camera.position.set(0,1.65,0);camera.quaternion.identity();camera.updateMatrixWorld();choose(current);resize()
    })
    const yaw=camera.rotation.y
    await renderer.xr.setSession(active)
    rig.rotation.y=yaw
    dive?.enterXR()
    alignEntry=worlds[current].useFeet
  }catch(e){if(active)await active.end();message('Could not enter VR. Check headset permissions and try again.')}
}
choose(Math.max(0,places.findIndex(p=>p.hash===location.hash)))
onhashchange=()=>choose(Math.max(0,places.findIndex(p=>p.hash===location.hash)))
let last=0
renderer.setAnimationLoop((t,frame)=>{
  const dt=T.MathUtils.clamp((t-last)/1000,0,dive ? .35 : .05);last=t
  dive?.step(dt,rig,camera,renderer,frame,keys,dialog.open||menu.visible||document.hidden)
  if(renderer.xr.isPresenting){
    // Align the board with the seated or standing entry pose once tracking starts.
    if(alignEntry){
      const pose=frame.getViewerPose(renderer.xr.getReferenceSpace())
      if(pose){
        alignEntry=false
        const spawn=worlds[current].spawn
        look.setFromQuaternion(orientation.copy(pose.transform.orientation))
        rig.rotation.y=spawn.yaw-look.y
        feet.set(spawn.x,0,spawn.z)
        const {x,z}=pose.transform.position
        rig.position.copy(feet).sub(step.set(x,0,z).applyQuaternion(rig.quaternion))
        rig.updateMatrixWorld(true)
      }
    }
    if(!dive)walkVR(frame,dt)
    menu.children.forEach(m=>m.material.color.set(0xffffff))
    for(const {hand,aim,dot} of hands){
      if(!hand.visible){dot.visible=false;continue}
      const i=aim()
      if(typeof i==='number')menu.children.find(m=>m.userData.index===i).material.color.set(0xcaff80)
    }
  }else if(!dive&&!dialog.open){
    const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
    const turn=axis('ArrowLeft','ArrowRight')
    if(turn)worlds[current].launch?.release()
    camera.rotation.y+=turn*dt*1.5
    const speed=worlds[current].speed??(keys.has('ShiftLeft')||keys.has('ShiftRight')?5:2.5)
    const v=new T.Vector3(axis('KeyD','KeyA'),0,axis('KeyS','KeyW')).normalize().multiplyScalar(dt*speed)
    v.applyAxisAngle(new T.Vector3(0,1,0),camera.rotation.y)
    if(v.lengthSq())walk(rig.position,v)
  }
  const world=worlds[current]
  if(dive){
    if(renderer.xr.isPresenting)renderer.render(scene,camera)
    else dive.render(renderer,scene,camera)
    return
  }
  const foot=renderer.xr.isPresenting?camera.getWorldPosition(head):rig.position
  rig.position.y=world.height?.(foot.x,foot.z)??0
  world.update(t*.001,world.useFeet?feet:rig.position,renderer,scene,camera)
  if(world.snap)$('#photo').hidden=!world.atTip()
  if(!renderer.xr.isPresenting&&world.earthView){
    if(!world.loaded)return
    const view=[rig.position.x,rig.position.z,camera.rotation.x,camera.rotation.y].join(',')
    if(!redraw&&lastView===view)return
    lastView=view;redraw=false
  }
  renderer.render(scene,camera)
})
