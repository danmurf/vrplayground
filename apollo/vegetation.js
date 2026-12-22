import * as T from 'three'
import {models,randomSource} from './models.js'

export function vegetation(group){
  const rand=randomSource(112)
  const {add,beam,flush}=models(group,true)
  // Spatial batches let the camera cull fronds behind the viewing area.
  const patches=new Map()
  // Tapered ribbons with shaded roots, a curved spine and a lighter sunward face.
  function blade(x,y,z,dx,dy,dz,width,bend,color,steps){
    const key=Math.floor(x/9)+100*Math.floor(z/9)
    if(!patches.has(key))patches.set(key,{verts:[],colors:[],indices:[]})
    const {verts,colors,indices}=patches.get(key)
    const offset=verts.length/3,len=Math.hypot(dx,dz)||1
    for(let j=0;j<=steps;j++){
      const s=j/steps,w=width*(1-s*s)*.5
      const h=y+dy*s+bend*s*(1-s)
      for(const side of [-1,1]){
        verts.push(x+s*dx+side*w*dz/len,h+side*w*.45,z+s*dz-side*w*dx/len)
        const f=(.31+.79*s)*(1+side*.2)
        colors.push(color.r*f,color.g*f,color.b*f)
      }
      const i=offset+2*j
      if(j)indices.push(i-2,i-1,i,i-1,i+1,i)
    }
  }
  const shade=new T.Color()
  for(let i=0;i<870;i++){
    const x=(rand()-.5)*45,z=-5.15-rand()*1.68
    const size=(.27+rand()*.7)*(.8+.27*Math.sin(x*3))
    for(let j=0;j<10;j++){
      const a=rand()*6.28,r=(.09+rand()*.42)*size,h=size*(.45+rand()*.72)
      shade.setHSL(.105+rand()*.12,.36+rand()*.29,.24+rand()*.29)
      blade(x+rand()*.19,0,z+rand()*.12,r*Math.cos(a)-.06,h,r*Math.sin(a),.009+rand()*.016,h*.73,shade,3)
    }
    if(i%6===0)beam([x,0,z],[x-.11,size*1.25,z],.008,0xdcb774)
  }
  // Fan palms and clumps of saw palmetto.
  for(let i=0;i<72;i++){
    let x=rand()*66-33,z=9+rand()*18
    if(i<21){x=(i%2?1:-1)*(10+rand()*10);z=-5+rand()*16}
    const h=i%3===0?3+rand()*6:.26+rand()*.5
    if(h>1){
      beam([x,0,z],[x+.45,h,z],.34,0x776550,true)
      for(let j=0;j<9;j++)add('bush',0x715139,x+.45,h-j*.09,z,.57,.38,.57,[.1,j,.24])
      x+=.45
    }
    for(let j=0;j<12;j++){
      const a=j*2.4,dy=rand()*2.1-.7,scale=h>1?1.45:.92
      const cx=Math.cos(a)*scale,cz=Math.sin(a)*scale
      beam([x,h,z],[x+cx,h+dy*.6,z+cz],.032,0x626530)
      for(let k=-7;k<=7;k++){
        const dir=a+k*.15,f=scale*(1+rand()*.32)
        shade.setHSL(.19+rand()*.08,.39+rand()*.22,.16+rand()*.21)
        blade(x+cx,h+dy*.6,z+cz,Math.cos(dir)*f,dy*.59-.38,Math.sin(dir)*f,.186*scale,.88,shade,3)
      }
    }
  }
  for(let i=0;i<820;i++){
    const x=rand()*130-65,z=15+rand()*22
    add('bush',new T.Color().setHSL(.17+rand()*.1,.36,.12+rand()*.23),x,.45,z,1+rand()*3,1+rand()*2,2)
  }
  flush()
  const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
  const clock={value:0}
  mat.onBeforeCompile=shader=>{
    shader.uniforms.clock=clock
    shader.vertexShader='uniform float clock;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      vec3 transformed=position;
      float sway=sin(position.x*.9+clock*1.45)+.44*sin(position.z*3.2+clock*2.4);
      transformed.x+=.048*sway*min(1.,position.y*position.y);
    `)
  }
  for(const {verts,colors,indices} of patches.values()){
    const leaves=new T.BufferGeometry()
    leaves.setAttribute('position',new T.Float32BufferAttribute(verts,3))
    leaves.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    leaves.setIndex(indices)
    group.add(new T.Mesh(leaves,mat))
  }
  return seconds=>clock.value=seconds
}
