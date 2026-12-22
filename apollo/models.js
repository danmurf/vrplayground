import * as T from 'three'

// Batch repeated parts by geometry. Coordinates and dimensions are in metres.
export function models(parent,shadows=false){
  const batches=new Map(),up=new T.Vector3(0,1,0)
  function add(shape,color,x,y,z,w,h,d,rotation){
    if(!batches.has(shape))batches.set(shape,[])
    const m=new T.Object3D()
    m.position.set(x,y,z);m.scale.set(w,h,d)
    if(rotation?.isQuaternion)m.quaternion.copy(rotation)
    else if(rotation)m.rotation.set(...rotation)
    m.updateMatrix()
    batches.get(shape).push([m.matrix,new T.Color(color)])
  }
  function beam(a,b,r,color,round=false){
    const dir=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a))
    const length=dir.length(),q=new T.Quaternion().setFromUnitVectors(up,dir.normalize())
    add(round?'tube':'box',color,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,length,r,q)
  }
  function flush(){
    const shapes={
      tube:new T.CylinderGeometry(.5,.5,1,12),box:new T.BoxGeometry(),
      bush:new T.DodecahedronGeometry(.5,0),ball:new T.SphereGeometry(.5,16,10)
    }
    for(const [shape,parts] of batches){
      const m=new T.InstancedMesh(shapes[shape],new T.MeshLambertMaterial(),parts.length)
      parts.forEach(([matrix,color],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,color)})
      m.castShadow=m.receiveShadow=shadows
      parent.add(m)
    }
    batches.clear()
  }
  return {add,beam,flush}
}

export function randomSource(seed){
  return ()=> (seed=seed*16807%2147483647)/2147483647
}
