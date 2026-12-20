import * as T from 'three'

// Draw an irregular forked spray with fine silhouettes and light filtering
// through the leaf tips. The base of the stem is at the bottom centre.
function spray(b){
  const {random}=b
  const c=document.createElement('canvas')
  c.width=c.height=768
  const g=c.getContext('2d')
  function leaf(x,y,a){
    const size=7+random()*12,light=15+random()*37+12*(1-y/768)
    g.save()
    g.translate(x,y);g.rotate(a);g.scale(size,size*(.24+.53*random()))
    g.fillStyle='hsl('+(69+random()*36)+' 36% '+light+'%)'
    g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(.33,-.61,1,0)
    g.quadraticCurveTo(.43,.68,0,0);g.fill()
    g.fillStyle='rgba(224,231,134,.20)'
    g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(.33,-.61,1,0);g.fill()
    g.restore()
  }
  function fork(x,y,a,len,depth){
    const dx=len*Math.cos(a),dy=len*Math.sin(a)
    g.strokeStyle=depth>2?'#65533b':'#585124'
    g.lineWidth=.9+depth*depth*.26
    g.beginPath();g.moveTo(x,y);g.lineTo(x+dx,y+dy);g.stroke()
    if(!depth){
      for(let i=0;i<7;i++){
        const t=random()
        leaf(x+dx*t+random()*25-12.5,y+dy*t+random()*25-12.5,a+(random()-.5)*3.8)
      }
      return
    }
    for(let i=0;i<4;i++){
      const side=(i+depth)%2?1:-1,t=.1+i*.3
      const angle=i===3?a+random()*.52-.26:a+side*(.6+random()*.72)
      fork(x+dx*t,y+dy*t,angle,len*(.56+random()*.18),depth-1)
    }
  }
  fork(384,768,-1.58,254,4)
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  map.wrapS=map.wrapT=T.ClampToEdgeWrapping
  // Pre-shade each spray from its position in the crown instead of lighting
  // the two flat sides of a leaf card as if they were solid surfaces.
  return b.surface(0,new T.MeshBasicMaterial({map,alphaTest:.21,side:T.DoubleSide,vertexColors:true}))
}

export function planting(b){
  const {random,rod,add,block,mat:{bark,plaster}}=b
  const leaves=spray(b),up=new T.Vector3(0,1,0)
  const geometry=new T.PlaneGeometry(1,1,2,2).translate(0,.5,0)
  const p=geometry.attributes.position
  for(let i=0;i<p.count;i++)p.setZ(i,.18*p.getY(i)**2-.33*p.getX(i)**2)
  // Shade the interior of the crown while keeping the outer leaves sunlit.
  const colors=[]
  for(let i=0;i<p.count;i++){
    const value=.44+.72*p.getY(i)
    colors.push(value,value,value)
  }
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  function shoot(base,delta,width,colour,roll){
    const dir=new T.Vector3(...delta)
    const q=new T.Quaternion().setFromUnitVectors(up,dir.clone().normalize())
    q.multiply(new T.Quaternion().setFromAxisAngle(up,roll))
    add(geometry,leaves,colour,...base,width,dir.length(),width,q)
  }
  function tree(x,z,h,r,birch=false){
    const radius=h*(birch?.008:.021)
    const wood=birch?plaster:bark,tint=birch?0xfff8dc:0xe5dfce
    const green=birch?0xddedb5:[0xd0deac,0xa9c499,0xf4e5a4,0xc0d4a5][Math.floor(random()*4)]
    const start=birch?.32:.25
    const point=(o,a,run,rise)=>[o[0]+Math.cos(a)*run,o[1]+rise,o[2]+Math.sin(a)*run]
    const limb=(o,e,w,t=.62)=>rod(wood,tint,o,e,w,t,w>.07?8:5)
    block(x,z,radius*2,radius*2)
    const foot=[x,birch?.55:-.08,z],lean=random()*6
    let joint=point(foot,lean,h*.015,h*start-foot[1])
    limb(foot,joint,radius*1.21,.72)
    if(!birch)for(let j=0;j<6;j++){
      limb([x,.31,z],point(foot,j*1.05,radius*2.8,0),radius*.71,.19)
    }
    const tierCount=birch?14:16
    for(let j=0;j<tierCount;j++){
      const a=lean+j*2.4+random()*.5,t=j/tierCount
      const y=h*(.87-start)/tierCount
      const next=point(joint,a-.6,y*.23,y)
      const thickness=radius*(.84-.75*t)
      limb(joint,next,thickness,.94)
      const spread=r*(.57+random()*.29)*Math.sqrt(1-t*t)
      const height=h*(.13+random()*.12)*(1-.66*t)
      const elbow=point(joint,a+.26,spread*.53,height*.42)
      const tip=point(elbow,a-.22,spread*.53,height*.57)
      limb(joint,elbow,thickness*.63)
      limb(elbow,tip,thickness*.4,.37)
      for(let k=0;k<3;k++){
        const az=a+(k-1)*1.23+random()*.54
        const end=point(k===1?tip:elbow,az,r*(.18+random()*.23),r*(random()*.34-.08))
        limb(k===1?tip:elbow,end,Math.max(thickness*.24,birch?.009:.025),.35)
        for(let f=0;f<5;f++){
          const direction=az+(random()-.5)*3.6
          const length=r*(.38+random()*.29)
          const rise=birch?-length*(.6+random()*1.3):length*(random()*1.48-.53)
          const d=point([0,0,0],direction,length*(birch?.58:.88),rise)
          const light=.33+random()*.58+.39*t+.29*Math.cos(az-2.4)
          const colour=new T.Color(green).multiplyScalar(light)
          const roll=random()*Math.PI
          shoot(end,d,length*(birch?.68:1.08),colour,roll)
          if(f===0&&!birch){
            // Keep thin outlying twigs connected even when the tip is subpixel.
            const back=point([0,0,0],a+Math.PI,length*.82,length*.14)
            shoot(end,back,length*.87,colour,roll+.85)
          }
        }
      }
      joint=next
    }
  }
  return {leaves,tree}
}

// Small tufts break up the mown edge of the lawn. One cutout texture keeps
// the blades fine at eye level without modelling every blade in geometry.
export function lawn(b){
  const c=document.createElement('canvas')
  c.width=384;c.height=96
  const g=c.getContext('2d')
  for(let i=0;i<360;i++){
    const x=b.random()*384
    const tip=92-b.random()**2*83,lean=b.random()*43-21
    const light=25+31*b.random()
    g.fillStyle='hsl('+(62+34*b.random())+' 39% '+light+'%)'
    g.beginPath();g.moveTo(x,96);g.quadraticCurveTo(x,tip+15,x+lean,tip)
    g.quadraticCurveTo(x+3,tip+14,x+4,96);g.fill()
  }
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  const blades=b.surface(0,{map,side:T.DoubleSide,alphaTest:.38,roughness:1})
  function tuft(x,z,base=-.024){
    const h=.046+b.random()*.057
    b.panel(blades,b.random()<.6?0xd2d093:0xe3d695,x,h/2+base,z,.19+b.random()*.32,h,b.random()*Math.PI)
  }
  for(let i=0;i<1800;i++){
    const x=b.random()*21.2-12.5,z=b.random()*34.8-8.1
    if(Math.max(Math.abs(x),Math.abs(z))<8.67||z>Math.min(26.3,24.7+x*.54)||Math.abs(z)<1.3)continue
    tuft(x,z)
  }
  for(let i=0;i<160;i++){
    tuft(-30.38+b.random()*6.7,-14.45+b.random()*3.35,.167)
  }
}
