import * as T from 'three'

const {smoothstep,lerp}=T.MathUtils
export function terrain(root,texture){
  let seed=19690720
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const values=Float32Array.from({length:65536},()=>rand()-.5)
  const sample=(x,y)=>values[(x&255)+((y&255)<<8)]
  function noise(x,y,s){
    x/=s;y/=s
    const i=Math.floor(x),j=Math.floor(y),u=smoothstep(x-i,0,1),v=smoothstep(y-j,0,1)
    return lerp(lerp(sample(i,j),sample(i+1,j),u),lerp(sample(i,j+1),sample(i+1,j+1),u),v)
  }
  // Fine spacing at the landing site, progressively wider out to the skyline.
  const mid=152,width=mid*2+1
  const stride=i=>i*.188+Math.sign(i)*Math.pow(Math.abs(i)/mid,7)*106
  const coords=Array.from({length:width},(_,i)=>stride(i-mid))
  const geo=new T.PlaneGeometry(1,1,width-1,width-1).rotateX(-Math.PI/2)
  const {position,uv}=geo.attributes,colors=[]
  for(let i=0;i<position.count;i++){
    const x=coords[i%width],z=coords[Math.floor(i/width)],r=Math.hypot(x,z)
    const level=smoothstep(r,4.6,18),far=smoothstep(r,16,105)
    let y=.011*noise(x,z,.21)+.026*noise(x,z,.72)
    y+=level*(.08*noise(x,z,2)+.26*noise(x,z,6)+.5*noise(x,z,14))
    y+=far*(2.1+5.5*noise(x,z,34)+1.6*noise(x,z,12)+.4*noise(x,z,3))
    position.setXYZ(i,x,y,z)
    uv.setXY(i,(x+.3*noise(x,z,2))/7,-(z+.3*noise(x,z,2))/7)
    const c=(1.74+.44*noise(x,z,4)+.34*noise(x,z,.8)+.2*noise(x,z,.31))*(1-.16*far)
    colors.push(c,c*.976,c*.96)
  }
  function crater(x,z,r,depth){
    for(let j=0;j<width;j++){
      if(Math.abs(coords[j]-z)>r*1.65)continue
      for(let i=0;i<width;i++){
        const k=i+j*width
        let d=Math.hypot(coords[i]-x,coords[j]-z)/r
        if(d>1.65)continue
        d+=.086*noise(coords[i],coords[j],r*.44)
        const profile=.18*Math.exp(-((d-1)**2)*18)-Math.max(0,1-d*d)**1.45
        position.setY(k,position.getY(k)+profile*depth)
        for(let l=0;l<3;l++)colors[k*3+l]*=1+profile*.21
      }
    }
  }
  crater(9,-56,15,3.4) // Little West, east of Eagle
  crater(-13,4,3,.64)
  for(let i=0;i<265;i++){
    const a=rand()*6.28,r=.43+rand()**4*5,d=6+r+rand()*72
    crater(d*Math.sin(a),d*Math.cos(a),r,r*(.08+rand()*.19))
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  const map=texture('dust')
  const soil=new T.Mesh(geo,new T.MeshLambertMaterial({map,vertexColors:true}))
  soil.receiveShadow=soil.castShadow=true
  root.add(soil)

  function interval(x){
    let i=0,j=width-1
    while(j-i>1){
      const m=(i+j)>>1
      if(coords[m]<=x)i=m
      else j=m
    }
    return i
  }
  // Match the two triangles of each cell for walking and teleportation.
  function height(x,z){
    const i=interval(x),j=interval(z),k=i+j*width
    const u=(x-coords[i])/(coords[i+1]-coords[i]),v=(z-coords[j])/(coords[j+1]-coords[j])
    const h=n=>position.getY(n)
    return u+v<1?h(k)*(1-u-v)+h(k+1)*u+h(k+width)*v:
      h(k+1+width)*(u+v-1)+h(k+1)*(1-v)+h(k+width)*(1-u)
  }
  const rockMat=new T.MeshLambertMaterial({map,color:0xb6b3ae,flatShading:true})
  const dummy=new T.Object3D()
  const obstacles=[]
  for(let group=0;group<6;group++){
    const shape=new T.IcosahedronGeometry(1,group<2?1:0)
    const p=shape.attributes.position
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i),y=p.getY(i)
      const size=1+.48*noise(x+group*4,z+y,.66)
      p.setXYZ(i,x*size,y*size,z*size)
    }
    shape.computeVertexNormals()
    const rocks=new T.InstancedMesh(shape,rockMat,group<2?135:820)
    rocks.castShadow=rocks.receiveShadow=true
    for(let i=0;i<rocks.count;i++){
      const a=rand()*Math.PI*2,d=2.7+rand()**1.32*54
      const x=d*Math.sin(a),z=d*Math.cos(a)
      const radius=(group<2?.06+.245*rand()**4:.012+.06*rand()**3)*smoothstep(d,2.5,8)
      dummy.position.set(x,height(x,z)-radius*.095,z)
      dummy.rotation.set(rand()*.55,rand()*6.28,rand()*.4)
      dummy.scale.set(radius,radius*(.4+rand()*.55),radius*(.65+rand()*.6))
      dummy.updateMatrix()
      rocks.setMatrixAt(i,dummy.matrix)
      rocks.setColorAt(i,new T.Color().setScalar(.35+rand()*.79))
      if(radius>.24)obstacles.push([x,z,radius])
    }
    root.add(rocks)
  }
  return {height,obstacles,rand}
}
