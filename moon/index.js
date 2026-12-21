import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {terrain} from './terrain.js'
import {equipment} from './equipment.js'

export function moon(){
  const manager=new T.LoadingManager(),root=new T.Group(),loader=new T.TextureLoader(manager)
  const ready=new Promise((resolve,reject)=>{manager.onLoad=resolve;manager.onError=reject})
  function texture(name){
    const map=loader.load('./moon/'+name+'.webp')
    if(name!=='earth')map.wrapS=map.wrapT=T.RepeatWrapping
    map.anisotropy=4
    if(name!=='folds')map.colorSpace=T.SRGBColorSpace
    return map
  }
  const ground=terrain(root,texture)
  const {height,obstacles}=ground
  const sun=new T.DirectionalLight(0xfff9ef,3.78)
  sun.position.set(24,12,-44)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-25,right:25,top:12,bottom:-10,near:1,far:104})
  sun.shadow.mapSize.set(4096,2048)
  sun.shadow.normalBias=.014
  sun.shadow.bias=-.00005
  sun.shadow.radius=1
  sun.shadow.autoUpdate=false
  sun.shadow.needsUpdate=true
  root.add(sun,sun.target,new T.HemisphereLight(0xcbdaff,0xffeee1,.33))

  const sky=new T.Group()
  root.add(sky)
  // Looking west (+Z) from 23.47 E, including about -7 degrees of libration.
  const earth=new T.Mesh(new T.PlaneGeometry(3.3,3.3),new T.MeshBasicMaterial({
    map:texture('earth'),side:T.DoubleSide
  }))
  earth.position.set(-19,86,47.34).setLength(100)
  earth.lookAt(0,0,0)
  sky.add(earth)
  const star=new T.Mesh(new T.SphereGeometry(.47,32,16),new T.MeshBasicMaterial())
  star.position.copy(sun.position).setLength(100)
  const glow=new T.Sprite(new T.SpriteMaterial({map:glare(),blending:T.AdditiveBlending,depthWrite:false}))
  glow.scale.setScalar(38);glow.position.copy(star.position)
  sky.add(star,glow)

  const foil=texture('foil'),folds=texture('folds')
  const materials={}
  function material(name,color,wrinkle=0,shine=0){
    const m=new T.MeshPhongMaterial({color,side:T.DoubleSide,
      specular:new T.Color().setScalar(shine),shininess:22})
    if(wrinkle){
      m.map=foil;m.normalMap=folds;m.normalScale.setScalar(wrinkle)
      m.emissiveMap=foil;m.emissive.copy(m.color).multiplyScalar(.135)
    }
    materials[name]=m
    return m
  }
  material('gold',0xffbc54,.52,.44)
  material('kapton',0xffa325,1.12,.28)
  material('blanket',0x26252a,.55,.04)
  material('silver',0xe6e3da,0,.38)
  material('white',0xfffdf2,0,.15)
  material('steel',0x75716a,0,.16)
  material('carbon',0x19171a,0,.03)
  material('engine',0x413a35,.18,.1)
  material('alloy',0xd1d0c7,0,.21)
  materials.alloy.normalMap=folds
  materials.alloy.normalScale.setScalar(.045)
  material('hatch',0x948c7f)
  material('light',0xffe4ae)
  new GLTFLoader(manager).load('./moon/eagle.glb',({scene})=>{
    scene.traverse(m=>{
      if(!m.isMesh)return
      const mat=materials[m.material.name].clone()
      mat.vertexColors=true
      m.material=mat
      if(['alloy','kapton','hatch','blanket'].includes(mat.name)){
        const edges=new T.EdgesGeometry(m.geometry,16)
        m.add(new T.LineSegments(edges,new T.LineBasicMaterial({color:0x171616,transparent:true,opacity:.67})))
      }
      m.castShadow=m.receiveShadow=true
    })
    root.add(scene)
    sun.shadow.needsUpdate=true
  })
  equipment(root,materials,ground)
  function canWalk(x,z){
    const a=Math.abs(x),b=Math.abs(z)
    if(Math.hypot(x,z)>70||Math.max(a,b)<2.55&&a+b<3.67)return false
    if(Math.min(a,b)<.69&&Math.max(a,b)<4.93)return false
    return !obstacles.some(([u,v,r])=>(x-u)**2+(z-v)**2<(r+.14)**2)
  }
  const earthView={yaw:Math.atan2(-earth.position.x,-earth.position.z),pitch:Math.asin(earth.position.y/100)}
  return {root,ready,canWalk,height,earthView,shadows:true,fog:null,
    far:260,fov:65,portraitSpawn:{x:18.8,z:13.9,yaw:1.055,pitch:.08},
    spawn:{x:9.55,z:6.45,yaw:1.305,pitch:.088},
    update(t,position){sky.position.copy(position);sky.position.y+=1.65}
  }
}
function glare(){
  const c=document.createElement('canvas');c.width=c.height=512
  const g=c.getContext('2d'),r=g.createRadialGradient(256,256,0,256,256,256)
  for(const [p,a] of [[0,1],[.025,1],[.04,.51],[.12,.17],[.35,.044],[1,0]])r.addColorStop(p,'rgba(255,248,234,'+a+')')
  g.fillStyle=r;g.fillRect(0,0,512,512)
  return new T.CanvasTexture(c)
}
