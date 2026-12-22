import * as T from 'three'

export function landscape(root){
  let seed=39369
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const sky=new T.Mesh(new T.SphereGeometry(4800,32,24),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:`varying float h;void main(){h=normal.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying float h;void main(){gl_FragColor=vec4(mix(vec3(.79,.86,.77),vec3(.08,.37,.73),smoothstep(-.1,.76,h)),1.);
    #include <colorspace_fragment>
    }`
  }))
  sky.renderOrder=-1
  root.add(sky)
  const batches=new Map(),dummy=new T.Object3D()
  const cube=new T.BoxGeometry(),crown=new T.IcosahedronGeometry(.5,0)
  function add(shape,color,x,y,z,w,h,d,angle=0){
    dummy.position.set(x,y,z);dummy.rotation.y=angle;dummy.scale.set(w,h,d);dummy.updateMatrix()
    if(!batches.has(shape))batches.set(shape,[])
    batches.get(shape).push([dummy.matrix.clone(),new T.Color(color)])
  }
  const box=(...args)=>add(cube,...args)
  const height=(x,z)=>T.MathUtils.smoothstep(Math.hypot(x,z),850,1600)*
    (10*Math.sin(x*.005+z*.003)+8*Math.sin(z*.006)-13)
  function tree(x,z,s=6+rand()*10){
    const y=height(x,z)
    add(crown,[0x425938,0x56662e,0x354928,0x667439][Math.floor(rand()*4)],x,y+s*.42,z,s,s*1.2,s*.92)
  }
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=2048
  const c=canvas.getContext('2d')
  c.translate(1024,1024);c.scale(.25,.25)
  function trace(points){
    c.beginPath()
    for(const p of points)c.lineTo(...p)
  }
  // A common, jittered lattice keeps adjoining field edges coincident.
  const grid=Array.from({length:31},(_,i)=>Array.from({length:31},(_,j)=>{
    const a=(i-15)*330+rand()*195,b=(j-15)*325+rand()*205
    return [a*.96+b*.28,b*.96-a*.28]
  }))
  c.fillStyle='#9a9956';c.fillRect(-4096,-4096,8192,8192)
  for(let i=0;i<30;i++)for(let j=0;j<30;j++){
    const p=[grid[i][j],grid[i+1][j],grid[i+1][j+1],grid[i][j+1]]
    trace(p);c.closePath()
    c.fillStyle=['#819344','#b5ab60','#c5ac6c','#839644','#947445','#607638','#a2a653'][Math.floor(rand()*7)]
    c.fill();c.strokeStyle='#535f2f';c.lineWidth=7;c.stroke()
    c.save();c.clip();c.translate(...p[0]);c.rotate(rand()*1.8)
    c.fillStyle='#4529001a'
    for(let k=-800;k<800;k+=24)c.fillRect(k,-800,4,1600)
    c.restore()
    for(let k=0;k<2;k++)for(let t=0;t<1;t+=.045){
      const x=T.MathUtils.lerp(p[k][0],p[k+1][0],t),z=T.MathUtils.lerp(p[k][1],p[k+1][1],t)
      if(Math.hypot(x,z)<2450&&Math.hypot(x,z)>700&&rand()<.46)tree(x,z)
    }
  }
  // Golf course, business park and the eastern approach road.
  c.fillStyle='#77904b';c.fillRect(295,-375,510,590)
  for(let i=0;i<7;i++){
    const x=330+65*i
    c.fillStyle='#9bac55';c.fillRect(x,-305,38,380)
    for(let z=-310;z<95;z+=16)tree(x-8,z,8+rand()*6)
    c.fillStyle='#dfcf98';c.beginPath();c.ellipse(x+21,-260+rand()*300,12,20,.4,0,7);c.fill()
  }
  function road(points,width,color){
    trace(points);c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  road([[120,-1950],[450,-1180],[710,-635],[1070,-310],[1590,60],[2250,590]],12,'#827d69')
  road([[710,-635],[540,-460],[315,-138],[203,259],[78,348]],10,'#aea890')
  c.fillStyle='#9a9973';c.fillRect(123,120,441,553)
  for(let i=0;i<5;i++)for(let j=0;j<4;j++){
    const x=175+i*83,z=183+j*138,h=7+rand()*8
    box(0x817f6b,x,h/2,z,63,h,92)
    box(i%2?0x879699:0xbdb7a6,x,h,z,66,1,96)
  }
  for(const [x,z] of [[665,166],[1250,520],[1020,-1280],[150,-1650],[-700,430]]){
    for(let i=0;i<480;i++)tree(x+rand()*320,z+rand()*280)
  }
  box(0x976c51,660,6,40,110,12,60)
  box(0x5f534b,660,13,40,115,3,64)
  for(let i=0;i<95;i++)add(crown,0xfff9ed,rand()*6500-3250,620+rand()*230,rand()*6500-3250,200+rand()*430,65+rand()*125,350)
  const ground=new T.PlaneGeometry(8192,8192,192,192).rotateX(-Math.PI/2)
  const pos=ground.attributes.position
  for(let i=0;i<pos.count;i++)pos.setY(i,height(pos.getX(i),pos.getZ(i)))
  ground.computeVertexNormals()
  const fields=new T.CanvasTexture(canvas)
  fields.colorSpace=T.SRGBColorSpace
  root.add(new T.Mesh(ground,new T.MeshLambertMaterial({map:fields})))

  // Local axes run along 06 (-Z) and across towards the apron (+X).
  // Bake coplanar markings and taxiways into one strip to avoid depth
  // flicker on long views down the runway.
  const strip=document.createElement('canvas')
  strip.width=1024;strip.height=4096
  const paint=strip.getContext('2d')
  paint.translate(416,2048);paint.scale(4,4)
  function rect(color,x,z,w,d){
    paint.fillStyle=color
    paint.fillRect(x-w/2,z-d/2,w,d)
  }
  rect('#819242',24,0,256,1024)
  for(let i=0;i<47;i++)rect(i%2?'#89994d':'#94a455',0,i*20-460,30,20)
  rect('#74766b',49,148,9,346)
  for(const z of [-21,185,317])rect('#74766b',29,z,48,9)
  rect('#a19e89',91,260,74,175)
  rect('#484942',0,0,10,778)
  for(let i=-12;i<=12;i++){
    for(const side of [-1,1])box(0xece8d6,side*5,.13,i*31,.2,.18,.24)
    rect('#dad6bc',0,i*27,.26,10)
  }
  for(const side of [-1,1]){
    for(let i=-3;i<=3;i++)rect('#f5efdf',i,side*377,.6,12)
    paint.save()
    paint.rotate(side>0?0:Math.PI);paint.scale(1,2)
    paint.fillStyle='white';paint.font='bold 6px Arial';paint.textAlign='center'
    paint.fillText(side>0?'06':'24',0,181)
    paint.restore()
  }
  for(let i=0;i<125000;i++)rect(rand()<.5?'#1e280f20':'#ffecbc21',rand()*256-104,rand()*1024-512,.45,.65)
  const texture=new T.CanvasTexture(strip)
  texture.colorSpace=T.SRGBColorSpace
  texture.anisotropy=4
  const field=new T.Mesh(new T.PlaneGeometry(256,1024),new T.MeshLambertMaterial({map:texture}))
  field.rotation.x=-Math.PI/2;field.position.set(24,.075,0);root.add(field)
  for(const [x,z,w] of [[102,323,31],[105,270,39],[101,212,33],[109,156,36],[109,102,31]]){
    box(0x899797,x,4,z,29,8,w)
    box(0x39474a,x-14.6,3.4,z,.3,6.8,w*.83)
    for(const s of [-1,1])box(0xb2b9b1,x,8.6,z+s*w*.25,31,1,w*.53)
  }
  for(let i=0;i<9;i++){
    const z=-65+i*21
    box(0xf4eee2,72,1,z,8,1,1.1)
    box(0xeeece2,71,1,z,1.5,.21,10)
    box(0x35485c,70,1.65,z,1.8,.6,1)
    box(i%2?0xb54227:0x234677,75,1.9,z,1.6,1.7,.25)
  }
  for(const z of [-304,245]){
    box(0xfcf3de,25,3,z,.14,6,.14)
    for(let i=0;i<5;i++)box(i%2?0xffffff:0xf05318,25+i*.52,6-i*.11,z,.53,.65-i*.07,.65-i*.07)
  }
  for(const [shape,items] of batches){
    const mesh=new T.InstancedMesh(shape,new T.MeshLambertMaterial({flatShading:true}),items.length)
    items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
    root.add(mesh)
  }
}
