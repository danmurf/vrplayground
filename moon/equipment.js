import * as T from 'three'

function canvas(w,h,draw){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  draw(c.getContext('2d'))
  const t=new T.CanvasTexture(c)
  t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
  return t
}
function stripes(g){
  for(let i=0;i<13;i++){
    g.fillStyle=i%2?'#fffaf0':'#c21126'
    g.fillRect(0,i*50,1080,50)
  }
  g.fillStyle='#182b56';g.fillRect(0,0,468,350)
  g.fillStyle='#fff'
  for(let j=0;j<9;j++)for(let i=0;i<6-j%2;i++){
    g.beginPath()
    for(let k=0;k<10;k++){
      const r=k%2?6:15
      g.lineTo(39+i*78+(j%2)*39+r*Math.sin(k*.6283),35+j*35-r*Math.cos(k*.6283))
    }
    g.fill()
  }
}

export function equipment(root,m,{height,obstacles,rand}){
  function add(geo,mat,x,y,z,parent=root){
    const o=new T.Mesh(geo,mat)
    o.castShadow=o.receiveShadow=true
    o.position.set(x,y,z)
    parent.add(o)
    return o
  }
  function rod(start,end,r,mat){
    const a=new T.Vector3(...start),b=new T.Vector3(...end)
    const axis=b.clone().sub(a)
    const o=add(new T.CylinderGeometry(r,r,axis.length(),12),mat,...a.lerp(b,.5))
    o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize())
    return o
  }
  const box=(x,y,z,w,h,d,mat)=>add(new T.BoxGeometry(w,h,d),mat,x,y,z)
  const flag=canvas(1080,650,stripes)
  const x=2.7,z=8.35,h=height(x,z)
  obstacles.push([x,z,.12])
  rod([x,h,z],[x,h+2.42,z],.014,m.silver)
  rod([x,h+2.39,z],[x-.42,h+2.35,z-1.29],.01,m.silver)
  const fabric=new T.PlaneGeometry(1,1,90,45)
  const {position,uv}=fabric.attributes
  for(let i=0;i<position.count;i++){
    const u=uv.getX(i),v=1-uv.getY(i)
    const fold=.065*Math.sin(17*u+3*v)+.03*Math.cos(34*u-4*v)+.012*Math.cos(62*u+3*v)
    position.setXYZ(i,-.42*u+fold*(.3+.85*v)*Math.min(1,u*12),
      -.04*u-.9*v+v*(.035*Math.sin(15*u)+.1*u**5),-1.29*u+.03*Math.sin(v*5)*u)
  }
  fabric.computeVertexNormals()
  add(fabric,new T.MeshPhongMaterial({map:flag,emissiveMap:flag,emissive:0x6e6e6e,side:T.DoubleSide,specular:0x030303}),x,h+2.38,z)
  // Identification panels on the forward descent stage bays.
  const label=canvas(600,340,g=>{
    g.fillStyle='white';g.fillRect(0,0,600,340)
    g.fillStyle='black';g.textAlign='center';g.font='bold 143px sans-serif'
    g.fillText('UNITED',300,151,555);g.fillText('STATES',300,312,555)
  })
  for(const sign of [-1,1]){
    const panel=add(new T.PlaneGeometry(.87,.51),new T.MeshLambertMaterial({map:sign>0?flag:label}),sign*1.566,1.82,1.566)
    panel.rotation.y=sign*Math.PI/4
  }

  // Solar wind collector, TV camera, passive seismometer and retroreflector.
  const sy=height(-4,6)
  rod([-4,sy,6],[-4,sy+1.74,6],.012,m.silver)
  box(-4,sy+1,6,.008,1.4,.31,m.silver)
  obstacles.push([-4,6,.18])
  const cy=height(5,16)
  for(let i=0;i<3;i++){
    const a=i*2.094
    rod([5,cy+1.02,16],[5+.53*Math.sin(a),cy-.04,16+.53*Math.cos(a)],.014,m.silver)
  }
  box(5,cy+1.15,16,.18,.19,.34,m.white).rotation.y=.27
  rod([5,cy+1.15,16],[4.92,cy+1.15,15.72],.067,m.carbon)
  obstacles.push([5,16,.56])
  const ry=height(13,15)
  box(13,ry+.16,15,.52,.08,.54,m.silver).rotation.x=-.52
  box(13,ry+.2,14.977,.47,.012,.49,m.steel).rotation.x=-.52
  box(13,ry+.145,14.8,.46,.32,.02,m.silver)
  obstacles.push([13,15,.41])
  const py=height(17,12)
  box(17,py+.18,12,.38,.37,.4,m.gold)
  box(17,py+.4,12,.38,.05,.4,m.white)
  for(const s of [-1,1]){
    box(17+s*.52,py+.29,12,.64,.04,.53,m.silver)
    box(17+s*.52,py+.316,12,.6,.01,.49,new T.MeshPhongMaterial({color:0x162039}))
  }
  obstacles.push([17,12,.84])
  // Cockpit glazing and the taped joints of the thermal blankets.
  for(const s of [-1,1]){
    const pts=[[s*.5,5.04,2.34],[s*.55,6.14,2.23],[s*1.47,5.04,1.81]]
    const glass=new T.BufferGeometry()
    glass.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3))
    glass.computeVertexNormals()
    add(glass,new T.MeshPhongMaterial({color:0x081823,specular:0x536980,side:T.DoubleSide}),0,0,0)
    pts.forEach((p,i)=>rod(p,pts[(i+1)%3],.037,m.steel))
  }
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4
    const panel=(y,w,h,d,mat,offset=0)=>{
      const o=box(Math.sin(a)*2.21+offset*Math.cos(a),y,Math.cos(a)*2.21-offset*Math.sin(a),w,h,d,mat)
      o.rotation.y=a
    }
    panel(3.08,1.83,.6,.025,m.blanket)
    panel(2.78,1.83,.035,.04,m.steel)
    panel(2.1,.038,1.54,.044,m.steel,.9)
    panel(2.6,1.83,.028,.043,m.gold)
    panel(1.53,1.83,.04,.036,m.steel)
    if(i%2===0)panel(2.05,.064,1.24,.03,m.gold)
  }
  tracks(root,height,rand)
}

