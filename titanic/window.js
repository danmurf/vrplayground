import * as T from 'three'

const vec=(...xyz)=>new T.Vector3(...xyz)
const carbon=0x0e1721,trim=0x253442,alloy=0x647784,silver=0x98abb9
const slate=0x354552,leather=0x25313c,seal=0x080f16,ice=0x7ae5f4,amber=0xff9946

// Cabin coordinates in metres, with the seated observer at the origin, facing -Z.
// The ocean shaders write display RGB, including in the desktop depth pass.
function material(m){
  m.onBeforeCompile=program=>{
    program.fragmentShader=program.fragmentShader.replace('#include <colorspace_fragment>',
      'gl_FragColor=sRGBTransferOETF(gl_FragColor);')
  }
  return m
}

function rounded(w,h,d,r){
  const shape=new T.Shape(),x=w/2-r,y=h/2-r
  shape.moveTo(-x,-y-r)
  shape.lineTo(x,-y-r);shape.quadraticCurveTo(x+r,-y-r,x+r,-y)
  shape.lineTo(x+r,y);shape.quadraticCurveTo(x+r,y+r,x,y+r)
  shape.lineTo(-x,y+r);shape.quadraticCurveTo(-x-r,y+r,-x-r,y)
  shape.lineTo(-x-r,-y);shape.quadraticCurveTo(-x-r,-y-r,-x,-y-r)
  const edge=Math.min(r*.38,d*.23)
  return new T.ExtrudeGeometry(shape,{depth:d-2*edge,bevelSegments:2,
    bevelSize:edge,bevelThickness:edge,curveSegments:5}).center()
}

// The pressure shell, glazing gasket and retaining rings share a curved profile.
function profile(w,h,z,t){
  const f=k=>Math.sign(k)*Math.pow(Math.abs(k),.55)
  return vec(w*f(Math.cos(t)),h*f(Math.sin(t)),z)
}
// Leave a central opening above and below the forward pane. The surrounding
// hull continues down the port and starboard sides of the observation bay.
const halfBay=1.07
function sideArc(w,i){
  const limit=Math.acos((halfBay/w)**(1/.55))
  return (i<80?0:Math.PI)+limit*((i%80)/39.5-1)
}
function band(a,b,open=false){
  const points=[],indices=[]
  for(let i=0;i<(open?160:161);i++){
    const t=i*Math.PI/80
    points.push(profile(...a,open?sideArc(a[0],i):t),profile(...b,open?sideArc(b[0],i):t))
    const k=2*i
    if(i&&(!open||i!==80))indices.push(k-2,k-1,k,k-1,k+1,k)
  }
  const geometry=new T.BufferGeometry().setFromPoints(points)
  geometry.setIndex(indices);geometry.computeVertexNormals()
  return geometry
}

function instruments(group){
  const panel=document.createElement('canvas')
  panel.width=1024;panel.height=192
  const ctx=panel.getContext('2d')
  const map=new T.CanvasTexture(panel)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const screen=new T.Mesh(new T.PlaneGeometry(.508,.095),
    material(new T.MeshBasicMaterial({map})))
  screen.position.set(0,-.666,-1.012)
  screen.rotation.x=-.59
  group.add(screen)
  let last
  return (depth,bearing,lamp)=>{
    const course=(Math.round(bearing)%360+360)%360
    const values=[Math.round(depth).toLocaleString('en-US')+' m',String(course).padStart(3,'0')+'°',lamp<1?'LOW':lamp>1?'HIGH':'NORM']
    if(last===values.join())return
    last=values.join()
    ctx.fillStyle='#061720';ctx.fillRect(0,0,1024,192)
    ctx.textAlign='center'
    for(let i=0;i<3;i++){
      const x=172+i*340
      ctx.fillStyle='#79b8c3';ctx.font='bold 25px monospace'
      ctx.fillText(['DEPTH','HEADING','LIGHTS'][i],x,50)
      ctx.fillStyle='#a2edf1';ctx.font='54px monospace'
      ctx.fillText(values[i],x,124)
      ctx.fillStyle='#35636e'
      for(let j=-9;j<=9;j++)ctx.fillRect(x+j*14,154,3,j%3?8:15)
      if(i)ctx.fillRect(x-170,32,2,126)
    }
    map.needsUpdate=true
  }
}

