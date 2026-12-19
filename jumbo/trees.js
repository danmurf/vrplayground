import * as T from 'three'

// Draw an irregular forked spray with fine silhouettes and light filtering
// through the leaf tips. The base of the stem is at the bottom centre.
function spray(b){
  const {random}=b
  const c=document.createElement('canvas')
  c.width=c.height=768
  const g=c.getContext('2d')
  function leaf(x,y,a){
    const size=6+random()*12,light=16+random()*33+11*(1-y/768)
    g.save()
    g.translate(x,y);g.rotate(a);g.scale(size,size*(.24+.53*random()))
    g.fillStyle='hsl('+(67+random()*31)+' 43% '+light+'%)'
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
      for(let i=0;i<18;i++){
        const t=random()
        leaf(x+dx*t+random()*14-7,y+dy*t+random()*14-7,a+(random()-.5)*3.8)
      }
      return
    }
    for(let i=0;i<5;i++){
      const side=i%2?1:-1,t=.16+i*.21
      const angle=i===4?a+random()*.32-.16:a+side*(.42+random()*.91)
      fork(x+dx*t,y+dy*t,angle,len*(.52+random()*.22),depth-1)
    }
  }
  fork(384,760,-1.58,246,4)
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  // Pre-shade each spray from its position in the crown instead of lighting
  // the two flat sides of a leaf card as if they were solid surfaces.
  return b.surface(0,new T.MeshBasicMaterial({map,alphaTest:.28,side:T.DoubleSide,vertexColors:true}))
}

export function planting(b){
  const {random,rod,add,block,mat:{bark,plaster}}=b
  const leaves=spray(b),up=new T.Vector3(0,1,0)
  const geometry=new T.PlaneGeometry(1,1,2,2).translate(0,.5,0)
  const p=geometry.attributes.position
  for(let i=0;i<p.count;i++)p.setZ(i,.18*p.getY(i)**2-.33*p.getX(i)**2)
  function shoot(base,delta,width,colour,roll){
    const dir=new T.Vector3(...delta)
    const q=new T.Quaternion().setFromUnitVectors(up,dir.clone().normalize())
    q.multiply(new T.Quaternion().setFromAxisAngle(up,roll))
    add(geometry,leaves,colour,...base,width,dir.length(),width,q)
  }
  function tree(x,z,h,r,birch=false){
    const radius=h*(birch?.008:.021)
    const wood=birch?plaster:bark,tint=birch?0xfff8dc:0xe5dfce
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
    const tierCount=birch?10:15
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
        limb(k===1?tip:elbow,end,thickness*.21,.08)
        for(let f=0;f<5;f++){
          const direction=az+(random()-.5)*3.6
          const length=r*(.36+random()*.31)
          const rise=birch?-length*(.35+random()):length*(random()*1.48-.53)
          const d=point([0,0,0],direction,length*(birch?.58:.88),rise)
          const light=.29+random()*.36+.36*t+.21*Math.cos(az-2.4)
          const colour=new T.Color(birch?0xd4e9ac:0xcbe1ad).multiplyScalar(light)
          shoot(end,d,length*(birch?.64:1.08),colour,random()*Math.PI)
        }
      }
      joint=next
    }
  }
  return {leaves,tree}
}
