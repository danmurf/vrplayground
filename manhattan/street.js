import * as T from 'three'
import {fittings} from './roof.js'

const ground=-130.1
const junction=54
const streets=[-119,-39,39,119,199]
const avenues=[-136,junction,168]

// Bake all road paint and paving into one top-down surface.
function pavement(root,random){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=3072
  const g=canvas.getContext('2d')
  g.scale(6,6);g.translate(192,208)
  function rect(x,z,w,d,color){
    g.fillStyle=color;g.fillRect(x,z,w,d)
  }
  rect(-192,-208,512,512,'#888089')
  for(let i=-192;i<320;i+=2)rect(i,-208,.073,512,'#6b6571')
  for(let i=-208;i<304;i+=2)rect(-192,i,512,.073,'#6b6571')
  function road(width){
    rect(-300,-width/2-.45,600,width+.9,'#b6a99c')
    rect(-300,-width/2,600,width,'#33323d')
    rect(-300,1-width/2,600,width-2,'#43414a')
    for(let i=-300;i<300;i+=6){
      rect(i,-.08,3,.16,'#d5ccba')
      for(const side of [-1,1])rect(i,side*(width/2-1.9),6,.14,'#dbd4bf')
    }
  }
  for(const z of streets){
    g.save();g.translate(0,z);road(12);g.restore()
  }
  for(const x of avenues){
    g.save();g.translate(x,0);g.rotate(Math.PI/2);road(x===junction?10:19);g.restore()
    for(const z of streets){
      const w=x===junction?5:9.5
      g.save();g.translate(x,z)
      rect(-w-1,-7,w*2+2,14,'#403e48')
      for(const side of [-1,1]){
        for(let i=-5.6;i<6;i+=1.15)rect(side*(w+2.2)-1.5,i,3,.56,'#e2d9c9')
        for(let i=.3-w;i<w;i+=1.15)rect(i,side*8-1.5,.56,3,'#e2d9c9')
        rect(side*(w+5),-5,.32,10,'#eee3d5')
        rect(-w,side*11,w*2,.32,'#eee3d5')
      }
      g.restore()
    }
  }
  // A sunken plaza with stone steps, a fountain and cafe terraces.
  rect(67,-16,29,32,'#544952')
  for(let i=0;i<6;i++)rect(67+i*.5,-16+i*.5,29-i,32-i,i%2?'#988b88':'#736768')
  rect(70,-13,23,26,'#c0aea3')
  rect(74,-10,15,20,'#819b9e')
  rect(74.5,-9.5,14,19,'#446979')
  for(let i=0;i<110000;i++){
    rect(random()*400-160,random()*360-160,.1+random()*.6,.25,i%2?'#1c1b251e':'#ffdeb515')
  }
  // Soft shadows under the trees and lamp poles, and light spilling down
  // the cross streets between the long shadows of the towers to the west.
  for(const side of [-1,1]){
    for(let i=0;i<8;i++){
      g.beginPath();g.ellipse(85+side*16,-25+i*7,5,2.3,-.14,0,Math.PI*2)
      g.fillStyle='#211f364f';g.fill()
    }
    for(let i=0;i<9;i++)rect(65+i*11,39+side*7.5,9,.26,'#17142a69')
  }
  for(const z of streets){
    const light=g.createLinearGradient(0,z-11,0,z+12)
    light.addColorStop(0,'#11112747')
    light.addColorStop(.28,'#11112718')
    light.addColorStop(.57,'#ffaf621e')
    light.addColorStop(1,'#18132655')
    rect(-192,z-11,512,23,light)
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const mesh=new T.Mesh(new T.PlaneGeometry(512,512),new T.MeshBasicMaterial({map}))
  mesh.rotation.x=-Math.PI/2;mesh.position.set(64,ground,48);root.add(mesh)
  // Continue the cross streets beyond the detailed central blocks.
  const {box,finish}=fittings(root)
  for(const z of streets){
    for(const x of [-520,648]){
      box(x,ground-.18,z,656,.22,18,0x625e69)
      box(x,ground-.05,z,656,.08,12,0x393841)
    }
  }
  finish()
}

// One draw call for moving bodies, glass, lights, shadows and pedestrians.
function traffic(root,random){
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),1800)
  mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  root.add(mesh)
  const matrix=new T.Matrix4(),color=new T.Color()
  let count=0
  function part(x,y,z,w,h,d,tint){
    mesh.setMatrixAt(count,matrix.makeScale(w,h,d).setPosition(x,ground+y,z))
    mesh.setColorAt(count++,color.set(tint))
  }
  const paint=[0xffb312,0xded5c5,0x222639,0x9298a6,0xae4236,0xf7a412,0x486079]
  function car(x,z,axis,dir,id,stop){
    const bus=id%13===7,van=id%8===4,taxi=!bus&&!van&&[0,5].includes(id%7)
    const size=bus?10:van?5.4:4.5,w=bus?2.55:1.91,h=bus?2.95:van?2.3:1.44
    const body=bus||van?0xe2ddd4:paint[id%7]
    function box(u,y,v,l,b,d,col){
      u*=dir
      if(axis)part(x+v,y,z+u,d,b,l,col)
      else part(x+u,y,z+v,l,b,d,col)
    }
    box(.22,.04,.18,size+.54,.04,w+.35,0x26242f)
    box(0,h*.38,0,size,h*.57,w,body)
    box(-.08,h*.76,0,bus||van?size-.1:3.06,h*.36,w-.13,0x24334b)
    box(-.2,h*.96,0,bus||van?size-.83:1.94,.15,w-.26,body)
    if(taxi)box(0,h+.15,0,.38,.3,1.12,0xfff1bc)
    if(bus)box(-1.4,h+.12,0,3.1,.22,1.55,0x8d92a1)
    for(const s of [-1,1]){
      box(size/2,h*.6,.62*s,.15,.22,.43,0xfff6b9)
      box(-size/2,h*.62,.62*s,.18,.22,.43,stop?0xff361e:0xa51919)
    }
  }
  const walkers=Array.from({length:82},()=>[random(),random(),random()])
  // A platoon traverses the junction in the green phase, then queues
  // upstream for the next cycle. Wrap only at the end of the block.
  function queue(t,axis,lane,offset,limit,period){
    const phase=(t+period)%period
    for(let j=0;j<5;j++){
      const u=phase-j*.62
      const start=15+j*7
      const run=Math.max(0,u)*12
      let distance=start-run
      if(distance< -limit)distance=Math.max(start,distance+2*limit)
      const id=offset+j
      if(axis)car(lane,39+distance,true,-1,id,distance===start)
      else car(junction+distance,lane,false,-1,id,distance===start)
    }
  }
  return t=>{
    count=0
    queue(t,false,37,0,120,24)
    queue(t-.6,false,41,8,120,24)
    queue(t-12,true,53.6,15,64,24)
    for(const z of streets){
      for(let i=0;i<14;i++){
        if(z===39){
          if(i<10)car(70+i*8.5,44.03,false,-1,i%6,false)
          continue
        }
        const dir=z===-39||z===119?1:-1
        car(T.MathUtils.euclideanModulo(t*dir*9+i*27,378)-119,z+(i%2?2:-2),false,dir,i+29,false)
      }
    }
    for(const x of [-136,168])for(let i=0;i<25;i++){
      const dir=x<0?-1:1
      car(x+((i%3)-1)*4,T.MathUtils.euclideanModulo(t*dir*10+i*17,400)-160,true,dir,i,false)
    }
    for(const [i,[a,b,c]] of walkers.entries()){
      const x=64+T.MathUtils.euclideanModulo(a*90+t*(i%2?1:-1),90)
      const z=(i%2?47:31)+(b-.5)*2.3
      part(x+.28,.08,z,.96,.04,.51,0x403540)
      part(x,.9,z,.41,1.42,.61,paint[Math.floor(c*7)])
      part(x,1.65,z,.32,.31,.32,0xc58e69)
    }
    for(const side of [-1,1]){
      const phase=t%24,go=phase<10,wait=phase>=12&&phase<22
      part(54+side*6.6,5,39+side*6.6,.64,.58,.64,go?0x37ffab:0xff3124)
      part(54+side*6.6,5,39-side*6.6,.64,.58,.64,wait?0x37ffab:0xff3124)
    }
    mesh.count=count;mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true
  }
}

