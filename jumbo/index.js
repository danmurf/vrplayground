import * as T from 'three'
import {builder} from './build.js'
import {tower} from './tower.js'
import {streets} from './streets.js'
import {planting} from './trees.js'
import {gardens} from './gardens.js'
import {theatre} from './theatre.js'
import {balkerneGate} from './gate.js'

// Adjoining areas share one coordinate system and continuous walking surface.
// Bounds run west, north, east, south in metres relative to Jumbo.
const areas=[
  {bounds:[-59,-17,24,47],build:[tower,streets,gardens,theatre]},
  {bounds:[-94,-20,-58,16],build:[balkerneGate]}
]

export function jumbo(){
  const root=new T.Group()
  const sun=new T.DirectionalLight(0xffecd4,3.42)
  sun.position.set(-40,58,35)
  sun.target.position.set(0,9,0)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-77,right:43,bottom:-69,top:39,near:1,far:150})
  sun.shadow.mapSize.set(2048,2048)
  sun.shadow.normalBias=.027
  sun.shadow.bias=-.00012
  sun.shadow.radius=2
  sun.shadow.autoUpdate=false
  sun.shadow.needsUpdate=true
  root.add(sun,sun.target,new T.HemisphereLight(0xd8e8ff,0xffdec2,1.45))
  const b=builder(root,areas)
  Object.assign(b,planting(b))
  const sky=new T.Mesh(new T.SphereGeometry(122,48,32),
    new T.MeshBasicMaterial({map:b.texture('sky'),side:T.BackSide,depthWrite:false,fog:false}))
  sky.rotation.y=-3.02
  sky.renderOrder=-1
  root.add(sky)
  for(const area of areas){
    for(const build of area.build)build(b)
    b.flush()
  }
  const canWalk=b.finish()
  const x=-56,z=-8
  const probe=new T.CubeCamera(.2,150,new T.WebGLCubeRenderTarget(256,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}))
  probe.position.set(-48,3,-2)
  let reflected=false
  return {root,canWalk,shadows:true,spawn:{x,z,yaw:Math.atan2(x,z),pitch:.29},
    fog:new T.FogExp2(0xc7d4de,.0075),
    update(seconds,position,renderer,scene){
      sky.position.copy(position)
      // Capture a static reflection away from the near glass, once all maps arrive.
      if(!reflected&&b.ready()){
        sky.position.copy(probe.position)
        probe.update(renderer,scene)
        sky.position.copy(position)
        for(const glass of [b.mat.glass,b.mat.glazing]){
          glass.envMap=probe.renderTarget.texture
          glass.needsUpdate=true
        }
        reflected=true
      }
    }
  }
}