export function cabin(){
  const group=new T.Group()
  // Batch the static hardware so the number of fasteners doesn't affect draw calls.
  const metal=material(new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,
    specular:0x586b78,shininess:42}))
  const matte=material(new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,
    specular:0x181c20,shininess:12}))
  const luminous=material(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
  const batches=new Map()
  const matrix=new T.Matrix4(),orientation=new T.Quaternion(),unit=vec(1,1,1)
  function add(geom,tint,x=0,y=0,z=0,rx=0,ry=0,rz=0,mat=metal){
    if(!batches.has(mat))batches.set(mat,{p:[],n:[],c:[],faces:[]})
    const {p,n,c,faces}=batches.get(mat),base=p.length/3
    const color=new T.Color(tint)
    orientation.setFromEuler(new T.Euler(rx,ry,rz,'YXZ'))
    geom.applyMatrix4(matrix.compose(vec(x,y,z),orientation,unit))
    const {position,normal}=geom.attributes
    for(let j=0;j<position.count;j++){
      p.push(position.getX(j),position.getY(j),position.getZ(j))
      n.push(normal.getX(j),normal.getY(j),normal.getZ(j))
      c.push(color.r,color.g,color.b)
    }
    if(geom.index)for(const i of geom.index.array)faces.push(base+i)
    else for(let i=0;i<position.count;i++)faces.push(base+i)
  }
  function box(x,y,z,w,h,d,tint,r=0,rx=0,ry=0,mat=metal){
    add(r?rounded(w,h,d,r):new T.BoxGeometry(w,h,d),tint,x,y,z,rx,ry,0,mat)
  }
  function tube(points,r,tint,mat=metal){
    const path=new T.CatmullRomCurve3(points)
    add(new T.TubeGeometry(path,points.length*3,r,8),tint,0,0,0,0,0,0,mat)
  }
  function disc(x,y,z,r,d,tint,n=24){
    add(new T.CylinderGeometry(r,r,d,n),tint,x,y,z,Math.PI/2)
  }
  function hoop(x,y,z,r,thickness,tint,mat=metal){
    add(new T.TorusGeometry(r,thickness,10,64),tint,x,y,z,0,0,0,mat)
  }
  const layers=[
    [1.147,.704,-1.24],[1.14,.697,-1.216,0x79a0ab],[1.139,.697,-1.187,0x385564],
    [1.117,.682,-1.17,0x95bac1],[1.098,.671,-1.157,seal],
    [1.096,.669,-1.126,trim],[1.104,.677,-1.105,alloy],[1.12,.693,-1.099,carbon],
    [1.133,.706,-1.098,silver],[1.142,.715,-1.097,seal],
    [1.22,.793,-1.092,trim],[1.231,.804,-1.1,alloy],[1.237,.81,-1.13,carbon],
    [1.25,.823,-1.144,seal],[1.29,.865,-1.103,slate],
    [1.48,1.025,-.986,carbon],[1.58,1.17,-.715,trim],
    [1.64,1.25,-.37,slate],[1.64,1.25,-.08,slate],[1.64,1.25,1.22,slate],
    [1.46,1.11,1.58,trim],[1.18,.95,1.71,slate]
  ]
  for(let i=1;i<layers.length;i++){
    const open=layers[i][0]>1.25&&layers[i][2]<=-.08
    add(band(layers[i-1].slice(0,3),layers[i].slice(0,3),open),layers[i][3])
  }
  for(let i=0;i<44;i++){
    const {x,y}=profile(1.18,.752,0,(i+.5)*Math.PI/22)
    disc(x,y,-1.092,.019,.009,seal)
    disc(x,y,-1.085,.014,.009,alloy,12)
    disc(x,y,-1.08,.007,.003,seal,6)
  }
  // Edge reflections in the transparent acrylic. Depth testing keeps them
  // behind the inner flange, even when the observer leans to one side.
  const acrylic=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      varying vec2 pt;
      varying vec3 eye;
      void main(){
        pt=uv*2.-1.;
        vec4 p=modelViewMatrix*vec4(position,1.);
        eye=normalize(p.xyz)*mat3(modelViewMatrix);
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec2 pt;
      varying vec3 eye;
      void main(){
        vec2 d=abs(pt+eye.xy*.025);
        float rim=pow(d.x,3.64)+pow(d.y,3.64);
        float strip=smoothstep(.9,.99,d.x)*exp(-pt.y*pt.y*38.);
        float glint=smoothstep(.52,1.12,rim)*(.056+.035*eye.y)+strip*.12;
        gl_FragColor=vec4(.48,.88,1.,glint);
      }`
  })
  function glass(width,height,y,z,angle){
    const pane=new T.Mesh(new T.PlaneGeometry(width,height),acrylic)
    pane.position.set(0,y,z)
    pane.rotation.x=angle
    group.add(pane)
  }
  glass(2.32,1.43,0,-1.227,0)

  // Matching sloped pressure windows meet the main glass above and below.
  // The lower pane runs back to the seat so a forward lean gives a vertical view.
  function observationPane(s){
    const angle=s*Math.atan2(.998,.36)
    const y=s*.918,z=-.631
    const point=(u,v,d)=>vec(u,v,d).applyAxisAngle(vec(1,0,0),angle).add(vec(0,y,z))
    const rings=[
      [.746,.474,-.04],[.733,.461,-.028,alloy],[.71,.445,.014,trim],
      [.711,.446,.024,silver],[.728,.459,.028,seal],[.74,.471,.032,alloy],
      [.794,.519,.03,trim],[.805,.528,.018,carbon],[.816,.54,0,slate]
    ]
    for(let i=1;i<rings.length;i++)
      add(band(rings[i-1].slice(0,3),rings[i].slice(0,3)),rings[i][3],0,y,z,angle)

    // Join the curved perimeter to the straight edges of the structural rails.
    const flange=new T.Shape()
    flange.moveTo(-halfBay,-.57);flange.lineTo(halfBay,-.57)
    flange.lineTo(halfBay,.57);flange.lineTo(-halfBay,.57);flange.closePath()
    const cutout=new T.Path()
    for(let i=0;i<160;i++){
      const p=profile(.816,.54,0,i*Math.PI/80)
      if(i===0)cutout.moveTo(p.x,p.y)
      else cutout.lineTo(p.x,p.y)
    }
    cutout.closePath();flange.holes.push(cutout)
    add(new T.ShapeGeometry(flange),trim,0,y,z,angle)
    const pane=point(0,0,-.033)
    glass(1.5,.95,pane.y,pane.z,angle)
    for(let i=0;i<26;i++){
      const p=profile(.77,.496,0,(i+.5)*Math.PI/13)
      const mount=point(p.x,p.y,.033)
      add(new T.CylinderGeometry(.013,.013,.009,8),alloy,mount.x,mount.y,mount.z,angle+Math.PI/2)
    }
    for(const side of [-1,1]){
      box(side*halfBay,s*.963,-.61,.13,.54,1.09,carbon,.04)
      const rail=point(side*.784,0,.038)
      box(rail.x,rail.y,rail.z,.008,.23,.004,ice,0,angle,0,luminous)
    }
    box(0,s*1.17,-.103,2*halfBay,.205,.111,trim,.022)
  }
  observationPane(-1)
  observationPane(1)

  // Rear bulkhead, access hatch, dogs, hand wheel and hinges.
  box(0,0,1.76,2.55,2.02,.12,slate)
  disc(0,-.021,1.66,.854,.11,carbon,64)
  disc(0,-.021,1.599,.758,.064,trim,64)
  disc(0,-.021,1.56,.619,.064,slate,64)
  for(const [r,t,col] of [[.83,.03,alloy],[.74,.023,seal],[.65,.05,alloy],[.54,.013,trim]])
    hoop(0,-.021,1.555,r,t,col)
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12,c=Math.cos(a),s=Math.sin(a)
    disc(.786*c,.786*s-.021,1.571,.022,.09,silver,6)
    if(i%3===0)add(rounded(.215,.092,.087,.02),alloy,.64*c,.64*s-.021,1.462,0,0,a)
    if(i%4===0)add(new T.BoxGeometry(.25,.029,.04),alloy,.132*c,.132*s-.021,1.345,0,0,a)
  }
  disc(0,-.021,1.423,.088,.215,alloy)
  disc(0,-.021,1.31,.066,.01,carbon)
  hoop(0,-.021,1.345,.245,.022,0xcb5928)
  for(const y of [-.31,.31]){
    box(-.811,y,1.513,.31,.106,.13,trim,.025)
    add(new T.CylinderGeometry(.058,.058,.208,16),alloy,-.86,y,1.42)
  }

  // Pressure ribs and a floor with inset anti-slip panels.
  for(const z of [.14,.92,1.25]){
    const points=Array.from({length:65},(_,i)=>profile(1.62,1.199,z,i*Math.PI/32))
    tube(points,.059,trim)
    tube(points.map(p=>p.add(vec(0,0,.04))),.029,alloy)
  }
  box(0,-1.208,.78,3.06,.19,1.75,carbon)
  for(const s of [-1,1])box(1.3*s,-1.208,-.59,.46,.19,1.05,carbon)
  for(let i=-3;i<=3;i++){
    box(i*.32,-1.11,.7,.31,.028,1.53,trim)
    box(i*.32,-1.09,.7,.267,.012,1.45,carbon,0,0,0,matte)
  }

  // A shared painted legend on each side panel, next to the air return.
  const sign=document.createElement('canvas')
  sign.width=640;sign.height=384
  const g=sign.getContext('2d')
  g.fillStyle='#111e2a';g.fillRect(0,0,640,384)
  g.fillStyle='#86d3df';g.font='bold 26px monospace'
  g.fillText('LIFE SUPPORT    /    01',38,58)
  g.fillStyle='#3c5365';g.fillRect(38,83,560,3)
  for(const [i,text] of ['OXYGEN','CO₂ SCRUBBER','CABIN PRESSURE'].entries()){
    const y=143+62*i
    g.fillStyle='#c8d7e3';g.fillText(text,38,y)
    g.fillStyle='#83d8bf';g.fillText('NORMAL',446,y)
    g.fillRect(566,y-19,16,16)
  }
  g.fillStyle='#3c5365';g.fillRect(38,306,560,3)
  g.fillStyle='#8ca5af';g.font='22px monospace';g.fillText('N E R E I D     /    D S V',38,354)
  const legend=new T.CanvasTexture(sign)
  legend.colorSpace=T.SRGBColorSpace;legend.anisotropy=4
  const label=material(new T.MeshBasicMaterial({map:legend}))

  for(const side of [-1,1]){
    const s=side
    // Recessed cabin lighting and grab rails along the ceiling and sides.
    box(.52*s,1.123,.56,.205,.097,1.19,carbon,.036)
    box(.52*s,1.067,.56,.108,.023,1.06,0xa4ced4,0,0,0,luminous)
    box(1.588*s,.08,.28,.105,1.126,1.67,slate,.025)
    for(let i=0;i<8;i++)box(1.498*s,.42-i*.042,.625,.021,.023,.416,seal)
    for(const z of [-.31,1.06]){
      tube([vec(1.528*s,-.28,z),vec(1.39*s,-.2,z),vec(1.39*s,.288,z),vec(1.528*s,.353,z)],.026,silver)
    }
    tube([vec(1.43*s,.47,-.62),vec(1.33*s,.766,-.17),vec(1.33*s,.766,.89),vec(1.38*s,.56,1.23)],.04,carbon)
    box(1.179*s,0,-1.083,.05,.29,.03,seal,.02)
    box(1.179*s,0,-1.063,.009,.231,.007,ice,0,0,0,luminous)
    box(1.28*s,-.393,-.574,.343,.164,.609,trim,.021)
    for(let i=0;i<6;i++){
      const z=-.82+i*.097
      box(1.278*s,-.263,z,.285,.15,.076,carbon,.01)
      box(1.265*s,-.184,z,.163,.012,.028,i===4?amber:ice,0,0,0,luminous)
    }
    box(1.484*s,.205,.063,.067,.409,.62,carbon,.025)
    const panel=new T.Mesh(new T.PlaneGeometry(.556,.334),label)
    panel.position.set(1.44*s,.205,.063)
    panel.rotation.y=-s*Math.PI/2
    group.add(panel)
    // Angled side consoles and dim status rails.
    box(1.063*s,-.618,-.315,.705,.28,1.45,trim,.062)
    box(1.063*s,-.495,-.32,.637,.06,1.386,carbon,.025)
    box(1.063*s,-.459,-.409,.484,.017,.69,slate,.007)
    box(1.063*s,-.448,-.409,.448,.012,.655,seal)
    for(let i=0;i<8;i++){
      box(1.063*s,-.438,-.67+.07*i,.346,.008,.002,0x27565e,0,0,0,luminous)
      box((.908+.017*i)*s,-.432,-.67+.07*i,.032+i*.027,.009,.011,i===6?amber:ice,0,0,0,luminous)
    }
    for(let j=0;j<5;j++){
      add(new T.CylinderGeometry(.036,.043,.042,16),alloy,(.861+j*.098)*s,-.447,.063)
      add(new T.CylinderGeometry(.034,.034,.051,16),carbon,(.861+j*.098)*s,-.417,.063)
    }
    // Padded passenger seats and headrests just behind the observer.
    const x=.88*s
    box(x,-.846,.806,.36,.548,.418,alloy,.04)
    box(x,-.616,.731,.634,.149,.615,carbon,.071)
    box(x,-.545,.705,.58,.124,.56,leather,.061,0,0,matte)
    box(x,-.146,1.052,.604,.887,.135,carbon,.068,.13)
    for(let j=0;j<6;j++)box(x,-.42+j*.111,.92+j*.014,.508,.102,.107,slate,.041,.13,0,matte)
    box(x,.319,1.043,.449,.249,.166,leather,.062,.12,0,matte)
    for(const d of [-1,1]){
      box(x+.22*d,-.138,.858,.047,.66,.031,seal,.013,.13,0,matte)
      box(x+.22*d,-.255,.829,.061,.083,.026,alloy,.01,.13)
    }
    box(x,-.459,.754,.129,.034,.092,0xac4e29,.014)
    // Keep the seat and armrests behind the lower window's near edge.
    box(.348*s,-.602,.2,.103,.336,.33,trim,.027)
    box(.348*s,-.416,.165,.122,.098,.479,carbon,.04,0,0,matte)
    box(.231*s,-.63,.215,.06,.04,.448,seal,.016,0,.14*s,matte)
    box(.235*s,-.602,.086,.082,.038,.084,alloy,.013)
  }
  box(0,-.846,.238,.369,.556,.399,trim,.042)
  box(0,-.715,.208,.603,.123,.589,leather,.056,0,0,matte)
  box(0,-.519,.535,.581,.387,.129,leather,.043,.102,0,matte)
  // Keep the instruments on the narrow crossbar between the two panes.
  box(0,-.705,-1.065,.563,.12,.093,seal,.015,-.59)
  group.userData.readout=instruments(group)
  for(const [mat,{p,n,c,faces}] of batches){
    const geom=new T.BufferGeometry()
    geom.setAttribute('position',new T.Float32BufferAttribute(p,3))
    geom.setAttribute('normal',new T.Float32BufferAttribute(n,3))
    geom.setAttribute('color',new T.Float32BufferAttribute(c,3))
    geom.setIndex(faces)
    group.add(new T.Mesh(geom,mat))
  }
  group.add(new T.HemisphereLight(0xb7d7fd,0x7998ba,1.6))
  for(const [x,y,z,color,power] of [[0,.74,.28,0xd5e9ff,2.2],[0,-.23,-.64,0x69d6ff,1.02]]){
    const light=new T.PointLight(color,power,3.1)
    light.position.set(x,y,z)
    group.add(light)
  }
  // A dim wash from the two side consoles illuminates the lower cabin.
  for(const s of [-1,1]){
    const light=new T.PointLight(0x99eaff,.36,1.6)
    light.position.set(s*.83,.02,-.34)
    group.add(light)
  }
  return group
}
