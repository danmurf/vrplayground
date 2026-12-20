import {plaza} from './plaza.js'
import * as T from 'three'
import {lawn} from './trees.js'

const pi=Math.PI,black=0x242729
export function gardens(b){
  const {box,rod,block,local,random,mat:{bark,plain,grass},panel}=b
  const {leaves,tree}=b
  plaza(b,leaves)
  for(const args of [[-6.8,14,13,5.1],[6.6,19,12,5],[8,13,10,3],[-10,34,11,4.8],
    [6,40,14,4.3],[-8,45,11,4],[-60,21,16,6],[-65,11,17,6],[-71,28,14,6],
    [-29,-13,12,3.35],[-26,-13,11,3.15],[23,-8,12,4.8],[19,-17,14,5],
    [-86,14,12,5],[-71,8,13,4.6],[13,53,13,5],[-68,41,17,7]])tree(...args)
  function hedge(x,z,w,d){
    block(x,z,w,d)
    box(grass,0x506c36,x,.4,z,w-.1,.9,d-.1)
    for(let i=0;i<(w+d)*22;i++)panel(leaves,0x98ae74,x+(random()-.5)*w,.39+random()*.46,
      z+(random()-.5)*d,1.16,.98,random()*6,random()*1.45,random()*1.5-.75)
  }
  for(let i=-4;i<=1;i++)hedge(i*12-6.5,-16.48,5,.88)
  hedge(8.5,32,1,16)
  // Planted island beside the turn towards Church Street.
  box(b.mat.stone,0xddd5c3,-8.8,.007,39,4.63,.114,17.7)
  box(grass,0xe2d9a9,-8.8,.063,39,4.38,.056,17.45)
  hedge(-7.19,39,.85,16.6)
  for(let i=0;i<=10;i++){
    const z=30.88+i*1.59
    box(b.mat.wood,0xb6a489,-10.76,.47,z,.13,.93,.13)
    if(i<10)box(b.mat.wood,0xc2b9a9,-10.76,.72,z+.795,.091,.14,1.6)
  }
  block(-10.76,38.83,.13,16.04)
  // Triangular Corten beds across the theatre forecourt.
  for(let i=0;i<4;i++){
    const x=-39+i*4.1,z=-1.55+i*1.37
    local(x,z,.52,()=>{
      block(0,0,2.7,2.7)
      const soil=new T.CircleGeometry(1.51,3,Math.PI/2).rotateX(-pi/2)
      b.add(soil,b.mat.bark,0x503422,0,.71,0)
      for(let j=0;j<3;j++)local(0,0,j*2*pi/3,()=>{
        box(b.mat.iron,0xdfb19a,0,.38,.78,2.74,.84,.07)
        box(plain,0x88523b,0,.81,.75,2.65,.035,.14)
        for(let k=0;k<25;k++)panel(leaves,0xbec788,(random()-.5)*2,.81,random()*.7,.79,.62,random()*pi,random()*1.4)
      })
    })
    tree(x,z,5.6+random()*1.36,1.07,true)
  }
  function bollard(x,z){
    block(x,z,.15,.15)
    box(bark,0xfff2cc,x,.28,z,.155,.64,.155)
  }
  for(let j=0;j<10;j++)if(j!==1)bollard(-16.15+.14*j,-4+j*1.66)
  for(let i=0;i<5;i++)bollard(-15.94+Math.pow(i,2)*.26,-5-i*1.12)
  for(const [x,z] of [[-14,17],[-25,-10],[10,-9],[-2,30],[-60,-10]]){
    block(x,z,.2,.2)
    rod(plain,0x74787c,[x,0,z],[x,6.4,z],.084,.63)
    rod(plain,0x777b7c,[x,6.3,z],[x-1.54,6.58,z],.042)
    box(plain,0x52585c,x-1.72,6.56,z,.75,.14,.34)
    box(plain,0xe0e1d3,x-1.72,6.48,z,.62,.05,.29)
  }
  for(const [x,z,angle] of [[-13,6,-pi/2],[-11,19,-2.1],[-47,-13,0]]){
    local(x,z,angle,()=>{
      block(0,0,1.94,.62)
      for(const s of [-.72,.72]){
        for(const z of [-.21,.21])box(plain,black,s,.2,z,.065,.53,.072,0,0,z*.54)
        box(plain,black,s,.49,0,.081,.072,.57)
        box(plain,black,s,.73,-.26,.064,.63,.056,0,0,-.13)
        rod(plain,black,[s,.51,.19],[s,.78,.17],.029)
        rod(plain,black,[s,.78,.17],[s,.78,-.24],.035)
      }
      for(let i=0;i<5;i++){
        box(b.mat.wood,0xe2b189,0,.55,i*.11-.22,1.94,.06,.098)
        box(b.mat.wood,0xe2b189,0,.66+i*.092,-.206-i*.012,1.94,.083,.051,0,0,-.13)
        for(const s of [-.72,.72])rod(plain,black,[s,.576,i*.11-.22],[s,.584,i*.11-.22],.011)
      }
    })
  }
  lawn(b)
  // The odd leaf settles along the kerbs and beneath the trees.
  const fallen=new T.CircleGeometry(1,6)
  for(const [x,z] of [[-30,-12],[-38,-2],[-6,13],[-23,-12],[-14,1],[-14,13]]){
    for(let i=0;i<125;i++){
      const u=x+random()*10-5,v=z+random()*9-4.5
      const y=u < -24?-.044:u < -13?-.015:-.009
      b.add(fallen,plain,[0x8c682d,0xb59450,0x7c8035][i%3],u,y,v,.055,.026,1,new T.Euler(-pi/2,0,random()*pi))
    }
  }
  // Recessed service covers and kerbside drains.
  for(const [x,z] of [[-38,-8],[-19,6],[-3,-12],[-15,20],[1,36]]){
    box(plain,0x4b463f,x,-.033,z,.67,.021,.67)
    for(let j=-5;j<=5;j++)box(plain,0x262320,x+j*.052,-.019,z,.032,.01,.48)
  }
  for(const [x,z] of [[-45,-13],[-14,12],[-29,3]]){
    block(x,z,.56,.56)
    rod(plain,black,[x,-.06,z],[x,.93,z],.26,1.17,14)
    rod(plain,0x493e33,[x,.94,z],[x,1.04,z],.326,.79,14)
    rod(plain,0x15191a,[x,1.04,z],[x,1.05,z],.2,1,14)
    for(const y of [.16,.84])rod(plain,0xcfab64,[x,y,z],[x,y+.02,z],.31,1,14)
  }
  for(const [z,paint] of [[-6.6,0x425a6e],[-4.1,0xc6c2ba],[-1.6,0x6f2926],[.9,0x283038]]){
    local(11.85,z,pi/2,()=>{
      block(0,0,1.81,4.23)
      box(plain,paint,0,.62,0,1.78,.62,4.2)
      box(plain,0x26313b,0,1.12,-.31,1.67,.53,1.86)
      box(plain,0x26313b,0,1.12,.79,1.66,.065,.9,0,0,.69)
      box(plain,0x26313b,0,1.12,-1.39,1.66,.065,.88,0,0,-.8)
      box(plain,paint,0,1.42,-.31,1.66,.09,1.94)
      box(plain,black,0,.65,2.12,.62,.27,.04)
      box(plain,0xfefefe,0,.54,2.15,.48,.11,.02)
      box(plain,0xebbe49,0,.62,-2.14,.48,.11,.02)
      for(const s of [-1,1]){
        box(plain,0xcad5d7,.57*s,.7,2.11,.54,.18,.04)
        box(plain,0xa32c25,.57*s,.7,-2.11,.54,.18,.04)
        box(plain,paint,.85*s,1.13,-.19,.04,.55,.08)
        box(plain,paint,s*.92,1.08,.66,.22,.12,.19)
        for(const t of [-1,1]){
          rod(plain,0x1d1d1c,[s*.7,.28,t*1.38],[s*.926,.28,t*1.38],.328,1,14)
          rod(plain,0x939799,[s*.93,.28,t*1.38],[s*.94,.28,t*1.38],.215,1,14)
        }
      }
    })
  }
}
