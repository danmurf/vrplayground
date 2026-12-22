import * as T from 'three'

// Fixed acrylic window surround for the flat display. Redraw only on resize.
export function viewport(canvas){
  const W=innerWidth,H=innerHeight,S=Math.min(W,H),scale=Math.min(2,devicePixelRatio)
  canvas.width=W*scale;canvas.height=H*scale
  const c=canvas.getContext('2d')
  c.scale(scale,scale)
  const curve=new Path2D()
  const dx=S*.036,dy=S*.044
  const rx=Math.min(.26*W,.41*S),ry=Math.min(.35*H,.39*S)
  const x=W-dx,y=H-dy*1.34
  curve.moveTo(W/2,dy)
  curve.bezierCurveTo(x-rx,dy,x-rx*.52,dy,x-rx*.27,dy+ry*.21)
  curve.bezierCurveTo(x-rx*.017,dy+ry*.43,x,dy+ry*.65,x,H/2)
  curve.bezierCurveTo(x,y-ry*.64,x-rx*.014,y-ry*.44,x-rx*.27,y-ry*.21)
  curve.bezierCurveTo(x-rx*.51,y,x-rx,y,W/2,y)
  curve.bezierCurveTo(dx+rx,y,dx+rx*.51,y,dx+rx*.27,y-ry*.21)
  curve.bezierCurveTo(dx+rx*.014,y-ry*.44,dx,y-ry*.64,dx,H/2)
  curve.bezierCurveTo(dx,dy+ry*.65,dx+rx*.017,dy+ry*.43,dx+rx*.27,dy+ry*.21)
  curve.bezierCurveTo(dx+rx*.52,dy,dx+rx,dy,W/2,dy)
  curve.closePath()
  const line=(width,color)=>{
    c.lineWidth=width*S;c.strokeStyle=color;c.stroke(curve)
  }
  function gradient(...stops){
    const g=c.createLinearGradient(0,0,0,H)
    stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s))
    return g
  }
  c.fillStyle='#080d13';c.fillRect(0,0,W,H)
  line(.174,gradient('#141e29','#05090f','#171f27','#0d131c','#02060b'))
  line(.125,'#020509')
  line(.113,gradient('#1e2833','#0d141d','#263542','#0f1822','#21303d'))
  line(.108,gradient('#080d14','#151d26','#0c151c','#03070b'))
  line(.065,'#03060a')
  line(.060,gradient('#1c3041','#364754','#13202b','#4a6574','#273a4b'))
  line(.055,gradient('#0e1621','#101e2c','#03070c','#172733','#0e1721'))
  line(.037,'#03060a')
  line(.022,gradient('#0f2531','#588395','#162e40','#446b79','#21394a'))
  line(.018,'#07121c')
  line(.009,gradient('#203e4d','#8ac9d5','#16404f','#86c2cc','#253f54'))
  c.save()
  c.globalCompositeOperation='destination-out';c.fill(curve)
  c.restore()
  c.save();c.clip(curve)
  c.shadowBlur=S*scale*.048;c.shadowColor='#000';line(.004,'#07151d')
  c.shadowBlur=S*scale*.015;c.shadowColor='#306575';line(.002,'#659faf')
  c.restore()
  // Small recessed socket fasteners and edge illumination.
  function socket(x,y){
    c.save();c.translate(x,y)
    const R=S*.0115
    const disk=(r,fill,n=48)=>{
      c.beginPath()
      for(let j=0;j<n;j++)c.lineTo(r*R*Math.sin(j*6.283/n),r*R*Math.cos(j*6.283/n))
      c.closePath();c.fillStyle=fill;c.fill()
    }
    const g=c.createLinearGradient(0,-R,0,R)
    g.addColorStop(0,'#3e4d56');g.addColorStop(.65,'#101820');g.addColorStop(1,'#263846')
    disk(1.08,'#192631');disk(.98,'#010508');disk(.72,g);disk(.39,'#010609',6)
    c.restore()
  }
  for(let i=0;i<2;i++){
    c.save()
    if(i){c.translate(W,0);c.scale(-1,1)}
    socket(dx+.21*rx,dy+.146*ry)
    socket(dx+.21*rx,y-.146*ry)
    socket(dx*.42,H*.33);socket(dx*.42,H*.66)
    c.lineCap='round'
    function strip(color,width,blur){
      c.strokeStyle=c.shadowColor=color;c.shadowBlur=blur*S*scale;c.lineWidth=S*width
      c.beginPath();c.moveTo(dx*.45,H*.45);c.lineTo(dx*.45,H*.55);c.stroke()
    }
    strip('#01050a',.012,0);strip('#34c3e2',.0025,.014);strip('#acf6ff',.00085,.01)
    c.restore()
  }
  // A shadowed ledge just below the field of view.
  const w=Math.min(W*.36,H*.66)
  c.translate(W/2,H)
  c.beginPath();c.moveTo(-w*.66,0)
  c.bezierCurveTo(-w*.49,-S*.016,-w*.55,-S*.05,-w*.36,-S*.052)
  c.lineTo(w*.36,-S*.052)
  c.bezierCurveTo(w*.55,-S*.05,w*.49,-S*.016,w*.66,0)
  const g=c.createLinearGradient(0,-S*.053,0,0)
  ;['#405766','#111f2b','#070e15','#04090e','#01050a'].forEach((s,i)=>g.addColorStop(i/4,s))
  c.fillStyle=g;c.fill()
}

// In a headset the observer sits inside a full-size cabin, free to lean and look back.
export function cabin(){
  const interior=new T.Group()
  const part=(geom,color,x,y,z)=>{
    const m=new T.Mesh(geom,new T.MeshBasicMaterial({color,side:T.DoubleSide}))
    m.position.set(x,y,z);interior.add(m)
    return m
  }
  const R=2.1,angle=1.23
  const shell=part(new T.SphereGeometry(R,64,36,0,Math.PI*2,angle,Math.PI-angle),0x09141e,0,0,0)
  shell.rotation.x=-Math.PI/2
  const z=-R*Math.cos(angle)
  for(const [r,tint,thickness] of [[1.97,0x213441,.108],[1.92,0x0e202b,.084],[1.86,0x5899a6,.011]]){
    part(new T.TorusGeometry(r,thickness,10,96),tint,0,0,z)
  }
  for(const s of [-1,1]){
    part(new T.BoxGeometry(.36,.4,1.77),0x192c39,s*.91,-.89,.17)
    part(new T.BoxGeometry(.19,.012,.39),0x376070,s*.91,-.683,-.42)
    for(let i=0;i<4;i++)part(new T.BoxGeometry(.105,.017,.033),0x63c4cc,s*.91,-.68,-.52+i*.072)
  }
  part(new T.BoxGeometry(3,.1,3),0x10191f,0,-1.36,.1)
  return interior
}
