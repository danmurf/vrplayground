import * as T from 'three'
import {v,workshop} from './geometry.js'
import {bow} from './bow.js'
import {stern,seabed} from './site.js'
import {water} from './water.js'
import {optics} from './optics.js'
import {cabin} from './window.js'
import {sample,chapters,chapterAt,duration} from './route.js'
import {controls} from './interface.js'

export function titanic(software){
  const root=new T.Group(),sea=water(root),draw=optics(software),sub=cabin()
  const fore=new T.Group(),aft=new T.Group()
  aft.position.set(633,0,70)
  root.add(sub,fore,aft)
  bow(workshop(fore,sea.material))
  stern(workshop(aft,sea.material))
  seabed(workshop(root,sea.material))
  const cells=[]
  for(const group of [root,fore,aft]){
    for(const m of group.children)if(m.material===sea.material)
      cells.push([m,m.geometry.boundingBox.clone().translate(group.position)])
  }
  const state={intro:true,playing:false,t:57,light:1,rate:1,active:false,audio:false}
  let pan=0,tilt=0,zoom=1,stickReady=true,elapsed=0
  const lean=v(),seat=v(0,1.65,0),entry=v(),alignment=new T.Quaternion()
  let alignXR=true
  function center(){
    pan=tilt=0;zoom=1
    lean.set(0,0,0)
  }
  function seek(t,play){
    state.intro=false;state.t=T.MathUtils.clamp(t,0,duration)
    state.playing=play&&state.t<duration
    center();ui.refresh()
  }
  function toggle(){
    if(state.intro||state.t>=duration)seek(0,true)
    else{state.playing=!state.playing;ui.refresh()}
  }
  function drag(x,y){
    pan-=x*.0045/zoom;tilt=T.MathUtils.clamp(tilt-y*.0045/zoom,-1.54,1.54)
  }
  const ui=controls(state,seek,toggle,center)
  function key(code){
    if(code==='Space')toggle()
    if(code==='KeyR')center()
    if(code==='BracketRight'||code==='BracketLeft'){
      const i=chapterAt(state.t)+(code==='BracketRight'?1:-1)
      seek(chapters[T.MathUtils.clamp(i,0,chapters.length-1)][0],state.playing)
    }
  }
  function stick(frame){
    for(const source of frame.session.inputSources){
      if(source.handedness!=='right')continue
      const x=source.gamepad?.axes[2]||0
      if(Math.abs(x)<.25)stickReady=true
      if(Math.abs(x)>.7&&stickReady){
        stickReady=false;key(x>0?'BracketRight':'BracketLeft')
        if(!state.playing)toggle()
      }
    }
  }
  const eye=v(),q=new T.Quaternion(),attitude=new T.Euler(0,0,0,'YXZ')
  // The vessel owns the viewport and the lights. The viewer's pose is local
  // to the seat, including the physical tracking origin in a headset.
  function passenger(rig,camera,renderer,frame){
    if(renderer.xr.isPresenting){
      if(alignXR){
        const pose=frame?.getViewerPose(renderer.xr.getReferenceSpace())
        if(!pose)return
        entry.copy(pose.transform.position)
        attitude.setFromQuaternion(alignment.copy(pose.transform.orientation))
        alignment.setFromAxisAngle(v(0,1,0),-attitude.y)
        alignXR=false
      }
      rig.quaternion.copy(q).multiply(alignment)
      rig.position.copy(entry).applyQuaternion(rig.quaternion).negate().add(eye)
      rig.position.addScaledVector(v(0,0,-1).applyQuaternion(q),.32)
    }else{
      rig.quaternion.copy(q)
      rig.position.copy(lean).sub(seat).applyQuaternion(q).add(eye)
      camera.rotation.set(tilt,pan,0,'YXZ')
      const fov=Math.min(82,2*T.MathUtils.radToDeg(Math.atan(Math.max(.64,1.105/camera.aspect))))
      camera.fov=fov/zoom
      camera.updateProjectionMatrix()
    }
    rig.updateMatrixWorld(true)
  }
  let lastView,drawNeeded=true
  function step(dt,rig,camera,renderer,frame,keys,frozen){
    const xr=renderer.xr.isPresenting
    // On CPU-only WebGL avoid queueing identical frames when stopped.
    if(!software||state.playing||xr)elapsed+=dt
    if(!frozen){
      if(xr)stick(frame)
      else{
        const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
        lean.x=T.MathUtils.clamp(lean.x+axis('KeyD','KeyA')*dt*.54,-.38,.38)
        lean.y=T.MathUtils.clamp(lean.y+axis('KeyE','KeyQ')*dt*.48,-.26,.3)
        lean.z=T.MathUtils.clamp(lean.z+axis('KeyS','KeyW')*dt*.57,-.53,.18)
        drag(axis('ArrowRight','ArrowLeft')*dt*305,axis('ArrowDown','ArrowUp')*dt*240)
      }
      if(state.playing){
        state.t+=dt*state.rate
        if(state.t>=duration)seek(duration,false)
      }
    }
    if(software&&!xr){
      const view=[state.t,pan,tilt,zoom,lean.x,lean.y,lean.z,state.light,state.intro,state.playing,innerWidth,innerHeight,sea.ready()].join(',')
      drawNeeded=view!==lastView
      lastView=view
    }
    let [x,y,z,yaw,pitch]=sample(state.t)
    const aspect=camera.aspect
    if(state.intro){
      if(aspect<1){
        yaw+=.07;pitch-=.142
      }else yaw+=.041
    }
    eye.set(x+.16*Math.sin(elapsed*.23),y+.14*Math.sin(elapsed*.37),z+.12*Math.cos(elapsed*.33))
    for(const [mesh,area] of cells)mesh.visible=area.distanceToPoint(eye)<80
    if(software&&!xr){
      const limit=state.playing?340000:1024000
      const scale=Math.min(devicePixelRatio,Math.sqrt(limit/(innerWidth*innerHeight)))
      if(renderer.getPixelRatio()!==scale)renderer.setPixelRatio(scale)
    }
    fore.visible=x<245&&y<130
    aft.visible=x>506&&y<130
    q.setFromEuler(attitude.set(pitch,yaw,0,'YXZ'))
    sub.position.copy(eye)
    sub.quaternion.copy(q)
    passenger(rig,camera,renderer,frame)
    const light=state.light*(.27+.73*T.MathUtils.smoothstep(state.t,5,30))
    sea.update(eye,q,elapsed,light,renderer)
    sub.userData.readout(3800-eye.y,125-yaw*180/Math.PI,state.light)
    ui.update(3800-eye.y)
  }
  function activate(xr){
    alignXR=true;lastView=null
    state.active=true;state.intro=!xr;state.t=xr?0:57;state.playing=xr
    center();ui.refresh()
  }
  return {
    root,canWalk:()=>false,spawn:{x:0,z:0,yaw:0,pitch:0},fog:null,
    dive:{activate,step,key,drag,toggle,
      enterXR(){alignXR=true;if(state.intro)activate(true);else center()},
      zoom(delta){zoom=T.MathUtils.clamp(zoom*Math.exp(-delta*.001),.85,2.45)},
      leave(){state.active=false;ui.leave()},
      render(renderer,scene,camera){if(drawNeeded)draw(renderer,scene,camera)}
    }
  }
}
