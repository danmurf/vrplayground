import * as T from 'three'
import {canvas,texture,localMap,randomSource,parts} from './materials.js'
import {airfield} from './airfield.js'

// The panorama stays at infinity. Fold its bottom edge into the same haze as
// the fields so looking down out of a bank never reveals the sky's lower half.
function atmosphere(root){
  const sky=new T.Mesh(new T.SphereGeometry(5000,64,40),new T.ShaderMaterial({
    uniforms:{sky:{value:localMap('sky')},haze:{value:new T.Color(0xcad9e1)}},
    side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec2 st;varying float h;
      void main(){st=uv;h=normal.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform sampler2D sky;uniform vec3 haze;
      varying vec2 st;varying float h;
      void main(){
        vec3 clouds=texture2D(sky,st).rgb*vec3(1.03,1.13,1.13);
        gl_FragColor=vec4(mix(haze,clouds,smoothstep(.004,.155,h)),1.);
        #include <colorspace_fragment>
      }`
  }))
  sky.rotation.y=3.32
  sky.renderOrder=-1
  root.add(sky)
  return sky
}

// Radial fog prevents scenery popping into view at wide viewing angles.
function radialFog(shader){
  shader.vertexShader=shader.vertexShader.replace('#include <fog_vertex>', 'vFogDepth=length(mvPosition.xyz);')
}

// A leafy silhouette and a horizontal crown keep the trees full when seen
// from above as well as from the runway. Lighting is baked into the foliage.
function woodland(root){
  const c=canvas(256),rand=randomSource(574)
  c.fillStyle='#59452f';c.fillRect(121,134,14,122)
  for(let i=0;i<115;i++){
    const angle=i*2.4,r=rand()**.6*85,x=128+r*Math.cos(angle),y=112+r*Math.sin(angle)
    const light=28+(220-y)*.23+rand()*15
    for(let j=0;j<105;j++){
      const a=rand()*6.28,d=rand()**.6*26
      c.fillStyle='hsl('+(69+rand()*30)+' 36% '+(light+rand()*24-13)+'%)'
      c.beginPath();c.arc(x+Math.cos(a)*d,y+Math.sin(a)*d,2+rand()*4,0,7);c.fill()
    }
  }
  const mat=new T.MeshBasicMaterial({map:texture(c,1),alphaTest:.36,side:T.DoubleSide})
  mat.onBeforeCompile=radialFog
  const trees=parts(root,mat)
  const shape=new T.PlaneGeometry(1,1)
  const clusters=new Map()
  function plant(x,y,z,size,tint,angle){
    const key=Math.floor(x/950)+10*Math.floor(z/950)
    if(!clusters.has(key))clusters.set(key,[])
    clusters.get(key).push({x,y,z,size,tint,angle})
  }
  function flush(){
    for(const group of clusters.values()){
      for(const {x,y,z,size,tint,angle} of group){
        for(const sign of [-1,1]){
          trees.add(shape,tint,x,y+.46*size,z,size,size*1.08,size,[sign*.19,angle+sign*.78,0,'YXZ'])
        }
        // A top face is only visible at steep angles directly under the flight.
        if(x>-800&&x<1350&&Math.abs(z)<1950)
          trees.add(shape,tint,x,y+.59*size,z,size*.96,size*.93,size,[1.57,angle,0,'YXZ'])
      }
      trees.flush()
    }
  }
  return {plant,flush}
}

function terrain(root,c,height){
  const ground=new T.PlaneGeometry(8192,8192,120,120).rotateX(-Math.PI/2)
  const pos=ground.attributes.position
  for(let i=0;i<pos.count;i++)pos.setY(i,height(pos.getX(i),pos.getZ(i)))
  ground.computeVertexNormals()
  const grass=localMap('grass_ground')
  grass.anisotropy=4
  // The large map encodes land use, crop rows and shadows. Break up flat
  // areas with the same grass detail at field, hedge and blade scales.
  const material=new T.MeshLambertMaterial({map:texture(c,4)})
  material.onBeforeCompile=shader=>{
    radialFog(shader)
    shader.uniforms.grass={value:grass}
    shader.fragmentShader='uniform sampler2D grass;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec2 p=vMapUv*8192.;
      float detail=texture2D(grass,p/9.).g+texture2D(grass,p/108.).g*1.6+texture2D(grass,p/741.).g*1.4;
      diffuseColor.rgb*=clamp(.035+2.17*detail,.48,1.51);
    `)
  }
  root.add(new T.Mesh(ground,material))
}

// Traffic follows the same centreline used to paint the approach road.
// Distance is a function of flight time so pausing and replaying stay in sync.
function vehicles(root,road,height){
  const line=new T.CurvePath()
  for(let i=1;i<road.length;i++)line.add(new T.LineCurve(new T.Vector2(...road[i-1]),new T.Vector2(...road[i])))
  const length=line.getLength(),dummy=new T.Object3D(),count=32
  const rows=[[.61,2,1.1,4.72],[1.23,1.74,.66,2.64],[1.58,1.74,.12,2.64]]
  const cars=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),count*3)
  const colours=[0xfaf9e7,0x3e535c,0xc84831,0x576588,0xd1cdc6]
  for(let i=0;i<count;i++){
    cars.setColorAt(i*3,new T.Color(colours[i%5]))
    cars.setColorAt(i*3+1,new T.Color(0x1f343e))
    cars.setColorAt(i*3+2,new T.Color(colours[i%5]))
  }
  cars.frustumCulled=false
  root.add(cars)
  let last=-1
  return time=>{
    if(time===last)return
    last=time
    for(let i=0;i<count;i++){
      const s=i%2?1:-1,t=(i/count+time*13/length)%1,u=s>0?t:1-t
      const {x,y:z}=line.getPoint(u)
      const dir=line.getTangent(u)
      const px=x+s*dir.y*2,pz=z-s*dir.x*2,y=height(px,pz)
      dummy.rotation.y=Math.atan2(dir.x,dir.y)
      for(let j=0;j<3;j++){
        const [offset,w,h,d]=rows[j]
        dummy.position.set(px,y+offset,pz)
        dummy.scale.set(w,h,d)
        dummy.updateMatrix();cars.setMatrixAt(i*3+j,dummy.matrix)
      }
    }
    cars.instanceMatrix.needsUpdate=true
  }
}

