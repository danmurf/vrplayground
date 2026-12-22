import * as T from 'three'

// In the browser, keep the ascent in view until the spectator looks away.
// The headset always uses its tracked pose.
export function view(){
  const lookAt=new T.Vector3(),eye=new T.Vector3(),target=new T.Quaternion()
  const rotation=new T.Euler(0,0,0,'YXZ')
  const {damp,degToRad,radToDeg}=T.MathUtils
  let power=1,follow=true,recenter=true
  return {
    reset(){power=1;follow=recenter=true},
    release(){follow=false},
    update(camera,rocket,zoom,dt){
      power=damp(power,zoom?10:1,7,dt)
      const normal=30+Math.max(0,1.45-camera.aspect)*13
      camera.fov=radToDeg(2*Math.atan(Math.tan(degToRad(normal*.5))/power))
      camera.near=.1+.2*(power-1)
      camera.updateProjectionMatrix()
      if(recenter)camera.rotation.set(.023,0,0,'YXZ')
      recenter=false
      if(zoom)follow=true
      if(!follow)return
      camera.getWorldPosition(eye)
      lookAt.copy(rocket.position).sub(eye)
      lookAt.y+=54
      const elevation=Math.atan2(lookAt.y,Math.hypot(lookAt.x,lookAt.z))
      const pitch=zoom?elevation:Math.max(.023,elevation-degToRad(normal*.14))
      rotation.set(pitch,Math.atan2(-lookAt.x,-lookAt.z),0)
      target.setFromEuler(rotation)
      camera.quaternion.slerp(target,1-Math.exp(-dt*13))
    }
  }
}
