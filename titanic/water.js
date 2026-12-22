import * as T from 'three'

const common=`
uniform float lamp, sun, time, depth;
uniform vec3 origin, forward, rightDir, vertical;
varying vec3 world;
vec3 sight(vec3 dir){
  return vec3(dot(dir,rightDir),dot(dir,vertical),dot(dir,forward));
}
// Angular light distribution and backscatter from a pair of outboard lights.
float cone(vec3 ray, float distance){
  vec2 pos=ray.xy*distance;
  vec2 offset=vec2(1.92,-1.27);
  vec2 d=vec2(abs(pos.x),pos.y)-offset;
  return smoothstep(.1,1.,ray.z)*exp(-dot(d,d)/pow(.51+distance*.31,2.));
}
// The paired downlights stay fixed to the belly at 60 degrees below level.
float downLight(vec3 ray){
  return pow(max(0.,dot(ray,vec3(0.,-.8660254,.5))),6.);
}
vec3 scatter(vec3 ray,float dist){
  float g=cone(ray,8.)*.48+cone(ray,3.1)*.42+cone(ray,1.1)*.1;
  float haze=1.-exp(-dist*.091);
  vec3 blue=vec3(.001,.006,.014)+vec3(.003,.041,.075)*smoothstep(-.51,.71,ray.y);
  blue+=lamp*(vec3(.001,.092,.142)*pow(max(0.,ray.z),2.)+vec3(.065,.194,.205)*g);
  blue+=lamp*vec3(.012,.067,.094)*downLight(ray);
  // Work lights project in vehicle coordinates, independently of head rotation.
  vec2 beam=vec2(abs(ray.x),ray.y)/max(.2,ray.z)-vec2(.94,-.412);
  float width=.035+.18*length(beam);
  float angle=abs(dot(beam,vec2(.36,.91)))/width;
  float shaft=exp(-angle*angle-2.1*length(beam))*smoothstep(.1,.55,ray.z);
  return blue*haze+lamp*vec3(.5,1.,1.23)*shaft*smoothstep(1.,7.,dist);
}
`
const rockVertex=`
attribute vec3 tint;
attribute float kind;
varying vec3 world,N,paint;
varying vec2 st;
varying float surface;
void main(){
  world=(modelMatrix*vec4(position,1.)).xyz;
  paint=tint;
  N=mat3(modelMatrix)*normal;
  st=uv; surface=kind;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}
`
const rockFragment=common+`
uniform sampler2D oxide, rivet;
varying vec3 N,paint;
varying vec2 st;
varying float surface;
void main(){
  vec3 delta=world-cameraPosition;
  float dist=length(delta);
  vec3 ray=sight(normalize(delta));
  bool soil=surface>2.5,deck=surface>1.5&&!soil;
  vec3 n=normalize(N);
  if(dot(n,delta)>0.)n=-n;
  vec3 tex=texture2D(oxide,st/(soil?6.:3.8)).rgb;
  vec3 plate=texture2D(rivet,st/9.6).rgb;
  vec3 fine=texture2D(oxide,st/.91).rgb;
  vec3 map=surface>.5&&surface<1.5?plate:tex;
  vec3 T=abs(n.y)>.94?vec3(1,0,0):normalize(cross(n,vec3(0,1,0)));
  vec3 B=cross(T,n);
  vec2 bump=(map.rg-.5)*1.75+(fine.rg-.5)*.64;
  vec3 m=normalize(n+(bump.x*T+bump.y*B)*(soil?.53:1.));
  float patina=map.b+.59*(tex.b-.54)+.27*(fine.b-.51);
  float weather=clamp(.5+1.03*(patina-.52),.04,1.);
  vec3 base=mix(paint*vec3(.61,.54,.5),mix(paint,vec3(.93,.83,.61),.14),weather);
  float grain=clamp(.93+1.05*(patina-.5),.1,1.53);
  if(soil){
    grain=.64+(tex.b-.5)*.33+(fine.b-.5)*.55+.08*sin(11.*world.x+sin(world.z*1.55)+5.*plate.b);
    float bow=length(vec2(min(0.,world.x)+max(0.,world.x-133.),world.z));
    float stern=length(vec2(min(0.,world.x-642.)+max(0.,world.x-714.),world.z-68.));
    float clearance=min(bow-min(14.,max(.3,world.x*.25)),stern-mix(2.,14.,smoothstep(645.,670.,world.x)));
    grain*=.39+.61*smoothstep(-3.,6.,clearance);
  }
  if(deck)grain*=.7+.3*smoothstep(.0,.053,abs(fract(st.y*5.)-.5));
  vec3 L=normalize(origin+rightDir*sign(dot(world-origin,rightDir))*2.-vertical*1.3-world);
  float lambert=max(0.,dot(m,L));
  float spec=pow(lambert,16.)*.066;
  vec3 lampRay=sight(normalize(world-origin));
  float spread=pow(max(0.,lampRay.z),10.)+.58*cone(lampRay,length(world-origin));
  spread+=1.25*downLight(lampRay);
  float flux=lamp*spread*1.62/(1.+.00112*dist*dist);
  vec3 albedo=base*grain*vec3(1.63,1.,.77);
  vec3 lit=flux*(albedo*(.24+.81*lambert)+spec)*exp(-dist*vec3(.038,.014,.008));
  lit+=albedo*vec3(.03,.13,.21)*(.42+.56*max(0.,m.y))*exp(-dist*.034);
  if(!soil)lit*=.17+.83*smoothstep(-1.,5.,world.y+2.35);
  lit=lit/(.79+lit*.52);
  vec3 water=scatter(ray,dist);
  float fog=soil?smoothstep(22.,45.,dist):smoothstep(37.,78.,dist);
  water=mix(water,scatter(ray,180.),fog);
  lit*=1.-fog;
  gl_FragColor=vec4(water*(.22+.78*smoothstep(3.,58.,dist))+lit,1.);
}
`
const skyFragment=common+`
uniform sampler2D swell;
float waterline(vec2 p){
  vec2 wave=vec2(.013,.005)*time;
  return texture2D(swell,p+wave).r*.56+
    texture2D(swell,p*2.6-wave*1.3).r*.28+
    texture2D(swell,p*6.8+wave.yx).r*.11+
    texture2D(swell,p*15.1-wave.yx).r*.05;
}
void main(){
  vec3 dir=normalize(world-cameraPosition),ray=sight(dir);
  vec3 col=scatter(ray,180.);
  if(sun>.001){
    // Look up through a moving wave field. Outside Snell's window the
    // underside reflects the much darker water below the vehicle.
    vec2 p=dir.xz*vec2(.036,.074)/max(.13,dir.y+.075);
    p*=1.+.004*min(depth,60.);
    float h=waterline(p);
    vec2 tilt=vec2(waterline(p+vec2(.00064,0.)),waterline(p+vec2(0.,.00064)))-h;
    vec3 normal=normalize(vec3(tilt.x*2.,1.,tilt.y*3.1));
    float incidence=dot(dir,normal);
    float windowLight=smoothstep(.65,.71,incidence);
    float caustic=pow(max(.0,dot(reflect(dir,normal),normalize(vec3(.61,-.73,.3)))),23.);
    vec3 surface=mix(vec3(.003,.086,.16),vec3(.016,.44,.61),smoothstep(-.65,1.,dir.y));
    vec2 uv=vec2(ray.x/(1.7-dir.y),.16*ray.z);
    float shaft=waterline(uv*vec2(.16,.012));
    surface+=vec3(.17,.41,.43)*(shaft-.1)*smoothstep(-.66,.61,dir.y);
    surface+=exp(-depth*.033)*(
      vec3(.53,.57,.48)*windowLight*(.6+.7*h)+
      vec3(.52,.58,.62)*caustic+
      vec3(.05,.21,.25)*(h-.46)*smoothstep(-.09,.5,dir.y));
    col=mix(col,surface,sun);
  }
  gl_FragColor=vec4(col,1.);
}
`
const snowVertex=`
uniform float time, pixels;
uniform vec3 origin;
attribute float seed;
varying vec3 world;
varying float shine;
void main(){
  vec3 pos=position;
  pos.x+=time*.085+sin(time*.24+seed*21.)*.15;
  pos.y+=origin.y-min(origin.y,60.)*.86-max(0.,origin.y-60.)*.009;
  pos.y-=time*(.026+.05*seed);
  vec3 drift=mod(pos-origin+17.,34.)-17.;
  world=origin+drift;
  float d=length(drift);
  shine=(1.-smoothstep(3.,17.,d))*smoothstep(.1,.7,d)*(.18+.82*seed*seed);
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  gl_PointSize=clamp(pixels*(.014+.031*pow(seed,4.))/max(.5,d),1.15,16.);
}
`
const snowFragment=common+`
varying float shine;
void main(){
  vec3 offset=world-origin;
  if(dot(offset,forward)<1.24&&abs(dot(offset,vertical))<1.2)discard;
  vec3 ray=sight(normalize(offset));
  float k=cone(ray,length(offset))+.45*downLight(ray);
  float a=shine*(.48+lamp*1.76*k+.53*sun)*pow(1.-smoothstep(0.,.51,length(gl_PointCoord-.5)),1.43);
  gl_FragColor=vec4(.76,.93,1.,a);
}
`
export function water(root){
  function texture(url){
    const t=new T.TextureLoader().load(url)
    t.wrapS=t.wrapT=T.RepeatWrapping;t.flipY=false;t.anisotropy=1
    return {value:t}
  }
  const waves=new T.DataTexture(Uint8Array.from({length:128*128},()=>256*Math.random()),128,128,T.RedFormat)
  waves.wrapS=waves.wrapT=T.RepeatWrapping
  waves.minFilter=waves.magFilter=T.LinearFilter;waves.needsUpdate=true
  const uniforms={
    swell:{value:waves},
    oxide:texture(new URL('./oxide.webp',import.meta.url)),
    rivet:texture(new URL('./rivet.webp',import.meta.url)),
    time:{value:0},depth:{value:3800},sun:{value:0},lamp:{value:1},pixels:{value:1000},
    origin:{value:new T.Vector3()},forward:{value:new T.Vector3()},
    vertical:{value:new T.Vector3()},rightDir:{value:new T.Vector3()}
  }
  const program=(vertexShader,fragmentShader,params)=>new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,...params})
  const material=program(rockVertex,rockFragment,{side:T.DoubleSide})
  const ocean=new T.Mesh(new T.SphereGeometry(131,28,18),program(`
    varying vec3 world;
    void main(){
      world=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,skyFragment,{side:T.BackSide,depthWrite:false}))
  ocean.renderOrder=5
  const particles=new T.BufferGeometry(),n=17500
  particles.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:n*3},()=>Math.random()*34),3))
  particles.setAttribute('seed',new T.Float32BufferAttribute(Array.from({length:n},Math.random),1))
  const snow=new T.Points(particles,program(snowVertex,snowFragment,{transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
  snow.frustumCulled=false
  root.add(ocean,snow)
  function update(eye,q,t,light,renderer){
    ocean.position.copy(eye)
    uniforms.origin.value.copy(eye)
    uniforms.forward.value.set(0,0,-1).applyQuaternion(q)
    uniforms.vertical.value.set(0,1,0).applyQuaternion(q)
    uniforms.rightDir.value.set(1,0,0).applyQuaternion(q)
    uniforms.depth.value=3800-eye.y
    uniforms.sun.value=Math.exp(-uniforms.depth.value*.009)
    uniforms.time.value=t
    uniforms.pixels.value=renderer.domElement.height
    uniforms.lamp.value=light
  }
  return {material,update,ready:()=>!!(uniforms.rivet.value.image&&uniforms.oxide.value.image)}
}
