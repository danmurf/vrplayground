import * as T from 'three'
import {landscape} from './land.js'
import {cockpit} from './plane.js'

// Sample mirrored turns at constant forward speed. Ease the yaw rate in and
// out, so both turns end tangent to straight sections without a steering snap.
function circuit(){
  const points=[],hz=60
  let x=0,z=385
  for(let i=0;i<=168*hz;i++){
    const t=i/hz, u=T.MathUtils.clamp((t-36)/35,0,1)+T.MathUtils.clamp((t-103)/35,0,1)
    const yaw=Math.PI*u-.5*Math.sin(2*Math.PI*u)
    const speed=40*Math.min(1,t/14,(168-t)/30)
    const y=182*T.MathUtils.smootherstep(t,11,63)*(1-T.MathUtils.smootherstep(t,101,145))
    points.push({x,y,z,yaw,bank:-.103*Math.sin(Math.PI*u)**2,speed})
    x+=speed*Math.sin(yaw)/hz
    z-=speed*Math.cos(yaw)/hz
  }
  return points
}

export function earls(){
  const root=new T.Group(),plane=new T.Group()
  root.add(plane,new T.HemisphereLight(0xe6f2ff,0xa49a91,1.92))
  const sun=new T.DirectionalLight(0xfff0d9,2.1)
  // Limit the shadow map to nearby cabin parts. Scenery shadows are baked.
  const sunlight=new T.Vector3(-4,6,3)
  sun.target=plane
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-1.8,right:1.8,top:1.8,bottom:-1.8,near:4,far:12})
  sun.shadow.mapSize.set(1024,1024)
  sun.shadow.normalBias=.003
  sun.shadow.bias=-.0004
  sun.shadow.intensity=.78
  sun.shadow.autoUpdate=false
  root.add(sun)
  const scenery=landscape(root)
  const path=circuit(),instruments=cockpit(plane,path)
  plane.traverse(m=>{
    if(!m.isMesh||m.material.transparent||m.material.isMeshBasicMaterial)return
    m.receiveShadow=true
    // No need to put every button, wire and screw in the shadow map.
    m.castShadow=m.geometry.type==='TubeGeometry'||m.material.map!==null||m.material.isMeshLambertMaterial
  })
  const button=document.querySelector('#fly'),entry=new T.Vector3(),alignment=new T.Quaternion()
  const angles=new T.Euler(0,0,0,'YXZ'),up=new T.Vector3(0,1,0)
  let time,running,align,pan,tilt,lastShadowTime
  function refresh(){
    button.textContent=running?'Pause flight':time===168?'Replay flight':time?'Resume flight':'Start flight'
    button.classList.toggle('underway',running||time>0)
    instruments.label(button.textContent)
  }
  function toggle(){
    if(time===168)time=0
    running=!running
    refresh()
  }
  function activate(){
    time=pan=0;tilt=-.14;running=false;align=true
    button.hidden=false
    button.onclick=toggle
    refresh()
  }
  function drag(x,y){
    pan-=x*.004
    tilt=T.MathUtils.clamp(tilt-y*.004,-1.5,1.5)
  }
  function step(dt,rig,camera,renderer,frame,keys,frozen){
    const xr=renderer.xr.isPresenting
    if(xr&&align){
      const pose=frame?.getViewerPose(renderer.xr.getReferenceSpace())
      if(!pose)return
      entry.copy(pose.transform.position)
      angles.setFromQuaternion(alignment.copy(pose.transform.orientation))
      alignment.setFromAxisAngle(up,-angles.y)
      align=false
    }
    if(!xr){
      entry.set(0,1.65,0)
      alignment.identity()
      if(!frozen)drag((keys.has('ArrowRight')-keys.has('ArrowLeft'))*dt*300,(keys.has('ArrowDown')-keys.has('ArrowUp'))*dt*300)
      camera.rotation.set(tilt,pan,0,'YXZ')
    }
    if(running&&!frozen&&(!xr||frame?.session.visibilityState==='visible')){
      time=Math.min(168,time+Math.min(dt,xr ? .05:.35))
      if(time===168){running=false;refresh()}
    }
    const f=time*60,i=Math.floor(f),a=path[i],b=path[i+1]||a
    const read=k=>T.MathUtils.lerp(a[k],b[k],f-i)
    plane.position.set(read('x'),1.55+read('y'),read('z'))
    plane.rotation.set(0,-read('yaw'),read('bank'),'YXZ')
    sun.position.copy(plane.position).add(sunlight)
    if(time!==lastShadowTime){
      sun.shadow.needsUpdate=true
      lastShadowTime=time
    }
    scenery(plane,time)
    instruments.update(read('speed'),read('y'),read('bank'),read('yaw'),time,(b.y-a.y)*60,plane.position)
    rig.quaternion.copy(plane.quaternion).multiply(alignment)
    rig.position.copy(entry).applyQuaternion(rig.quaternion).negate().add(plane.position)
    rig.updateMatrixWorld(true)
  }
  return {root,shadows:true,scenic:true,near:.068,far:6500,fov:82,fog:new T.FogExp2(0xcad9e1,.00053),
    spawn:{x:0,z:0,pitch:0,yaw:0},canWalk:()=>false,
    dive:{activate,step,drag,toggle,zoom(){},key(code){if(code==='Space')toggle()},
      enterXR(){align=true},leave(){button.hidden=true},render(r,s,c){r.render(s,c)}}}
}
