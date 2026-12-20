import {groundShade,shade} from './shading.js'
import * as T from 'three'

// Static geometry is grouped by material. Project masonry in metres so that
// courses continue through adjoining piers, arch spandrels and mouldings.
export function builder(root,areas){
  let seed=1883
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  const contact=groundShade(areas)
  const manager=new T.LoadingManager()
  let loaded=false
  manager.onLoad=()=>loaded=true
  const loader=new T.TextureLoader(manager),batches=new Map(),blocks=[]
  function texture(name,normal=false){
    const map=loader.load(new URL('./maps/'+name+'.webp',import.meta.url).href)
    if(!normal)map.colorSpace=T.SRGBColorSpace
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.anisotropy=4
    return map
  }
  function surface(scale,params={}){
    const material=params.isMaterial?params:new T.MeshStandardMaterial({roughness:.88,vertexColors:true,...params})
    const batch={scale,material,position:[],normal:[],uv:[],color:[],index:[]}
    batches.set(material,batch)
    return material
  }
  function tiled(name,scale,relief=0){
    const params={map:texture(name)}
    if(relief){
      params.normalMap=texture(name+'-normal',true)
      params.normalScale=new T.Vector2(relief,relief)
    }
    return surface(scale,params)
  }
  const mat={
    plain:surface(1),brick:tiled('brick_wall_006',2.8,.85),
    aged:tiled('red_bricks_02',2.5,.9),stone:tiled('grey_plaster',2.2),
    iron:tiled('rusty_painted_metal',4),roof:tiled('clay_roof_tiles_02',2.5),
    yard:tiled('concrete_pavers_02',2.3,.65),
    paving:tiled('herringbone_brick_02',2),grass:tiled('grass_ground',4.5),bark:tiled('bark_platanus',1.8),
    ruin:tiled('stone_wall_03',2,.95),buff:tiled('yellow_brick',2.45,.55),
    plaster:tiled('white_plaster_02',3.8),wood:tiled('oak_wood_planks',2.1),
    glass:surface(1,new T.MeshBasicMaterial({vertexColors:true,combine:T.MixOperation,reflectivity:.24})),
    glazing:surface(1,new T.MeshBasicMaterial({vertexColors:true,combine:T.MixOperation,reflectivity:.62,
      transparent:true,opacity:.5,depthWrite:false})),
    tar:tiled('asphalt_02',5.5)
  }
  const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry()
  let frame=new T.Matrix4()
  function local(x,z,angle,fn){
    const prev=frame
    frame=prev.clone().multiply(new T.Matrix4().makeRotationY(angle).setPosition(x,0,z))
    fn()
    frame=prev
  }
  const p=new T.Vector3(),n=new T.Vector3(),c=new T.Color()
  function add(geo,m,tint,x,y,z,w=1,h=1,d=1,rotation=new T.Euler()){
    const batch=batches.get(m),start=batch.position.length/3
    const {position,normal,uv}=geo.attributes
    const transform=new T.Matrix4().compose(new T.Vector3(x,y,z),
      rotation.isQuaternion?rotation:new T.Quaternion().setFromEuler(rotation),new T.Vector3(w,h,d))
    const normals=new T.Matrix3().getNormalMatrix(transform)
    c.set(tint)
    for(let i=0;i<position.count;i++){
      p.fromBufferAttribute(position,i).applyMatrix4(transform)
      n.fromBufferAttribute(normal,i).applyMatrix3(normals).normalize()
      if(batch.scale){
        const side=Math.abs(n.x)>Math.abs(n.z),flat=Math.abs(n.y)>.7
        batch.uv.push((side&&!flat?p.z:p.x)/batch.scale,(flat?-p.z:p.y)/batch.scale)
      }else batch.uv.push(uv.getX(i),uv.getY(i))
      p.applyMatrix4(frame);n.transformDirection(frame)
      batch.position.push(p.x,p.y,p.z)
      batch.normal.push(n.x,n.y,n.z)
      const tintAtVertex=geo.attributes.color
      if(tintAtVertex)batch.color.push(c.r*tintAtVertex.getX(i),c.g*tintAtVertex.getY(i),c.b*tintAtVertex.getZ(i))
      else batch.color.push(c.r,c.g,c.b)
    }
    const indices=geo.index?.array
    for(let i=0;i<(indices?.length??position.count);i++)batch.index.push(start+(indices?indices[i]:i))
  }
  function box(m,tint,x,y,z,w,h,d,ry=0,rz=0,rx=0){
    add(cube,m,tint,x,y,z,w,h,d,new T.Euler(rx,ry,rz,'YXZ'))
  }
  function panel(m,tint,x,y,z,w,h,ry=0,rx=0,rz=0){
    add(plane,m,tint,x,y,z,w,h,1,new T.Euler(rx,ry,rz,'YXZ'))
  }
  const rods=new Map()
  function rod(m,tint,from,to,r,taper=1,sides=8){
    const axis=new T.Vector3(...to).sub(new T.Vector3(...from))
    const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.clone().normalize())
    const key=sides+'-'+taper
    if(!rods.has(key))rods.set(key,new T.CylinderGeometry(taper,1,1,sides))
    add(rods.get(key),m,tint,...from.map((v,i)=>(v+to[i])/2),r,axis.length(),r,q)
  }
  function profile(points,m,tint,x,y,z,depth){
    const shape=new T.Shape(points.map(([u,v])=>new T.Vector2(u,v)))
    const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false})
    add(geo,m,tint,x,y,z-depth/2)
  }
  function block(x,z,w,d,shadow=true){
    if(shadow)contact.stamp(frame,x,z,w,d)
    const inv=frame.clone().invert().elements
    // Circular clearance lets the walker round the staircase pier.
    blocks.push((a,b)=>{
      const dx=Math.max(0,Math.abs(a*inv[0]+b*inv[8]+inv[12]-x)-w/2)
      if(dx>=.21)return false
      const dz=Math.max(0,Math.abs(a*inv[2]+b*inv[10]+inv[14]-z)-d/2)
      return dx*dx+dz*dz<.21*.21
    })
  }
  function flush(){
    for(const [material,b] of batches){
      if(!b.index.length)continue
      const geo=new T.BufferGeometry()
      for(const attr of ['position','normal','color','uv'])
        geo.setAttribute(attr,new T.Float32BufferAttribute(b[attr],attr==='uv'?2:3))
      geo.setIndex(b.index)
      if(!material.alphaTest)shade(material,contact,mat.stone.map)
      const mesh=new T.Mesh(geo,material)
      mesh.castShadow=!material.transparent
      mesh.receiveShadow=true
      root.add(mesh)
      for(const key of ['position','normal','color','uv','index'])b[key]=[]
    }
  }
  function finish(){
    flush()
    contact.bake()
    batches.clear()
    return (x,z)=>areas.some(({bounds:[west,north,east,south]})=>
      x>=west&&x<=east&&z>=north&&z<=south)&&!blocks.some(test=>test(x,z))
  }
  function lettering(text,color,background,font='bold 84px Georgia'){
    const canvas=document.createElement('canvas')
    canvas.width=1024;canvas.height=144
    const ctx=canvas.getContext('2d')
    ctx.fillStyle=background;ctx.fillRect(0,0,1024,144)
    ctx.fillStyle=color;ctx.font=font;ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.fillText(text,512,76,975)
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
    return surface(0,{map})
  }
  return {ready:()=>loaded,mat,add,box,panel,rod,local,profile,block,flush,finish,surface,lettering,random,texture}
}
