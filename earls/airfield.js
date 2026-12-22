import * as T from 'three'
import {canvas,texture,localMap,randomSource,parts} from './materials.js'

function runway(root,rand){
  // Keep the paint in the asphalt texture so the markings stay stable
  // all the way to the far threshold, even at a grazing angle.
  const c=canvas(256,4096)
  c.translate(128,2048);c.scale(25.6,4096/778)
  c.fillStyle='#555556';c.fillRect(-5,-389,10,778)
  for(let i=0;i<720;i++){
    c.fillStyle=i%2?'#352e2621':'#e1cfb511'
    c.fillRect(rand()*10-5,rand()*800-400,.15+rand(),2+rand()*25)
  }
  for(const s of [-1,1]){
    c.fillStyle='#b8b3a6';c.fillRect(s*4.87-.04,-389,.08,778)
    for(let i=0;i<65;i++){
      c.fillStyle='#14121117'
      c.fillRect(s*(.7+rand()*.75),s*(200+rand()*145),.06+rand()*.14,rand()*40)
    }
    c.save();c.rotate(s===1?0:Math.PI)
    c.fillStyle='#f4f0da'
    for(let i=-3;i<=3;i++)c.fillRect(i-.31,371,.62,12)
    c.scale(1,2);c.font='bold 6px Arial';c.textAlign='center'
    c.fillText(s===1?'06':'24',0,181)
    c.restore()
  }
  c.fillStyle='#f4f0da'
  for(let i=-12;i<=12;i++)c.fillRect(-.13,i*27-5,.26,10)
  const asphalt=localMap('asphalt_02')
  asphalt.anisotropy=8
  const mat=new T.MeshLambertMaterial({map:texture(c,12)})
  mat.onBeforeCompile=shader=>{
    shader.uniforms.paving={value:asphalt}
    shader.fragmentShader='uniform sampler2D paving;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec3 grain=texture2D(paving,vMapUv*vec2(2.,155.)).rgb;
      diffuseColor.rgb*=clamp(grain*6.5+.28,.26,1.5);
    `)
  }
  const strip=new T.Mesh(new T.PlaneGeometry(10,778),mat)
  strip.rotation.x=-Math.PI/2;strip.position.y=.055;root.add(strip)
}

function board(root,x,y,z,w,h,title,bg,ink,angle=0){
  const c=canvas(512,112)
  c.fillStyle=bg;c.fillRect(0,0,512,112)
  c.strokeStyle=ink;c.lineWidth=4;c.strokeRect(6,6,500,100)
  c.fillStyle=ink;c.font='bold 76px Arial';c.textAlign='center';c.fillText(title,256,82,463)
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture(c)}))
  mesh.position.set(x,y,z);mesh.rotation.y=angle;root.add(mesh)
}

function windsock(root,x,z){
  const sock=new T.Group()
  sock.position.set(x,5.85,z);root.add(sock)
  for(let i=0;i<5;i++){
    const band=new T.Mesh(new T.CylinderGeometry(.38-.05*i,.33-.05*i,.55,20,1,true),
      new T.MeshLambertMaterial({color:i%2?0xfff7e4:0xff4d14,side:T.DoubleSide}))
    band.rotation.z=Math.PI/2;band.position.x=(i+.5)*.55
    sock.add(band)
  }
  return t=>sock.rotation.set(0,.24+.1*Math.sin(t*1.55+z),-.25+.06*Math.sin(t*3+z),'YXZ')
}

function parked(models,c,x,z,angle,paint,high){
  const co=Math.cos(angle),si=Math.sin(angle)
  const {box,ball,rod}=models
  models.frame.makeRotationY(angle).setPosition(x,0,z)
  const white=0xeee9df,black=0x252832
  const y=high?2.42:.79
  ball(white,0,1.13,0,1.45,1.24,7.4)
  ball(0x274151,0,1.82,-.86,1.32,1.24,2)
  box(white,0,y,-.59,10.4,.21,1.57)
  box(paint,0,1.98,3,.19,1.88,1.18,[.38,0,0])
  box(white,0,1.35,2.79,3.72,.12,1.03)
  ball(paint,0,1.23,-3.52,.49,.46,.79)
  rod(black,[-.4,.47,-3.49],[.4,2,-3.49],.068)
  for(const s of [-1,1]){
    box(paint,s*5.03,y,-.59,.38,.23,1.59)
    box(paint,s*.635,1.18,-.42,.1,.18,3.45)
    rod(white,[s*.46,1,-.3],[s*1.14,.29,-.12],.055)
    ball(black,s*1.14,.23,-.12,.21,.45,.45)
    if(high)rod(white,[s*.48,.99,-.21],[s*3.41,y,-.35],.052)
  }
  rod(white,[0,.96,-2.2],[0,.17,-2.28],.05)
  ball(black,0,.17,-2.28,.14,.34,.34)
  models.frame.identity()
  c.save();c.translate(x+co*.7,z-si*.7-.63);c.rotate(-angle)
  c.fillStyle='#201d185e';c.fillRect(-.7,-3.8,1.4,7.6);c.fillRect(-5.2,-1.37,10.4,1.58);c.restore()
}

export function airfield(root,c,models){
  const rand=randomSource(645),{box,rod}=models
  runway(root,rand)
  c.fillStyle='#7c9042';c.fillRect(-128,-508,255,1016)
  for(let i=-8;i<9;i++){
    c.fillStyle=i%2?'#8da050':'#809644'
    c.fillRect(i*6-3,-474,6,948)
  }
  c.fillStyle='#51524f';c.fillRect(-5,-389,10,778)
  c.fillStyle='#a39e8c';c.fillRect(52,88,73,259)
  c.fillStyle='#656560';c.fillRect(43,-111,10,437)
  c.fillStyle='#d4ad49';c.fillRect(47.57,-111,.86,437)
  for(const z of [-105,-21,185,317]){
    c.fillStyle='#686864';c.fillRect(5,z-5,43,10)
    c.fillStyle='#d3ad42';c.fillRect(5,z-.4,43,.8)
    c.fillRect(19,z-5,1,10);c.fillRect(22,z-5,1,10)
    box(0xe0cd81,21,.5,z-7,3,.87,.14)
    board(root,21,.5,z-6.91,3,.86,'06 – 24','#ae261b','#fff8db')
  }
  // Small grass clumps at the boundary between the mown strip and the verge.
  const grass=canvas(128,32)
  for(let i=0;i<146;i++){
    const x=rand()*128
    grass.fillStyle=i%2?'#80933c':'#9baa52'
    grass.beginPath();grass.moveTo(x,32);grass.lineTo(x+rand()*11-4,30-rand()*29)
    grass.lineTo(x+3,32);grass.fill()
  }
  const verge=parts(root,new T.MeshBasicMaterial({map:texture(grass,1),alphaTest:.36,side:T.DoubleSide}))
  const stalks=new T.PlaneGeometry()
  for(let i=0;i<2400;i++){
    const x=(i%2?1:-1)*(5.25+rand()**2*14),z=rand()*800-400
    if(x>0&&[-105,-21,185,317].some(k=>Math.abs(z-k)<6))continue
    verge.add(stalks,0xffffff,x,.048,z,.42+rand()*.45,.12+rand()*.09,1,[0,rand()*3.14,0])
  }
  verge.flush()
  for(let i=-12;i<=12;i++)for(const s of [-1,1]){
    box(0x888478,s*5.4,.067,i*31,.35,.14,.29)
    box(0xffefcd,s*5.4,.18,i*31,.2,.13,.19)
    if(i%2===0)box(0xffffef,s*14.4,.19,i*31,1,.38,.85)
  }
  for(const [x,z,w] of [[102,323,31],[105,270,39],[101,212,33],[109,156,36],[109,102,31]]){
    const wall=z===270?0x557272:0x9aa9ab
    c.fillStyle='#302d2860';c.fillRect(x-12,z-w*.5-5,33,w+4)
    box(wall,x,3.92,z,29,7.84,w)
    box(0x263640,x-14.55,3.36,z,.18,6.72,w*.88)
    for(const s of [-1,1]){
      box(0x52636a,x,8.56,z+s*w*.25,31,.48,w*.54,[s*.108,0,0])
      for(let i=-2;i<=2;i++)box(0x99b1b9,x+i*5,8.84,z+s*w*.25,2,.13,w*.3,[s*.108,0,0])
      box(0x40565c,x-14.63,3.4,z+s*w*.441,.26,6.8,.45)
    }
    for(let i=-4;i<=4;i++){
      const dz=z+w*.096*i
      if(z===323&&Math.abs(i)<=2)continue
      box(wall,x-14.72,3.36,dz,.19,6.72,.092*w)
      box(0x394e55,x-14.85,4.76,dz,.1,.91,w*.081)
      box(0xe1e5dc,x-14.87,6.5,dz,.1,.16,w*.09)
    }
    for(let i=-6;i<=6;i++)box(0x667d80,x+i*2,3.89,z+w*.5,.16,7.72,.15)
    box(0x344e57,x,3.9,z+w*.5,26,1.4,.09)
    for(let i=-6;i<=6;i++)box(wall,x+i*2,3.9,z+w*.5+.06,.18,1.4,.15)
  }
  board(root,87,7.09,323,10,1.98,'EARLS COLNE','#192f3e','#fff8db',-Math.PI/2)
  board(root,102,6,338.62,10,2,'EGSR   •   06','#192f3e','#fff8db')
  // Crew room, veranda and parked cars.
  box(0xbda185,96,1.8,368,23,3.6,15)
  box(0x354e59,84.4,2.04,368,.12,1.74,14.2)
  box(0x414d53,95,3.77,368,27,.39,16)
  for(let i=-3;i<=3;i++)box(0xf2e8d4,82,1.85,368+i*2.4,.12,3.7,.12)
  c.fillStyle='#777571';c.fillRect(67,376,60,22)
  for(let i=0;i<13;i++){
    const x=73+i*3.9
    box([0x516374,0xa33323,0xe2ded0,0x373b46,0x65737b][i%5],x,.56,382,1.95,.87,4.47)
    box(0x22333e,x,1.14,382,1.75,.61,2.64)
    box(0xb2b4b3,x,1.48,382,1.72,.1,2.27)
  }
  for(let i=0;i<12;i++){
    const z=i<8?-96+i*22:193+(i-8)*42
    parked(models,c,i<8?68:71,z,1.56+rand()*.45,[0xb73119,0x235885,0xe29522][i%3],i%2)
  }
  const socks=[]
  for(const z of [-304,245,346]){
    const x=z===346?32:25
    rod(0xece6d0,[x,0,z],[x,6,z],.073)
    for(let i=0;i<3;i++)rod(0xde4f22,[x,i*2+.5,z],[x,i*2+1.36,z],.077)
    socks.push(windsock(root,x,z))
    c.fillStyle='#e9dfc7';c.beginPath();c.arc(x,z,4,0,7);c.fill()
  }
  // The aircraft's shadow moves across the strip and softens on climb-out.
  const stamp=canvas(256)
  stamp.fillStyle='#131729';stamp.filter='blur(4px)'
  stamp.fillRect(24,106,208,33);stamp.fillRect(114,73,28,99);stamp.fillRect(90,168,76,15)
  const shadow=new T.Mesh(new T.PlaneGeometry(12,12).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({map:texture(stamp),transparent:true,depthWrite:false}))
  root.add(shadow)
  return (plane,t)=>{
    for(const wave of socks)wave(t)
    const {x,y,z}=plane.position
    shadow.visible=y<64
    shadow.position.set(x+.65*y,.085,z-.49*y)
    shadow.rotation.y=plane.rotation.y
    shadow.material.opacity=.52*(1-T.MathUtils.smoothstep(y,1.5,64))
  }
}
