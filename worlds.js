import {jumbo} from './jumbo/index.js'
import {atmosphere} from './atmosphere.js'
import * as T from 'three'
export const places = [
  {name:'Beacon Bay',label:'01   /   GOLDEN HOUR',night:false},
  {name:'Pinewater',label:'02   /   BLUE HOUR',night:true},
  {name:'Jumbo Water Tower',label:'03   /   COLCHESTER',hash:'#jumbo',create:jumbo}
]

// The same landing, in metres, keeps physical movement continuous between destinations.
export function landscape({night}) {
  const root=new T.Group()
  let seed=301
  const random=()=> (seed=seed*16807%2147483647)/2147483647

  const horizon=night?0x719cbe:0xffc790
  const update=atmosphere(root,night,horizon)
  root.add(new T.HemisphereLight(night?0xc1daff:0xfff2e7,night?0x56598a:0xffac94,1.65))
  const light=new T.DirectionalLight(night?0xbadfff:0xffdbad,2.15)
  light.position.set(-9,6,-3);root.add(light)
  // Batch the scenery by primitive, with per-instance colours.
  const shapes={box:new T.BoxGeometry(),pine:new T.ConeGeometry(.5,1,8),rock:new T.DodecahedronGeometry(.5),pole:new T.CylinderGeometry(.5,.5,1,16),tower:new T.CylinderGeometry(.32,.5,1,24)}
  const batches={}
  function add(kind,color,x,y,z,w,h,d,ry=0,rz=0){
    const o=new T.Object3D()
    o.position.set(x,y,z);o.rotation.set(0,ry,rz);o.scale.set(w,h,d);o.updateMatrix()
    ;(batches[kind]??=[]).push([o.matrix,color])
  }
  const box=(...a)=>add('box',...a)

  if(night){
    const points=[]
    for(let i=0;i<1800;i++){
      const v=new T.Vector3(random()-.5,random()*.75,random()-.5).normalize().multiplyScalar(90)
      if(v.y>5)points.push(v)
    }
    root.add(new T.Points(new T.BufferGeometry().setFromPoints(points),new T.PointsMaterial({size:.16,color:0xe9faff,fog:false})))
  }
  for(let i=0;i<48;i++){
    const a=i*Math.PI/24,r=45+random()*24,h=(night?12:4)+random()*(night?29:11)
    add('pine',night?0x293956:0x855269,r*Math.sin(a),-4,r*Math.cos(a),34,h,32,a)
  }
  function tree(x,y,z,s){
    add('pole',0x482e37,x,y+s*.38,z,s*.085,s*.76,s*.085)
    for(let j=0;j<3;j++)add('pine',[0x103739,0x195052,0x267063][j],x,y+s*(.42+.21*j),z,s*(.51-.1*j),s*.56,s*(.51-.1*j))
  }
  for(let i=0;i<145;i++){
    const a=random()*Math.PI*2,r=12+random()*16,x=Math.sin(a)*r,z=Math.cos(a)*r
    if(z<0&&Math.abs(x)<(night?9:19))continue
    add('rock',night?0x23374a:0x65445a,x,-1,z,7,3,6,a)
    tree(x,0,z,2+random()*5)
  }
  if(!night){
    for(let i=0;i<46;i++)add('rock',i%2?0x544152:0x794c55,6+random()*8,-1,-19+random()*6,3,2+random()*3,4,random())
    add('tower',0xffeaca,9,4,-16,2.8,7,2.8)
    add('tower',0xc33629,9,4.6,-16,2.28,1.25,2.28)
    add('pole',0x242b40,9,7.5,-16,2.6,.26,2.6)
    add('pole',0xffe68f,9,8.15,-16,1.5,1.1,1.5)
    for(let j=0;j<8;j++)box(0x332837,9+.75*Math.sin(j*Math.PI/4),8.15,-16+.75*Math.cos(j*Math.PI/4),.07,1.1,.07)
    add('pine',0xb33229,9,9.15,-16,2.5,1,2.5)
    add('pole',0x352633,9,9.8,-16,.08,.8,.08)
    for(let i=0;i<3;i++)box(0x34293b,9,2.4+i*1.75,-14.83-i*.12,.32,.58,.19)
    for(let i=0;i<8;i++){
      let x=-4-random()*10,y=5+random()*3
      for(let side of [-1,1])box(0x49394b,x+.24*side,y,-26,.53,.064,.09,0,.36*side)
    }
  }else{
    box(0x754432,-9,1.6,-18,6,3.4,4)
    for(let i of [-1,1]){
      box(0x182238,-9+1.6*i,4.1,-18,4,.26,5,0,-i*.52)
      box(0xffbc65,-9+i*1.8,1.8,-15.97,1.3,1.2,.1)
      box(0x492834,-9+i*1.8,1.8,-15.88,.09,1.2,.1)
    }
    box(0x482d24,-9,1.2,-15.94,1.2,2.4,.18)
    for(let i=0;i<7;i++)box(0x693927,-9,3.3+i*.22,-18,6-i*.8,.23,4)
  }
  for(let i=0;i<40;i++)box([0x956044,0x88563e,0x9b684b][i%3],0,-.1,i*.25-4.875,10,.2,.242)
  for(let x of [-4.8,4.8])for(let z of [-4.8,-1.6,1.6,4.8]){
    box(0x543535,x,-.35,z,.28,2.5,.28)
    box(0x302637,x,.91,z,.35,.12,.35)
    box(0xffd693,x,1.1,z,.22,.3,.22)
    box(0x302637,x,1.28,z,.32,.07,.32)
  }

  for(const [kind,items] of Object.entries(batches)){
    const mesh=new T.InstancedMesh(shapes[kind],new T.MeshStandardMaterial({flatShading:true}),items.length)
    items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(c))})
    root.add(mesh)
  }
  return {root,update,fog:new T.FogExp2(horizon,night ? .018 : .015)}
}
