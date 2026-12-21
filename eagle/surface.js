import * as T from 'three'
import {degree,end,dustStrength} from './flight.js'

// A radial grid reallocates vertices towards the observer as altitude falls.
// Render at reduced scale beyond the cabin to retain depth precision in XR.
const footing=`
float crater(vec2 p,float r){
  float d=length(p)/r;
  return r*(.063*exp(-pow(abs(d-1.)*5.,2.))-.27*pow(max(0.,1.-d*d),1.5));
}

float site(vec2 p){
  float m=.16*sin(p.x*.23)*sin(p.y*.15)+.05*sin(p.x*1.8+p.y)*sin(p.y*1.21);
  m+=crater(p-vec2(-35.,475.),92.)+crater(p-vec2(-7.,58.),15.);
  m+=crater(p-vec2(23.,-26.),5.)+crater(p-vec2(-6.,-12.),1.7);
  return m*smoothstep(3.,8.,length(p));
}`
const vertexShader=`
uniform sampler2D orbit, approach, relief;
uniform vec2 center;
uniform float altitude, scale, travel;
varying vec2 uvMoon, local;
varying vec3 world;
const float R=1737400., rad=57.2957795;
vec2 globe(vec2 ll){return vec2(ll.x/360.,.5-ll.y/60.);}
float ground(vec2 ll){
  float a=textureLod(orbit,globe(ll),0.).r*20400.-10000.;
  vec2 uv=(ll-vec2(21.,3.))/vec2(22.,-5.);
  vec2 d=min(uv,1.-uv)*vec2(22.,5.);
  return mix(a,textureLod(approach,clamp(uv,0.,1.),0.).r*6120.-4000.,smoothstep(0.,.5,min(d.x,d.y)));
}
${footing}
float detail(vec2 p,float size){
  return (textureLod(relief,p/size,0.).r*255.-128.)*size/6144.;
}
void main(){
  float h=altitude+4.9;
  float endDist=sqrt(2.*R*(h+5500.))*1.21;
  float dist=h*.16*(exp(position.z*log(1.+endDist/(h*.16)))-1.);
  vec2 offset=position.xy*dist;
  // x north, z east
  float y=sqrt(max(0.,R*R-dist*dist));
  float lat=radians(center.y);
  vec2 ll=center+vec2(atan(offset.y,y*cos(lat)-offset.x*sin(lat))*rad,
    asin((y*sin(lat)+offset.x*cos(lat))/R)*rad-center.y);
  ll=mix(center+offset.yx*(rad/R),ll,smoothstep(24000.,60000.,dist));
  uvMoon=globe(ll);
  local=offset+vec2(.0192*travel,travel);
  float base=ground(ll);
  float datum=mix(-1932.,0.,smoothstep(20000.,90000.,h));
  float el=base-mix(ground(center),datum,smoothstep(7000.,14000.,h));
  float nearSite=1.-smoothstep(500.,2500.,length(local));
  if(nearSite>0.){
    float m=site(local)+smoothstep(45.,230.,length(local))*.24*detail(local,240.);
    el=mix(el,m,nearSite);
  }
  world=vec3(offset.x,el-h-dist*dist/(R+y),offset.y);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(world*scale,1.);
}`
const fragmentShader=`
uniform sampler2D relief,orbit;
uniform vec3 sun;
uniform float altitude;
varying vec2 uvMoon,local;
varying vec3 world;
${footing}
vec2 slope(vec2 pos,float size){
  return (texture2D(relief,pos/size).gb-.502)*1.82;
}
void main(){
  vec3 n=normalize(cross(dFdx(world),dFdy(world)));
  if(n.y<0.)n=-n;
  vec2 p=local;
  if(length(p)<60.){
    vec2 d=vec2(.22,0.);
    vec3 localNormal=normalize(vec3(site(p-d)-site(p+d),.44,site(p-d.yx)-site(p+d.yx)));
    n=normalize(mix(localNormal,n,smoothstep(42.,60.,length(p))));
  }
  vec2 grad=slope(p,117000.)*.77+slope(p.yx,25371.).yx*.67+
    slope(p,3871.)*.6+slope(p.yx,577.).yx*.53+
    slope(p,89.)*.52+slope(p,13.)*.57+slope(p,1.91)*.61;
  grad*=mix(.44,1.,smoothstep(80.,1200.,length(world)));
  n=normalize(n-vec3(grad.x,0.,grad.y));
  vec3 radial=normalize(world+vec3(0.,1737400.+altitude,0.));
  float sunrise=smoothstep(-.09,.04,dot(radial,sun));
  float light=dot(n,sun);
  float color=texture2D(orbit,uvMoon).g;
  float value=(.278+color*.45)*(.055+sunrise*(.105+
    1.09*pow(max(0.,light),.32)))*(1.-.33*length(grad));
  // Low eastern sunlight casts the LM's shadow to the west.
  vec2 q=vec2(world.x,world.z+4.8*(altitude+3.4));
  float shadow=min(max(abs(q.x)/2.12,abs(q.y-5.)/6.5),max(abs(q.x)/1.68,abs(q.y+5.2)/7.8));
  shadow=min(shadow,max(abs(q.x)/.095,abs(q.y+13.)/4.));
  shadow=min(shadow,length((q+vec2(0.,17.))/vec2(.49,1.12)));
  shadow=min(shadow,max(abs(abs(q.x)-2.2-.28*(q.y-10.))/.087,abs(q.y-9.)/6.));
  value*=1.-.78*(1.-smoothstep(.91,1.1,shadow))*(1.-smoothstep(6.,40.,altitude));
  gl_FragColor=vec4(value*vec3(1.019,1.,.98),1.);
}`
// Two low sheets approximate grains ejected at different speeds in vacuum.
// They occupy real space under the descent engine. Cabin walls, ladder,
// window frames and rocks occlude them through the normal depth buffer.
function exhaustDust(parent){
  const time={value:0},strength={value:0},offset={value:new T.Vector2()}
  const geometry=new T.RingGeometry(.5,120,192,100)
  const sheets=[32,53].map((speed,i)=>{
    const material=new T.ShaderMaterial({
      transparent:true,depthTest:true,depthWrite:false,side:T.DoubleSide,
      uniforms:{time,strength,offset,speed:{value:speed}},
      vertexShader:`
        uniform float speed;
        uniform vec2 offset;
        varying vec2 radial;
        ${footing}
        void main(){
          radial=position.xy;
          float r=length(radial);
          float age=r/speed;
          // Approximately 3 degrees above horizontal, lunar gravity 1.62 m/s².
          float lift=max(0.,.051*r-.81*age*age);
          vec2 at=radial+offset;
          float y=min(1.6,site(at)+lift+.035);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(at.x,y,at.y,1.);
        }`,
      fragmentShader:`
        uniform float time,strength,speed;
        varying vec2 radial;
        float hash(vec2 p){
          vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
          p3+=dot(p3,p3.yzx+33.33);
          return fract((p3.x+p3.y)*p3.z);
        }
        // Angular samples wrap at one revolution. Long radial wavelengths
        // give coherent streamers, short ones give a moving granular front.
        float band(float angle,float phase,float count){
          vec2 uv=vec2(angle*count,phase);
          vec2 f=fract(uv);
          f=f*f*(3.-2.*f);
          vec2 a=floor(uv),b=vec2(mod(a.x+1.,count),a.y+1.);
          return mix(mix(hash(a),hash(vec2(b.x,a.y)),f.x),
                     mix(hash(vec2(a.x,b.y)),hash(b),f.x),f.y);
        }
        void main(){
          float r=length(radial);
          float angle=fract(atan(radial.y,radial.x)/6.2831853+.5);
          float phase=r-speed*time;
          float broad=band(angle,phase*.047,63.);
          float fine=band(angle,phase*.12,417.);
          float spray=band(angle,phase*.26,1093.);
          float density=.14+.32*broad+.31*fine*fine+.17*spray*spray;
          float plume=smoothstep(1.,5.,r)*(1.-smoothstep(18.,min(117.,.063*speed*speed),r));
          float alpha=.72*strength*density*plume;
          gl_FragColor=vec4(vec3(.68,.67,.65),alpha);
        }`
    })
    material.forceSinglePass=true
    const mesh=new T.Mesh(geometry,material)
    mesh.frustumCulled=false
    mesh.renderOrder=i+1
    parent.add(mesh)
    return mesh
  })
  return f=>{
    strength.value=dustStrength(f)
    time.value=f.t-end
    // Parent origin is the commander's eye. Move the source along with
    // Eagle while the terrain and its irregularities stay in site coordinates.
    offset.value.set(.4+.0192*f.distance,.95+f.distance)
    for(const sheet of sheets){
      sheet.visible=strength.value>0
      sheet.position.set(-.0192*f.distance,-4.9-f.alt,-f.distance)
    }
  }
}

