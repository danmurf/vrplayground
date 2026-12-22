import * as T from 'three'

// Heights are measured up from the F-1 bells, in metres.
export function saturn(){
  const rocket=new T.Group()
  const white=0xf5f2e8, black=0x242531, metal=0x998f81
  const surface=new Map()
  function paint(color){
    if(!surface.has(color))surface.set(color,new T.MeshLambertMaterial({color,side:T.DoubleSide}))
    return surface.get(color)
  }
  function part(shape,x,y,z,color){
    const obj=new T.Mesh(shape,paint(color))
    obj.position.set(x,y,z);rocket.add(obj)
    return obj
  }
  function tube(a,b,r,s=r,color=white,x=0,z=0){
    return part(new T.CylinderGeometry(s,r,b-a,32),x,(a+b)/2,z,color)
  }
  // Adjacent black and white sectors share a radius. Overlaying them at
  // almost equal depths would shimmer across the lagoon.
  function checks(a,b,r){
    for(let i=0;i<8;i++){
      part(new T.CylinderGeometry(r,r,b-a,5,1,true,i*Math.PI/4-.36,Math.PI/4),0,(a+b)/2,0,i%2?white:black)
    }
  }
  for(let i=0;i<5;i++){
    const x=i===4?0:3.56*Math.sin(i*Math.PI/2),z=i===4?0:3.56*Math.cos(i*Math.PI/2)
    tube(0,3,1.82,.85,black,x,z)
    if(i===4)continue
    const fin=part(new T.BoxGeometry(.13,4,3.3),x*1.52,4,z*1.52,black)
    fin.rotation.set(-.42,i*Math.PI/2,0,'YXZ')
    tube(1.8,10,1.82,.25,white,x*1.27,z*1.27)
  }
  checks(1.9,14,5.03)
  tube(14,34,5.03)
  checks(34,40,5.03)
  tube(40,42,5.08,5.08,black)
  tube(42,64,5.03)
  tube(67.7,71.5,5.03,3.3,black)
  checks(64,67.7,5.03)
  tube(71.5,82.5,3.3)
  tube(84.4,85.5,3.3)
  tube(82.5,84.4,3.34,3.34,black)
  tube(85.5,94,3.3,1.96)
  tube(94,98,1.96,1.96,metal)
  tube(98,101.5,2.02,.49)
  tube(101.5,106,.33)
  tube(105,110.3,.49,.49)
  tube(110.3,110.65,.49,0)
  for(const y of [10,16,31,37,45,60,63,73,81,85]){
    const r=y>70?3.34:5.055
    tube(y,y+.22,r,r,metal)
  }
  // Roll patterns and vertical lettering on the first stage.
  const canvas=document.createElement('canvas')
  canvas.width=128;canvas.height=640
  const g=canvas.getContext('2d')
  g.fillStyle='#c8331c';g.textAlign='center';g.font='bold 115px sans-serif'
  Array.from('USA').forEach((c,i)=>g.fillText(c,64,120+i*150))
  g.fillRect(7,520,114,66);g.fillStyle='#263c63';g.fillRect(7,520,51,37)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  const decal=new T.Mesh(new T.PlaneGeometry(2.6,13),new T.MeshBasicMaterial({map,transparent:true}))
  decal.position.set(0,24,5.12);rocket.add(decal)
  return rocket
}

// Approximate powered flight through the first 90 seconds. Smooth velocity
// through the pitch manoeuvre, with downrange travel mostly away from KSC.
export function trajectory(t){
  t=Math.max(0,t)
  const h=t*t*(.61+.0069*t+.000019*t*t)
  const d=Math.pow(Math.max(0,t-12),3)*.015
  return new T.Vector3(.41*d,22+h,-4850-.912*d)
}