function tracks(root,height,rand){
  const map=canvas(128,256,g=>{
    g.beginPath();g.roundRect(12,7,104,242,[48,48,29,29]);g.clip()
    g.fillStyle='#413b35';g.fillRect(0,0,128,256)
    g.fillStyle='#928e89';g.fillRect(18,16,97,240)
    for(let i=0;i<10;i++){
      g.fillStyle='#292625';g.fillRect(23,25+22*i,82,13)
      g.fillStyle='#d9d5cf';g.fillRect(20,38+22*i,86,5)
    }
    g.globalCompositeOperation='destination-out'
    for(let i=0;i<4000;i++)g.fillRect(rand()*128,rand()*256,rand()*2,rand()*2)
  })
  const verts=[],uvs=[]
  function trail(points){
    for(let j=1;j<points.length;j++){
      const [x,z]=points[j-1],[dx,dz]=points[j].map((n,i)=>n-points[j-1][i])
      const a=Math.atan2(dx,dz),d=Math.hypot(dx,dz)
      for(let t=0,i=0;t<d;t+=.38+rand()*.19,i++){
        const b=a+(rand()-.5)*.52,l=(i%2?1:-1)*(.07+rand()*.12)
        const u=x+t*dx/d+l*Math.cos(a),v=z+t*dz/d-l*Math.sin(a)
        for(const [p,q] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
          const X=u+(p-.5)*.175*Math.cos(b)+(q-.5)*.36*Math.sin(b)
          const Z=v-(p-.5)*.175*Math.sin(b)+(q-.5)*.36*Math.cos(b)
          verts.push(X,height(X,Z)+.009,Z)
          uvs.push(p,q)
        }
      }
    }
  }
  trail([[0,4.79],[1.8,6.6],[3.4,7.5],[4.8,9.4],[5,16]])
  trail([[5.5,16],[3,10],[2,8.2],[.4,5.6],[0,4.9]])
  trail([[0,4.9],[-2,6],[-4,6],[-6,3],[-5,-4]])
  trail([[.4,5],[3,4.8],[5.3,5.3],[7.3,6.2],[8.4,6.9],[12,9.7],[17,12],[13,15]])
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
  const prints=new T.Mesh(geometry,new T.MeshLambertMaterial({map,side:T.DoubleSide,transparent:true,opacity:.72,depthWrite:false}))
  geometry.computeVertexNormals()
  prints.receiveShadow=true;root.add(prints)
}