export function surface(parent){
  const dust=exhaustDust(parent)
  const loader=new T.TextureLoader()
  const uniforms={}
  for(const name of ['orbit','relief','approach']){
    const tex=loader.load(new URL(name+'.png',import.meta.url).href)
    tex.flipY=false
    if(name!=='approach')tex.wrapS=T.RepeatWrapping
    if(name==='relief')tex.wrapT=T.RepeatWrapping
    uniforms[name]={value:tex}
  }
  const sun=new T.Vector3(),center=new T.Vector2()
  Object.assign(uniforms,{altitude:{value:0},travel:{value:0},scale:{value:1},center:{value:center},sun:{value:sun}})
  const rings=160,sectors=256,verts=[],indices=[]
  for(let j=0;j<=rings;j++)for(let i=0;i<sectors;i++){
    const angle=2*Math.PI*i/sectors
    verts.push(Math.cos(angle),Math.sin(angle),j/rings)
    const a=j*sectors+i,b=j*sectors+(i+1)%sectors
    if(j)indices.push(a-sectors,b,b-sectors,a-sectors,a,b)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  geometry.setIndex(indices)
  const ground=new T.Mesh(geometry,new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,side:T.DoubleSide}))
  ground.frustumCulled=false
  parent.add(ground)
  const stone=new T.DodecahedronGeometry(1,0)
  const rocks=new T.InstancedMesh(stone,new T.MeshStandardMaterial({color:0x534f4d,flatShading:true}),1500)
  rocks.material.onBeforeCompile=shader=>{
    shader.vertexShader=footing+'\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ntransformed.y+=site(instanceMatrix[3].xz)/length(instanceMatrix[1].xyz);')
  }
  const dummy=new T.Object3D()
  let seed=819
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  for(let i=0;i<rocks.count;i++){
    const r=.013+.175*rand()**7, a=rand()*Math.PI*2,d=3+38*rand()
    dummy.position.set(d*Math.cos(a),-.004,d*Math.sin(a))
    dummy.rotation.set(0,a,0)
    dummy.scale.set(r,r*.61,r*.84);dummy.updateMatrix()
    rocks.setMatrixAt(i,dummy.matrix)
  }
  parent.add(rocks)
  const shadows=new T.InstancedMesh(new T.CircleGeometry(1,8),
    new T.MeshBasicMaterial({color:0x151414,transparent:true,opacity:.68,depthWrite:false}),rocks.count)
  shadows.material.onBeforeCompile=shader=>{
    shader.vertexShader=footing+'\n'+shader.vertexShader.replace('#include <project_vertex>',`
      vec4 center=instanceMatrix*vec4(transformed,1.);
      center.y=site(center.xz)+.012;
      gl_Position=projectionMatrix*modelViewMatrix*center;`)
  }
  for(let i=0;i<rocks.count;i++){
    rocks.getMatrixAt(i,dummy.matrix)
    dummy.matrix.decompose(dummy.position,dummy.quaternion,dummy.scale)
    dummy.position.z-=dummy.scale.x*1.33
    dummy.rotation.set(-Math.PI/2,0,0)
    dummy.scale.set(dummy.scale.x,1.93*dummy.scale.x,1)
    dummy.updateMatrix()
    shadows.setMatrixAt(i,dummy.matrix)
  }
  parent.add(shadows)
  return f=>{
    const az=(101-f.lon)*degree
    sun.set(.025,Math.cos(az),Math.sin(az)).normalize()
    center.set(f.lon,f.lat)
    uniforms.altitude.value=f.alt
    uniforms.scale.value=Math.min(1,1050/(f.alt+10))
    uniforms.travel.value=f.distance
    dust(f)
    rocks.visible=f.distance<175
    rocks.position.set(-.0192*f.distance,-4.9-f.alt,-f.distance)
    shadows.visible=rocks.visible
    shadows.position.copy(rocks.position)
  }
}
