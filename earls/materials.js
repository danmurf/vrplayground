import * as T from 'three'

export function randomSource(seed){
  return ()=> (seed=seed*16807%2147483647)/2147483647
}

export function canvas(width,height=width){
  const image=document.createElement('canvas')
  image.width=width;image.height=height
  return image.getContext('2d')
}

export function texture(context,anisotropy=4){
  const map=new T.CanvasTexture(context.canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=anisotropy
  return map
}

export function localMap(name){
  const map=new T.TextureLoader().load(new URL('../jumbo/maps/'+name+'.webp',import.meta.url).href)
  map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping
  return map
}

// Group static parts by shape and material. Moving assemblies get their own parent.
export function parts(parent,material=new T.MeshLambertMaterial()){
  const frame=new T.Matrix4(),batches=new Map(),dummy=new T.Object3D(),up=new T.Vector3(0,1,0)
  const cube=new T.BoxGeometry(),oval=new T.SphereGeometry(.5,16,10),stud=new T.SphereGeometry(.5,8,5),tube=new T.CylinderGeometry(.5,.5,1,12)
  function add(shape,color,x,y,z,w,h,d,rotation){
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d)
    if(rotation?.isQuaternion)dummy.quaternion.copy(rotation)
    else if(rotation)dummy.rotation.set(rotation[0],rotation[1],rotation[2],rotation[3]||'XYZ')
    else dummy.quaternion.identity()
    dummy.updateMatrix()
    if(!batches.has(shape))batches.set(shape,[])
    batches.get(shape).push([dummy.matrix.clone().premultiply(frame),new T.Color(color)])
  }
  const box=(...args)=>add(cube,...args)
  function ball(color,x,y,z,w,h,d,rotation){
    add(Math.max(w,h,d)<.05?stud:oval,color,x,y,z,w,h,d,rotation)
  }
  function rod(color,a,b,r){
    const p=new T.Vector3(...a),v=new T.Vector3(...b).sub(p)
    const mid=p.addScaledVector(v,.5)
    add(tube,color,...mid,2*r,v.length(),2*r,new T.Quaternion().setFromUnitVectors(up,v.normalize()))
  }
  function flush(){
    for(const [shape,items] of batches){
      const mesh=new T.InstancedMesh(shape,material,items.length)
      items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
      parent.add(mesh)
    }
    batches.clear()
  }
  return {frame,box,ball,add,rod,flush}
}
