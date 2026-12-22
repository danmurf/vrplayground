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
  function center(){pan=tilt=0;zoom=1}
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
    pan-=x*.0035/zoom;tilt=T.MathUtils.clamp(tilt-y*.0035/zoom,-1.25,1.25)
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
  const eye=v(),q=new T.Quaternion()
  let lastView,drawNeeded=true
  function step(dt,rig,camera,renderer,frame,keys,frozen){
    const xr=renderer.xr.isPresenting
    // On CPU-only WebGL avoid queueing identical frames when stopped.
    if(!software||state.playing||xr)elapsed+=dt
    if(!frozen){
      if(xr)stick(frame)
      else{
        const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
        drag(axis('ArrowRight','ArrowLeft')*dt*305,axis('ArrowDown','ArrowUp')*dt*240)
      }
      if(state.playing){
        state.t+=dt*state.rate
        if(state.t>=duration)seek(duration,false)
      }
    }
    if(software&&!xr){
      const view=[state.t,pan,tilt,zoom,state.light,state.intro,state.playing,innerWidth,innerHeight,sea.ready()].join(',')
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
    rig.position.copy(eye);rig.position.y-=1.65
    sub.visible=xr
    if(xr){
      rig.rotation.y=yaw
      sub.position.copy(eye);sub.rotation.y=yaw
      q.setFromEuler(new T.Euler(pitch,yaw,0,'YXZ'))
    }else{
      rig.rotation.y=0
      camera.fov=(aspect<1?65:51)/zoom;camera.updateProjectionMatrix()
      camera.rotation.set(T.MathUtils.clamp(pitch+tilt,-1.55,1.55),yaw+pan,0,'YXZ')
      q.copy(camera.quaternion)
    }
    rig.updateMatrixWorld(true)
    const light=state.light*(.27+.73*T.MathUtils.smoothstep(state.t,5,30))
    sea.update(eye,q,elapsed,light,renderer)
    ui.update(3800-eye.y,125-yaw*180/Math.PI)
  }
  function activate(xr){
    lastView=null
    state.active=true;state.intro=!xr;state.t=xr?0:57;state.playing=xr
    center();ui.refresh()
  }
  return {
    root,canWalk:()=>false,spawn:{x:0,z:0,yaw:0,pitch:0},fog:null,
    dive:{activate,step,key,drag,toggle,
      enterXR(){if(state.intro)activate(true);else center()},
      zoom(delta){zoom=T.MathUtils.clamp(zoom*Math.exp(-delta*.001),.85,2.45)},
      leave(){state.active=false;ui.leave()},
      render(renderer,scene,camera){if(drawNeeded)draw(renderer,scene,camera,state.light)}
    }
  }
}