export function street(root){
  let seed=47
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
  pavement(root,random)
  const {box,tube,finish}=fittings(root)
  for(const side of [-1,1]){
    for(const z of [32.4,45.6]){
      const x=54+side*6.6
      tube(x,ground+2.5,z,.19,5,.19,0x332c32)
      box(x,ground+4.5,z,.72,.8,.72,0xf4a826)
    }
    for(let i=0;i<9;i++){
      const x=65+i*11,z=39+side*7.5
      tube(x,ground+3.4,z,.18,6.8,.18,0x272733)
      box(x,ground+6.8,z-side*.7,.19,.15,1.55,0x424152)
      box(x,ground+6.78,z-side*1.6,.6,.25,.96,0xffe292)
    }
    for(let i=0;i<8;i++){
      const z=-25+i*7,x=81+side*16
      box(x,ground+.47,z,2.8,.94,2.8,0x73645d)
      tube(x,ground+2,z,.46,4,.46,0x453331)
      for(let j=0;j<7;j++)tube(x+random()*2-1,ground+3+random()*2,z+random()*2-1,2.5,2,2.5,j%2?0x4a6135:0x2f4b38)
    }
  }
  for(const x of [70,92])for(let z=-18;z<=18;z+=6){
    tube(x,ground+1,z,.16,2,.16,0x564039)
    tube(x,ground+2.2,z,3.5,.51,3.5,z%12?0xdd5239:0xffedc4)
  }
  // Mechanical details on low surveyed setbacks, in elevation coordinates.
  for(const [x,z,h] of [[32,20,29.7],[30,-19,29.7],[118,26,57.5],[124,67,73.4],[16,63,38.6],[31,82,86.2],[0,-57,40.6]]){
    const y=h-149.16
    for(let j=0;j<4;j++){
      const u=x+(j%2)*3.6,v=z+Math.floor(j/2)*4
      box(u,y+.95,v,3,1.9,3.4,0x888890)
      tube(u,y+1.93,v,2.4,.09,2.4,0x363543)
      tube(u,y+2,v,.62,.17,.62,0x71727b)
    }
    if(x===32||x===118){
      for(const a of [-1,1])for(const b of [-1,1])box(x+a*1.4,y+2,z-6+b*1.4,.25,4,.25,0x372f33)
      tube(x,y+6,z-6,4.8,5.5,4.8,0x926340)
      for(let j=0;j<5;j++)tube(x,y+3.6+j*1.2,z-6,4.9,.15,4.9,0x302a30)
      const cap=new T.Mesh(new T.ConeGeometry(2.75,1.65,16),new T.MeshStandardMaterial({color:0x46404a}))
      cap.position.set(x,y+9.55,z-6);root.add(cap)
    }
  }
  finish()
  return traffic(root,random)
}