export function landscape(root){
  const sky=atmosphere(root),rand=randomSource(39369),trees=woodland(root)
  const walls=new T.MeshLambertMaterial()
  walls.onBeforeCompile=radialFog
  const models=parts(root,walls),{box}=models
  const pick=list=>list[Math.floor(rand()*list.length)]
  const height=(x,z)=>T.MathUtils.smoothstep(Math.hypot(x,z),720,1590)*
    (11*Math.sin(x*.005+z*.003)+8*Math.sin(z*.006)+6*Math.cos(x*.011-z*.004)-10)
  const c=canvas(4096)
  c.translate(2048,2048);c.scale(.5,.5)
  c.lineJoin=c.lineCap='round'
  function path(points){
    c.beginPath()
    for(const p of points)c.lineTo(...p)
  }
  function line(points,width,color){
    path(points);c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  function patch(color,x,z,w,d,a=0){
    c.fillStyle=color;c.beginPath();c.ellipse(x,z,w,d,a,0,7);c.fill()
  }
  const planting=[],roads=[]
  function tree(x,z,s=6+rand()*10){
    const tint=pick([0x687441,0x76853e,0x627143,0x76883e,0x495f36,0x899546])
    planting.push([x,z,s,tint,rand()*6.28])
  }
  function orchard(x,z,w,d,count){
    for(let i=0;i<count;i++){
      const a=rand()*6.28,r=Math.sqrt(rand())
      tree(x+w*r*Math.cos(a),z+d*r*Math.sin(a),7+rand()*13)
    }
  }

  // Neighbouring plots share corners. Crop passes follow a boundary and
  // stop at a headland. Leave a clear corridor under both runway approaches.
  const grid=Array.from({length:41},(_,i)=>Array.from({length:41},(_,j)=>{
    const a=(i-20)*265+rand()*172,b=(j-20)*289+rand()*169
    return [a*.96+b*.28,b*.96-a*.28]
  }))
  c.fillStyle='#a29956';c.fillRect(-4096,-4096,8192,8192)
  for(let i=0;i<40;i++)for(let j=0;j<40;j++){
    const p=[grid[i][j],grid[i+1][j],grid[i+1][j+1],grid[i][j+1]]
    const [x,z]=p[0]
    if(Math.abs(x)>4600||Math.abs(z)>4600)continue
    path(p);c.closePath()
    c.fillStyle=pick(['#829443','#c1ac62','#d0b476','#638043','#927443','#67843c','#a8a951','#829651','#b9a35b','#7e9048'])
    c.fill()
    c.save();c.clip()
    c.strokeStyle='#33311a32';c.lineWidth=20;c.stroke()
    c.translate(x,z)
    const [a,b]=rand()<.5?p[1]:p[3]
    c.rotate(Math.atan2(b-z,a-x))
    const spacing=14+rand()*15
    for(let k=-650;k<650;k+=spacing){
      c.fillStyle='#fff5b212';c.fillRect(-700,k,1400,spacing*.5)
      c.fillStyle='#32220c25';c.fillRect(-700,k,1400,1.5);c.fillRect(-700,k+3,1400,1)
    }
    c.restore()
    for(let k=0;k<2;k++){
      const [ax,az]=p[k],[bx,bz]=p[k+1]
      const hedge=rand()<.82
      line([p[k],p[k+1]],hedge?7:4,hedge?'#46552a':'#a5966c')
      if(!hedge||Math.hypot(ax-240,az)>2600)continue
      for(let t=0;t<1;t+=.035){
        const tx=T.MathUtils.lerp(ax,bx,t),tz=T.MathUtils.lerp(az,bz,t)
        if((tx>-175&&tx<848&&Math.abs(tz)<705)||(Math.abs(tx)<73&&Math.abs(tz)<907))continue
        if(rand()<.5)tree(tx+rand()*6,tz+rand()*6,3+rand()**2*13)
      }
    }
  }

  // A river valley and belts of woodland beyond the field.
  const river=[]
  for(let x=-3200;x<3600;x+=24){
    const z=-1760+119*Math.sin(x*.006)+55*Math.cos(x*.014)+x*.12
    river.push([x,z])
    for(let i=0;i<3;i++)tree(x+rand()*15,z+(i%2?1:-1)*(12+rand()*22))
  }
  line(river,105,'#70844a');line(river,26,'#495d38');line(river,19,'#51777a')
  line(river,10,'#638c95')
  for(const [x,z,w,d] of [[885,309,156,200],[1400,630,273,244],[1130,-1100,245,190],
    [-570,520,206,162],[-405,-803,245,123],[-934,-1318,207,261],[519,1410,128,338]]){
    patch('#3e592c',x,z,w,d)
    orchard(x,z,w,d,Math.round(w*d/85))
  }
  function road(points,width=7){
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],dx=points[i][0]-x,dz=points[i][1]-z
      roads.push({x,z,dx,dz,width})
    }
    line(points,width+7,'#a0996c')
    line(points,width+2,'#47453b')
    line(points,width,'#827f78')
    c.setLineDash([4,7]);line(points,.9,'#e0dfca');c.setLineDash([])
  }
  const main=[[180,-2300],[312,-1710],[450,-1180],[544,-910],[710,-635],[1070,-310],[1590,60],[2250,590],[3020,1660]]
  road(main,10)
  const traffic=vehicles(root,main,height)
  // Bridge parapets spanning the wooded banks.
  for(const x of [330,341])box(0xb4b3a9,x,height(x,-1620)+.55,-1620,.6,1.8,54,[0,.255,0])
  road([[710,-635],[540,-460],[308,-389],[269,-138],[130,159]])
  road([[-2200,750],[-1270,1010],[-925,1030],[-515,855],[-301,802],[18,811],[421,729],[776,709],[1220,854],[1960,1265]])
  road([[-301,802],[-240,262],[-284,-433],[-155,-970],[450,-1180]])
  road([[544,-910],[910,-770],[1230,-680],[1535,-824],[2200,-814]])
  road([[1230,-680],[1110,-518],[1070,-310]])

  // Pitched buildings run along the local X axis. Project the roof shadow
  // onto the same ground map used by the roads to avoid a second render pass.
  function building(x,z,w,d,h,angle,wall,roof){
    const y=height(x,z),rise=Math.min(3,d*.29)
    const co=Math.cos(angle),si=Math.sin(angle)
    const at=(dx,dz)=>[x+dx*co+dz*si,z-dx*si+dz*co]
    c.save();c.translate(x+h*.59,z-h*.45);c.rotate(-angle)
    c.fillStyle='#24231575';c.fillRect(-w/2-1,-d/2-1,w+2,d+2);c.restore()
    box(wall,x,y+h*.5-.85,z,w,h+1.7,d,[0,angle,0])
    for(const s of [-1,1]){
      const [rx,rz]=at(0,s*d*.25)
      box(roof,rx,y+h+rise*.5,rz,w+.6,.5,Math.hypot(rise,d*.5)+.55,[s*Math.atan2(rise,d*.5),angle,0,'YXZ'])
    }
    if(w<24){
      const [cx,cz]=at(-w*.36,0)
      box(0x79432d,cx,y+h+rise,cz,1.1,2.3,1,[0,angle,0])
      for(const side of [-1,1]){
        const [wx,wz]=at(0,side*d*.5)
        box(0x455057,wx,y+h*.52,wz,w*.8,1.4,.2,[0,angle,0])
      }
    }
  }
  function lane(a,b){
    const [x,z]=a,dx=b[0]-x,dz=b[1]-z,length=Math.hypot(dx,dz),angle=-Math.atan2(dz,dx)
    for(const sign of [-1,1])for(let t=17;t<length-12;t+=18+rand()*13){
      const depth=sign*(13+rand()*7),px=x+(t*dx-depth*dz)/length,pz=z+(t*dz+depth*dx)/length
      patch('#768044',px,pz,15,13)
      line([[px,pz],[x+t*dx/length,z+t*dz/length]],3,'#b9ad93')
      building(px,pz,8+rand()*8,6+rand()*4,3+rand()*3,angle,
        pick([0xd8ba90,0x96593d,0xece5d0,0xbd825b]),pick([0x88442b,0x4f4c48,0x694238,0x9f5738]))
      tree(px-sign*dz*13/length,pz+sign*dx*13/length)
    }
  }
  for(const [a,b] of [[[-925,1030],[-515,855]],[[-515,855],[-301,802]],[[544,-910],[910,-770]],
    [[910,-770],[1230,-680]],[[1230,-680],[1110,-518]],[[312,-1710],[450,-1180]],[[710,-635],[1070,-310]]])lane(a,b)
  for(const [x,z] of [[-500,32],[167,997],[-450,-1170],[1440,-411],[188,-1460],[-710,-430],[806,970],[1057,43]]){
    patch('#a5936a',x,z,63,52)
    building(x,z,47,20,6,.14,0x726351,0x737675)
    building(x+24,z+30,30,16,5,-1.43,0x8c5c40,0x954f36)
    building(x-17,z+32,15,9,5,.14,0xf2dab0,0x503735)
    orchard(x-44,z,13,54,23)
  }
  // Tower and nave in a small churchyard.
  patch('#596f3a',898,-852,52,49)
  building(898,-852,32,12,9,-.33,0xad9d81,0x504744)
  const base=height(881,-858)
  box(0xb4a98d,881,base+10,-858,9,22,9)
  box(0x494139,881,base+21,-858,9.3,.9,9.3)
  for(const x of [877,885])for(const z of [-862,-854])box(0xe7dac4,x,base+21,z,1.4,4,1.4)

  // Fairways bend around copses, greens, bunkers and water hazards.
  c.fillStyle='#54753b';c.fillRect(316,-385,492,574)
  for(let i=0;i<6;i++){
    const x=353+76*i,sign=i%2?1:-1
    const track=[[x,sign*219-98],[x-11,sign*89-98],[x+12,-sign*54-98],[x,-sign*215-98]]
    line(track,45,'#819744');line(track,33,'#94a957')
    for(const p of track.slice(1))patch('#849c4c',...p,23,35)
    const [,end]=track[3]
    patch('#afbf64',x,end,19,24);patch('#e9d6a0',x-18,end+sign*15,6,10,.6)
    patch('#d8c990',x+15,end+sign*28,6,12,-.65)
    for(let z=-361;z<145;z+=9)if(rand()<.77)tree(x-36+rand()*9,z,7+rand()*8)
  }
  for(const [x,z] of [[421,-194],[633,-44],[718,-237]]){
    patch('#48572e',x,z,24,49,.3);patch('#5c8589',x,z,20,46,.3)
  }
  building(633,135,96,37,9,0,0xb47e59,0x665347)

  // Small industrial estate with roof lights, service roads and delivery bays.
  c.fillStyle='#858455';c.fillRect(130,176,465,477)
  for(let j=0;j<4;j++){
    const z=233+j*118
    line([[141,z],[589,z]],106,'#999786')
    road([[144,z+46],[585,z+46]])
    for(let i=0;i<5;i++){
      const x=179+i*90,w=50+rand()*23,d=48+rand()*21,h=6+rand()*5
      building(x,z,w,d,h,0,0x83857e,pick([0x738089,0xacaead,0xc6c6b6,0x696f71]))
      for(const s of [-1,1]){
        box(0x48555b,x+s*w*.5,height(x,z)+h*.6,z,.3,1.8,d*.78)
        for(let k=-1;k<=1;k++)box(0x36434a,x+s*(w*.5+.04),height(x,z)+1.92,z+k*9,.44,4.1,5)
      }
      for(let k=-2;k<=2;k++)box(0xcbd9db,x+9*k,height(x,z)+h+2,z+d*.24,3,.38,d*.39,[.1,0,0])
      for(let k=-2;k<=2;k++)box(pick([0x42494c,0xc2c2ba,0x6d7984,0x983f2e]),x+5*k,height(x+5*k,z+37)+.97,z+37,2,1.8,4)
    }
  }
  road([[130,159],[130,670],[421,729]])
  road([[583,131],[595,659],[421,729]])
  const detail=randomSource(7724)
  // Barn access tracks, gardens and roadside hedges.
  for(const [x,z,bx,bz] of [[-500,32,-255,-28],[167,997,177,779],[-450,-1170,-155,-970],
    [1440,-411,1258,-174],[188,-1460,373,-1470],[-710,-430,-284,-433],[806,970,776,709],[1057,43,1147,-254]]){
    line([[x,z],[bx,bz]],5,'#b6a57a')
  }
  for(const {x,z,dx,dz,width} of roads){
    const length=Math.hypot(dx,dz)
    for(let i=0;i<length;i+=7){
      const offset=(width*.5+5+detail()*3)*(detail()>.5?1:-1)
      const tx=x+(dx*i-dz*offset)/length,tz=z+(dz*i+dx*offset)/length
      if(Math.abs(tx)<130||Math.hypot(tx,tz)<700||detail()<.34)continue
      patch('#4d622f',tx,tz,4+detail()*6,4+detail()*5)
      tree(tx,tz,2.5+detail()**3*8)
    }
  }
  // Lines of cut hay, just outside the traffic circuit.
  const bale=new T.CylinderGeometry(.84,.84,1.65,7)
  for(const [x,z] of [[-96,-1190],[313,-709],[-74,1060],[83,1317],[-637,217],[982,-446]]){
    for(let i=0;i<36;i++){
      const bx=x+(i%6)*16+detail()*7,bz=z+Math.floor(i/6)*14+detail()*8
      patch('#36301682',bx+.5,bz-.5,1.4,1.3)
      models.add(bale,0xe5bb65,bx,height(bx,bz)+.81,bz,1,1,1,[1.57,.2,0,'YXZ'])
    }
  }
  // Give the estate an edge of vegetation and break up the broad roofs.
  for(let i=0;i<89;i++){
    tree(147+detail()*432,166+detail()*7,5+detail()*7)
    tree(143+detail()*434,652+detail()*8,4+detail()*8)
  }
  for(let i=0;i<28;i++)tree(124+detail()*5,68+detail()*264,6+detail()*8)
  const animate=airfield(root,c,models)
  for(const [x,z,s,tint,angle] of planting){
    // Clip field-edge planting against the later road network.
    const inRoad=roads.some(r=>{
      const dx=x-r.x,dz=z-r.z
      const t=T.MathUtils.clamp((dx*r.dx+dz*r.dz)/(r.dx*r.dx+r.dz*r.dz),0,1)
      return (dx-t*r.dx)**2+(dz-t*r.dz)**2<(r.width*.5+s*.25)**2
    })
    if(inRoad||Math.abs(x-275)>3060||Math.abs(z)>3140)continue
    trees.plant(x,height(x,z),z,s,tint,angle)
    patch('#17230f7a',x+s*.39,z-s*.33,s*.43,s*.68,.84)
  }
  trees.flush();models.flush()
  terrain(root,c,height)
  return (plane,time)=>{
    sky.position.copy(plane.position)
    traffic(time)
    animate(plane,time)
  }
}
