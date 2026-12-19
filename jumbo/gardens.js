import {plaza} from './plaza.js'
import * as T from 'three'

const pi=Math.PI,black=0x242729
// A spray of twigs with individually shaded leaves. Cutouts are distributed
// through each crown in 3D, including horizontal sprays seen from below.
function foliage(b){
  const {random}=b
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=512
  const ctx=canvas.getContext('2d')
  function spray(x,y,a,length,level){
    const dx=Math.cos(a)*length,dy=Math.sin(a)*length
    ctx.strokeStyle='#685033';ctx.lineWidth=level+.8
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dx,y+dy);ctx.stroke()
    if(level){
      for(let i=0;i<5;i++){
        const t=.25+i*.18
        spray(x+dx*t,y+dy*t,a+(i===4?0:(i%2?1:-1)*(.44+random()*.74)),length*(.54+random()*.31),level-1)
      }
    }else for(let i=0;i<9;i++){
      const t=random(),u=x+dx*t+random()*42-21,v=y+dy*t+random()*42-21
      ctx.fillStyle='hsl('+(68+random()*30)+' 44% '+(18+random()*40)+'%)'
      ctx.beginPath();ctx.ellipse(u,v,5+random()*6,2+random()*3,a+random()*4,0,pi*2);ctx.fill()
    }
  }
  for(let j=0;j<6;j++)spray(256,266,j*pi/3,76,3)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  // Keep cutout edges visible in lower mip levels.
  return b.surface(0,{map,alphaTest:.36,side:T.DoubleSide,roughness:1})
}

export function gardens(b){
  const {box,rod,block,local,random,mat:{bark,plain,grass},panel}=b
  const leaves=foliage(b)
  plaza(b,leaves)
  function tree(x,z,h,r){
    const trunk=h*.024
    block(x,z,trunk*2,trunk*2)
    const start=[x,h*.27,z]
    rod(bark,0xc0b6a8,[x,-.06,z],start,trunk,.68,11)
    for(let j=0;j<13;j++){
      const a=j*2.4,spread=r*Math.sqrt(1-j/13)*.82
      const end=[x+Math.cos(a)*spread,h*(.48+j*.035),z+Math.sin(a)*spread]
      const mid=[x+(end[0]-x)*.47,h*(.37+j*.02),z+(end[2]-z)*.47]
      rod(bark,0xcabeb6,[x,h*(.235+random()*.032),z],mid,trunk*.48,.6,6)
      rod(bark,0xd4c8bc,mid,end,trunk*.29,.18,5)
      for(let k=0;k<3;k++){
        const twig=[end[0]+(random()-.5)*r*.65,end[1]+r*(random()*.48-.12),end[2]+(random()-.5)*r*.65]
        rod(bark,0xae9d92,mid,twig,trunk*.14,.1,4)
        for(let f=0;f<5;f++){
          const w=r*(.51+random()*.4),y=twig[1]+(random()-.5)*r*.6
          const tint=new T.Color(0xc2df99).multiplyScalar(.45+(y/h-.3)*1.1+random()*.51)
          panel(leaves,tint,twig[0]+(random()-.5)*r*.53,y,twig[2]+(random()-.5)*r*.53,
            w,w,a+k*2+f,random()*pi,random()*pi)
        }
      }
    }
  }
  for(const args of [[-6.8,14,13,5.1],[6.6,19,12,5],[8,13,10,3],[-10,34,11,4.8],
    [6,40,14,4.3],[-8,45,11,4],[-60,21,16,6],[-65,11,17,6],[-71,28,14,6],
    [-29,-13,9,3.7],[-26,-13,8.5,3.4],[23,-8,12,4.8],[19,-17,14,5],
    [-87,-9,15,7],[-88,9,12,6],[13,53,13,5],[-68,41,17,7]])tree(...args)
  function hedge(x,z,w,d){
    block(x,z,w,d)
    box(grass,0x679036,x,.5,z,w,1.1,d)
    for(let i=0;i<(w+d)*8;i++)panel(leaves,0x789944,x+(random()-.5)*w,.65+random()*.45,
      z+(random()-.5)*d,1.4,1.27,random()*6,random()*2,random()*3)
  }
  for(let i=-4;i<=1;i++)hedge(i*12-6.5,-16.48,5,.88)
  hedge(8.5,32,1,16)
  // Triangular Corten beds across the theatre forecourt.
  for(let i=0;i<4;i++){
    const x=-39+i*4.1,z=-1.55+i*1.37
    local(x,z,.52,()=>{
      block(0,0,2.7,2.7)
      for(let j=0;j<3;j++)local(0,0,j*2*pi/3,()=>{
        box(plain,0x985933,0,.27,.78,2.74,.61,.07)
        for(let k=0;k<14;k++)panel(leaves,0x9aa770,(random()-.5)*2,.66,random()*.7,1.05,1,random()*pi,random()*pi)
      })
    })
    tree(x,z,4.35+random()*1.1,1.08)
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
        box(plain,black,s,.26,0,.073,.57,.53)
        box(plain,black,s,.66,-.26,.064,.76,.056)
      }
      for(let i=0;i<5;i++){
        box(plain,0x976544,0,.55,i*.11-.22,1.94,.06,.098)
        box(plain,0x976544,0,.66+i*.092,-.26,1.94,.083,.051)
      }
    })
  }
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
