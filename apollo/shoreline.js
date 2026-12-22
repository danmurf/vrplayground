import * as T from 'three'

// The headset uses a complete environment in metres instead of the
// narrow-angle photographic view. Keep the near shore at room scale.
export function shoreline(root,sky){
  const group=new T.Group();root.add(group)
  function mesh(geometry,material,x,y,z){
    const m=new T.Mesh(geometry,material)
    m.position.set(x,y,z);group.add(m);return m
  }
  function box(w,h,d,color,x,y,z){
    return mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color}),x,y,z)
  }
  mesh(new T.SphereGeometry(20000,64,32),new T.MeshBasicMaterial({map:sky,side:T.BackSide,depthWrite:false}),0,0,0).renderOrder=-5
  const water=mesh(new T.PlaneGeometry(26000,26000),new T.ShaderMaterial({
    uniforms:{clock:{value:0},sky:{value:sky}},
    vertexShader:`
      varying vec3 world;
      void main(){
        world=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader:`
      varying vec3 world; uniform float clock;uniform sampler2D sky;
      void main(){
        vec2 p=world.xz;
        vec3 dir=normalize(world-cameraPosition);
        float x=sin(dot(p,vec2(4.,7.))+clock*2.)+.45*cos(13.*p.y+clock*3.+sin(p.x));
        float y=sin(dot(p,vec2(2.,11.))+clock*2.4)+.5*cos(17.*p.x+clock+sin(14.*p.y));
        vec3 n=normalize(vec3(.047*x,1.,.086*y));
        vec3 r=reflect(dir,n);
        vec2 st=vec2(atan(r.z,r.x)*.159+.5,asin(abs(r.y))*.318+.5);
        vec3 c=mix(vec3(.013,.057,.088),texture2D(sky,st).rgb,.13+.34*pow(1.-abs(dir.y),6.));
        c+=vec3(2.,1.8,1.45)*pow(max(dot(r,normalize(vec3(.52,.38,-1.))),0.),460.);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  }),0,-1.1,0)
  water.rotation.x=-Math.PI/2
  const grass=new T.TextureLoader().load(new URL('../jumbo/maps/grass_ground.webp',import.meta.url).href)
  grass.colorSpace=T.SRGBColorSpace;grass.wrapS=grass.wrapT=T.RepeatWrapping;grass.repeat.set(64,32)
  mesh(new T.BoxGeometry(256,2,128),new T.MeshLambertMaterial({map:grass}),0,-1,60)
  // Timber safety rail and reeds at the water's edge.
  // A flag at the end of the rail provides a nearby point of reference.
  mesh(new T.CylinderGeometry(.024,.04,3.35),new T.MeshStandardMaterial({color:0xbcbcc2}),2.96,1.675,-3.34)
  mesh(new T.SphereGeometry(.074),new T.MeshStandardMaterial({color:0xe7b355}),2.96,3.37,-3.34)
  const fabric=document.createElement('canvas');fabric.width=988;fabric.height=520
  const ctx=fabric.getContext('2d')
  for(let i=0;i<13;i++){
    ctx.fillStyle=i%2?'#fff9eb':'#b8273c'
    ctx.fillRect(0,i*40,988,40)
  }
  ctx.fillStyle='#253668';ctx.fillRect(593,0,395,280)
  ctx.fillStyle='#ffffff'
  for(let i=0;i<9;i++)for(let j=0;j<6-i%2;j++){
    ctx.beginPath()
    for(let k=0;k<10;k++){
      const a=k*Math.PI/5,r=k%2?4.6:12
      ctx.lineTo(626+66*j+33*(i%2)+r*Math.sin(a),28*(i+1)-r*Math.cos(a))
    }
    ctx.fill()
  }
  const cloth=new T.CanvasTexture(fabric);cloth.colorSpace=T.SRGBColorSpace
  const flag=mesh(new T.PlaneGeometry(1.52,.8,40,12),new T.MeshLambertMaterial({map:cloth,side:T.DoubleSide}),2.2,2.82,-3.34)
  function wave(time){
    const {position,uv}=flag.geometry.attributes
    for(let i=0;i<position.count;i++){
      const s=1-uv.getX(i),v=uv.getY(i)
      const phase=12*s-time*6+v*.65
      position.setZ(i,s*(.15*Math.sin(phase)+.046*Math.sin(phase*2.3+v)))
      position.setY(i,(v-.5)*.8-s*(.18+.07*Math.sin(phase*.55)))
    }
    position.needsUpdate=true
    flag.geometry.computeVertexNormals()
  }
  const wood=new T.TextureLoader().load(new URL('../jumbo/maps/oak_wood_planks.webp',import.meta.url).href)
  wood.colorSpace=T.SRGBColorSpace;wood.wrapS=T.RepeatWrapping;wood.repeat.x=9
  mesh(new T.BoxGeometry(36,.105,.17),new T.MeshLambertMaterial({map:wood}),0,1,-2.55)
  for(let i=-7;i<=7;i++)box(.13,1,.13,0x785439,i*2.4, .5,-2.55)
  const blades=[],colors=[]
  for(let i=0;i<5800;i++){
    const x=Math.random()*34-17,z=-2.75-Math.random()*1.2,h=.16+Math.random()**2*.65
    blades.push(x,0,z,x+.038,0,z,x+Math.random()*.22,h,z-.15)
    colors.push(.05,.052,.012,.07,.08,.012,.17+h*.3,.22+h*.23,.05)
  }
  const reeds=new T.BufferGeometry()
  reeds.setAttribute('position',new T.Float32BufferAttribute(blades,3))
  reeds.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  mesh(reeds,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),0,0,0)
  // Clumps of coastal scrub enclose the grass behind the viewing area.
  const brush=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial(),1900)
  const clump=new T.Object3D(),leaf=new T.Color()
  for(let i=0;i<brush.count;i++){
    const x=100*Math.random()-50,z=12+Math.random()*37
    clump.position.set(x,.35,z)
    clump.scale.set(1+Math.random(),.65+Math.random()*z*.095,1.5)
    clump.rotation.y=Math.random()*6
    clump.updateMatrix()
    brush.setMatrixAt(i,clump.matrix)
    brush.setColorAt(i,leaf.setHSL(.18+Math.random()*.09,.29+Math.random()*.28,.16+Math.random()*.16))
  }
  group.add(brush)
  // The far bank and mobile launcher.
  box(14000,14,200,0x485748,0,4,-5050)
  box(230,15,126,0xa09b8d,0,6,-4850)
  box(46,8,40,0x656360,-10,18,-4850)
  for(let i=0;i<4;i++)box(1.5,120,1.5,0x913f2b,-30+i%2*14,82,-4857+14*Math.floor(i/2))
  for(let i=0;i<16;i++){
    box(17,1.25,17,0x883e33,-23,25+i*7.5,-4850)
    if(i<12&&i%2)box(12,1.5,3,0x763629,-11,25+i*7.5,-4850)
  }
  box(38,2,3,0x8c4233,-16,144,-4850)
  // A small countdown board below the line of sight.
  const c=document.createElement('canvas');c.width=1024;c.height=256
  const g=c.getContext('2d'),map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  const board=mesh(new T.PlaneGeometry(1.1,.275),new T.MeshBasicMaterial({map}),0,1.2,-2.54)
  board.rotation.x=-.13
  let previous
  return {group,update(seconds,text){
    wave(seconds)
    water.material.uniforms.clock.value=seconds
    if(text===previous)return
    previous=text
    g.fillStyle='#16232b';g.fillRect(0,0,1024,256)
    g.fillStyle='#ffdc99';g.font='bold 72px monospace';g.textAlign='center'
    g.fillText(text,512,151,960);map.needsUpdate=true
  }}
}
