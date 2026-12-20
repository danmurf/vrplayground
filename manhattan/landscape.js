import * as T from 'three'
import {common} from './atmosphere.js'

export async function landscape(root,uniforms,elevation=275.12){
  centralPark(root,uniforms,elevation)
  bridges(root,elevation)
  const shore=await (await fetch(new URL('./shore.json',import.meta.url))).json()
  const shapes=shore.map(r=>new T.Shape(r.map(([x,z])=>new T.Vector2(x,-z))))
  const ground=new T.ShapeGeometry(shapes)
  ground.rotateX(-Math.PI/2)
  ground.translate(0,3.12-elevation,0)
  root.add(new T.Mesh(ground,new T.ShaderMaterial({uniforms,side:T.DoubleSide,
    vertexShader:`
    varying vec3 world;
    void main(){
      world=position;
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
    fragmentShader:common+`
    void main(){
      vec3 d=world-cameraPosition;
      vec3 c=vec3(.175,.161,.199)+noise(world.xz*.024)*.088;
      gl_FragColor=vec4(haze(c,normalize(d),length(d)),1.);
    }` })))
}

// Park coordinates in metres from the southwest corner, north up.
function centralPark(root,uniforms,elevation){
  const canvas=document.createElement('canvas')
  canvas.width=860;canvas.height=4120
  const c=canvas.getContext('2d')
  let seed=56
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
  const oval=(x,y,w,h,colour)=>{
    c.fillStyle=colour;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()
  }
  const path=(d,colour,width)=>{
    const p=new Path2D(d)
    if(width){c.strokeStyle=colour;c.lineWidth=width;c.stroke(p)}
    else{c.fillStyle=colour;c.fill(p)}
  }
  c.fillStyle='#536733';c.fillRect(0,0,860,4120)
  for(let i=0;i<24000;i++){
    const x=random()*860,y=random()*4120,r=4+random()*12
    oval(x+7,y,r*1.25,r,'#293729')
    oval(x,y,r,r,['#3b5532','#736d32','#43562d','#87642d','#54672c','#5e6a35'][i%6])
    oval(x-r*.4,y-r*.14,r*.48,r*.68,'#9d9c474d')
  }
  // Sheep Meadow, the Mall, Great Lawn, North Meadow
  oval(303,655,156,121,'#899348')
  oval(430,1885,135,190,'#8a934e')
  oval(333,3123,185,190,'#859142')
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4
    oval(430+93*Math.cos(a),1885+130*Math.sin(a),18,19,'#b7986e')
  }
  const water='#6887a0'
  path('M510 155 Q540 85 655 110T815 188L793 221 700 190 604 238 613 177Z',water)
  path('M94 1005 Q157 928 252 990L410 912Q520 1022 595 994L508 1094 453 1063 385 1132 300 1091 182 1202 112 1150Z',water)
  path('M72 2520 Q33 2390 118 2253 C210 2190 373 2207 451 2233 Q540 2250 639 2207 Q812 2209 799 2405 L785 2625 Q773 2777 595 2790 L272 2770 Q114 2710 72 2520Z',water)
  oval(440,1542,51,64,water)
  oval(691,3860,107,197,water)
  for(const d of [
    'M33 35Q337 240 143 473T123 950Q38 1157 166 1299T166 1710L60 2070Q180 2185 58 2360L76 2804Q224 2910 90 3160T232 3700Q435 4105 758 3642L691 3280 786 2940 824 2570 764 2097 555 1800Q454 1603 610 1234L651 882 527 657Q455 354 768 253L840 0',
    'M472 453L565 818 532 927','M74 1493L508 1439 821 1493',
    'M230 1634 Q17 2182 440 2102T536 1611Z','M126 89Q341 154 369 532L100 800'
  ])path(d,'#b39c80',12)
  for(const y of [575,1330,2110,3020])path('M0 '+y+'q200 105 478 13t400 0','#676460',15)
  const map=new T.CanvasTexture(canvas)
  map.anisotropy=8
  const geo=new T.PlaneGeometry(860,4120)
  geo.rotateX(-Math.PI/2)
  geo.translate(-260,31.12-elevation,-2838)
  root.add(new T.Mesh(geo,new T.ShaderMaterial({uniforms:{...uniforms,park:{value:map}},
    vertexShader:`
      varying vec3 world;
      varying vec2 parkUV;
      void main(){
        world=position;
        parkUV=vec2(uv.x,1.-uv.y);
        gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
      }`,
    fragmentShader:common+`
      uniform sampler2D park;
      varying vec2 parkUV;
      void main(){
        vec3 v=world-cameraPosition;
        vec3 col=texture2D(park,parkUV).rgb;
        col*=.79+.4*noise(world.xz*.032);
        gl_FragColor=vec4(haze(col,normalize(v),length(v)),1.);
      }` })))
}

function bridges(root,elevation){
  const segments=[]
  const point=(x,y,z)=>new T.Vector3(x,y-elevation,z)
  function span(x,z,u,v,count,height,truss){
    const beam=(t,h,s,k,w)=>{
      const a=point(x+t*(u-x),h,z+t*(v-z)),b=point(x+s*(u-x),k,z+s*(v-z))
      const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize())
      segments.push(new T.Matrix4().compose(a.clone().lerp(b,.5),q,new T.Vector3(w,a.distanceTo(b),w)))
    }
    beam(0,39,1,39,16)
    for(let i=1;i<count;i++)beam(i/count,0,i/count,height,17)
    for(let i=0;i<count;i++){
      const h=t=>47+(height-47)*(truss?Math.abs(2*t-1):(2*t-1)**2)
      for(let j=0;j<16;j++){
        const t=(i+j/16)/count,s=t+1/(16*count)
        const heightAt=t=>i===0?43+t*(height-43):i===count-1?height-t*(height-43):h(t)
        const y=heightAt(j/16),k=heightAt((j+1)/16)
        beam(t,y,s,k,truss?4:3)
        beam(t,42,truss?s:t,truss?k:y,truss?2:1.5)
      }
    }
  }
  span(1273,-705,2960,-623,5,107,true)
  span(1170,5569,2340,5938,3,84,false)
  span(1218,4781,2622,5401,3,102,false)
  span(1978,4234,4001,3877,3,94,false)
  span(-2102,-10641,-3986,-9345,3,184,false)
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({color:0x655763}),segments.length)
  segments.forEach((m,i)=>mesh.setMatrixAt(i,m))
  root.add(mesh)
}
