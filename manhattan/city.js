import * as T from 'three'
import {common} from './atmosphere.js'

const facade=common+`
uniform float elevation;
uniform sampler2D shade;
varying float finish;
float shadow(vec3 p){
  vec2 uv=vec2((p.z+.085*p.x+2048.5)/4096.,(p.y+.132*p.x+270.25)/832.);
  if(uv.y<0.||abs(uv.x-.5)>.5)return 1.;
  float depth=dot(texture2D(shade,uv).rg,vec2(6528.,25.5));
  return smoothstep(-6.,-1.,2200.-p.x-depth);
}
void main(){
  vec3 p=world;
  vec3 v=p-cameraPosition-vec3(0.,elevation,0.);
  float dist=length(v);
  vec3 d=v/dist;
  vec3 n=normalize(cross(dFdx(p),dFdy(p)));
  float id=floor(finish+.5);
  float seed=fract(id*.618);
  float light=shadow(p)*max(dot(n,sun),0.);
  float high=smoothstep(5.,220.,p.y);
  vec3 amber=vec3(1.,.565,.26);
  vec3 col;
  if(n.y>.6){
    float tile=hash(floor(p.xz*.39));
    col=vec3(.255,.26,.324)+tile*.05+high*.098+light*amber*1.54;
    col+=.066*(noise(p.xz*.45)-.5);
  }else{
    bool stone=id<105.||id==210.||id==211.||id==238.;
    float w=stone?1.7+.66*seed:1.28+.48*seed;
    float h=stone?3.46:3.98;
    float u=abs(n.x)>abs(n.z)?p.z:p.x;
    if(id==238.){w=4.63;h=4.73;}
    vec2 grid=vec2(u/w,p.y/h);
    vec2 cell=floor(grid);
    vec2 f=abs(fract(grid)-.5);
    float rn=hash(cell+id);
    float row=hash(vec2(cell.y,id));
    float variation=hash(vec2(cell.x,id));
    float px=clamp(dist*.00036,.012,.5);
    vec2 size=stone?vec2(.235+.11*seed,.33):vec2(.454,.39);
    if(!stone&&seed<.32)size=vec2(.486,.296);
    if(id==210.)size=vec2(.275,.37);
    vec2 pane=1.-smoothstep(size-px,size+px,f);
    float win=pane.x*pane.y;
    float stripe=smoothstep(.383-px,.455+px,f.x);
    float exposure=.58+.41*high+.19*abs(n.z);
    vec3 base=mix(vec3(.29,.22,.238),vec3(.57,.535,.52),seed);
    if(id>=210.)base=vec3(.60,.55,.509);
    if(!stone)base=mix(vec3(.132,.164,.231),vec3(.414,.467,.5),seed);
    if(id==245.)base=vec3(.225,.174,.16);
    vec3 wall=base*vec3(.73,.74,.88)*exposure+light*amber*(base+.29);
    wall*=.92+.115*stripe+.057*variation;
    vec3 reflected=reflect(d,n);
    float glint=pow(max(0.,dot(reflected,sun)),55.);
    vec3 glass=mix(vec3(.053,.084,.136),vec3(.273,.365,.476),smoothstep(-.49,.12,reflected.y));
    glass+=vec3(.475,.258,.13)*pow(max(dot(reflected,sun),0.),3.)+amber*glint;
    glass*=exposure*(.53+.23*row+.15*variation+.18*rn);
    if(stone)glass*=.63;
    if(id==245.)glass*=.73;
    float lit=step(1.015-.132*pow(row,3.)-.049*high,rn);
    glass=mix(glass,mix(vec3(1.,.641,.25),vec3(1.,.925,.706),row),lit*(.48+.48*variation));
    col=mix(wall,glass,win);
    if(!stone){
      float rail=smoothstep(.46-px,.5+px,f.y);
      col*=1.-rail*(.07+.25*seed);
      if(seed>.72)col+=stripe*.066;
      if(id==243.){
        vec2 bars=abs(fract((p.y+vec2(u,-u)*1.9)/38.)-.5);
        col*=.52+.48*smoothstep(.01,.05,min(bars.x,bars.y));
      }
    }
    if(id==210.){
      col+=vec3(.27,.128,.045)*smoothstep(180.,335.,p.y);
      if(p.y>334.)col=mix(vec3(.51,.30,.20),vec3(1.,.81,.5),.22+.65*stripe+.13*sin(p.y));
    }
    if(id==227.)col=vec3(.31,.225,.20)+.3*light;
    if(id==245.)col+=.15*amber*step(.455,abs(fract(u/8.)-.5));
    if(id==238.&&mod(p.y,60.)<7.)col*=.46;

  }
  gl_FragColor=vec4(haze(col,d,dist),1.);
}`

export async function city(root,uniforms,file='./city.bin.gz',elevation=275.12){
  const response=await fetch(new URL(file,import.meta.url))
  if(!response.ok)throw Error('Could not load skyline')
  const raw=await response.arrayBuffer()
  // Some hosts already send the asset with Content-Encoding: gzip.
  const bytes=new Uint8Array(raw)
  const buffer=bytes[0]===31&&bytes[1]===139
    ?await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():raw
  const data=new Int16Array(buffer)
  const shade=await new T.TextureLoader().loadAsync(new URL('./shade.png',import.meta.url).href)
  shade.flipY=false
  shade.magFilter=shade.minFilter=T.NearestFilter
  shade.generateMipmaps=false
  const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...uniforms,elevation:{value:elevation},shade:{value:shade}},fragmentShader:facade,
    vertexShader:`
    uniform float elevation;
    attribute float finishId;
    varying vec3 world;
    varying float finish;
    void main(){
      finish=finishId;
      world=position;
      gl_Position=projectionMatrix*viewMatrix*vec4(position-vec3(0.,elevation,0.),1.);
    }`})
  // The offline export is sorted by azimuth, so entire sectors can be skipped.
  for(let i=0;i<data.length;i+=12000){
    const count=Math.min(12000,data.length-i)/4
    const xyz=new Float32Array(3*count),finish=new Uint8Array(count)
    for(let j=0;j<count;j++){
      const k=i+j*4,scale=data[k+3]>=256?.5:.1
      finish[j]=data[k+3]
      for(let a=0;a<3;a++)xyz[3*j+a]=data[k+a]*scale
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.BufferAttribute(xyz,3))
    geo.setAttribute('finishId',new T.BufferAttribute(finish,1))
    geo.computeBoundingSphere()
    geo.boundingSphere.center.y-=elevation
    root.add(new T.Mesh(geo,mat))
  }
}
