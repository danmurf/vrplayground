import * as T from 'three'
import {models,randomSource} from './models.js'

export function complex(root){
  const site=new T.Group()
  site.position.z=-4850
  root.add(site)
  const {add,beam,flush}=models(site),rand=randomSource(3901)
  const box=(...args)=>add('box',...args)
  const red=0xb14529,rust=0x82321f,steel=0x667380,ivory=0xece9db
  // Berm, concrete hardstand and mobile launch platform.
  box(0x647069,0,-32,-580,16000,63,1300)
  const berm=new T.CylinderGeometry(93,158,15,4,1,false,Math.PI/4)
  const concrete=new T.TextureLoader().load(new URL('../jumbo/maps/grey_plaster.webp',import.meta.url).href)
  concrete.colorSpace=T.SRGBColorSpace
  concrete.wrapS=concrete.wrapT=T.RepeatWrapping
  concrete.repeat.set(18,1)
  const mound=new T.Mesh(berm,new T.MeshLambertMaterial({color:0xc6b798,map:concrete}))
  mound.scale.x=1.52;mound.position.y=6;site.add(mound)
  box(0x6d7074,-10,17.7,0,49,8.5,41)
  for(let i=0;i<14;i++)box(steel,-33+i*3.5,17.7,21,.56,8,1.2)
  box(0x373e47,-10,21.5,21,49,1.1,1.8)
  box(0x44494f,-10,14,21,49,1.5,1.8)
  for(let j=0;j<13;j++){
    const x=-33+j*3.5
    beam([x,14,21.3],[x+3.5,21.7,21.3],.44,steel)
    box(ivory,x,22.6,21,.18,1.2,.2)
  }
  for(const side of [-1,1]){
    for(let j=0;j<3;j++){
      const x=side*(36+j*1.8)
      beam([x,14,66],[x,1,113],.87,j?steel:ivory,true)
    }
    box(0x777667,side*66,13.9,62,52,.81,4)
    box(0x505451,side*70,15,49,7,3.5,5)
    for(let j=0;j<8;j++){
      const x=side*(64+j*3)
      box(steel,x,15,62,.25,2.1,.25)
    }
    beam([side*64,16,62],[side*85,16,62],.23,ivory)
  }
  // Red lattice launch umbilical tower. Cross braces on all four faces.
  for(let i=0;i<16;i++){
    const y=22+i*7.5
    box(rust,-22,y,0,16,1,16)
    box(0xa29a8f,-22,y+.7,0,16.3,.34,16.3)
    box(steel,-22,y+2.1,8,16,.26,.26)
    for(let j=0;j<6;j++)box(red,-29+j*2.7,y+1.28,8,.25,1.6,.25)
    for(const s of [-1,1]){
      for(const d of [-1,1])box(red,-22+s*7,y+3.75,d*7,1.15,7.5,1.15)
      for(const d of [-1,1]){
        beam([-22+7*d,y+1,s*7],[-22,y+7.5,s*7],.62,red)
        beam([-22+7*s,y+1,d*7],[-22+7*s,y+7.5,0],.62,rust)
      }
    }
  }
  box(steel,-23,82,0,6,120,6)
  for(let j=0;j<4;j++)add('tube',j%2?ivory:steel,-27+j*1.1,81,7.7,.5,118,.5)
  box(red,-22,142,0,16,1.5,16)
  box(rust,-22,145,0,6,6,6)
  beam([-31,147,0],[9,154,0],1.25,red)
  beam([-30,148,0],[-22,154,0],.45,red)
  beam([-22,154,0],[9,154,0],.34,steel)
  beam([-22,145,0],[-22,160,0],.45,ivory)
  const arms=new T.Group()
  arms.position.set(-15,0,2)
  site.add(arms)
  const arm=models(arms)
  for(const y of [34,51,63,78,89,97,106,117]){
    arm.add('box',red,5,y,0,10,1.1,2.6)
    arm.add('box',steel,5,y+.9,0,10,.6,2)
    arm.beam([0,y-3,0],[6,y,0],.53,rust)
  }
  arm.flush()
  // Lightning protection, propellant spheres, pipes, blockhouses and scrub.
  for(const x of [-158,-96,104,184]){
    const h=32+rand()*38
    beam([x,0,0],[x,h,0],.83,steel)
    for(const s of [-1,1])beam([x+s*13,0,0],[x,h*.81,0],.22,steel)
  }
  for(const x of [-227,264]){
    add('ball',ivory,x,14,-20,21,21,21)
    for(const s of [-1,1])box(steel,x+s*5,4,-20,1.3,9,1.3)
    beam([x,4,-20],[0,4,-20],1.35,ivory)
  }
  for(let i=0;i<115;i++){
    const x=(i%2?1:-1)*(120+rand()*3500),w=12+rand()*42,h=5+rand()*12
    box(i%3?0xbfc5c2:steel,x,h/2,-80,w,h,24)
    box(ivory,x,h,-80,w+1,1,26)
  }
  for(let i=0;i<2300;i++){
    const x=(rand()-.5)*15500
    const z=Math.abs(x)<300?-150:rand()*65-40
    add('bush',new T.Color().setHSL(.22+rand()*.12,.15,.16+rand()*.16),x,2,z,20+rand()*45,8+rand()*23,26)
  }
  for(let i=0;i<400;i++){
    const x=rand()*680-340
    const h=1+rand()*(Math.abs(x)<100?1.7:5)
    add('bush',new T.Color().setHSL(.19+rand()*.11,.27,.18+rand()*.25),x,.27,120+rand()*4,4+rand()*9,h,4)
  }
  flush()
  return t=>{arms.rotation.y=T.MathUtils.smoothstep(t,-.65,1.8)*Math.PI*.5}
}
