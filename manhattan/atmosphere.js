// Shader colours are authored in display space. y is height above sea level.
import * as T from 'three'

export const common=`
varying vec3 world;
uniform sampler2D noiseMap;
const vec3 sun=vec3(-.988,.130,.084);
float hash(vec2 p){
  vec3 a=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
  a+=dot(a,a.yzx+19.19);
  return fract((a.x+a.y)*a.z);
}
float noise(vec2 p){return texture2D(noiseMap,p/256.).r;}
vec3 horizon(vec3 dir){
  float west=pow(max(dot(dir,sun),0.),3.);
  return mix(vec3(1.,.762,.63),vec3(1.,.89,.57),west);
}
vec3 haze(vec3 rgb,vec3 dir,float dist){
  float glow=pow(max(dot(sun,dir),0.),6.);
  vec3 fog=mix(vec3(.66,.59,.635),horizon(dir),smoothstep(2000.,14500.,dist));
  fog=mix(fog,vec3(1.,.711,.426),glow*.84);
  return mix(rgb,fog,1.-exp(-dist*(.000176+.00022*glow)));
}
`

export function atmosphere(root,waterDepth=275){
  let seed=6471
  const data=Uint8Array.from({length:256*256},()=>{
    seed=Math.imul(seed,1664525)+1013904223|0
    return seed>>>24
  })
  const noiseMap=new T.DataTexture(data,256,256,T.RedFormat)
  noiseMap.wrapS=noiseMap.wrapT=T.RepeatWrapping
  noiseMap.magFilter=T.LinearFilter
  noiseMap.minFilter=T.LinearMipmapLinearFilter
  noiseMap.generateMipmaps=true
  noiseMap.needsUpdate=true
  const uniforms={waterDepth:{value:waterDepth},noiseMap:{value:noiseMap},time:{value:0}}
  const material=new T.ShaderMaterial({uniforms,side:T.BackSide,depthWrite:false,
    vertexShader:`
    varying vec3 world;
    void main(){
      world=position;
      gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
      gl_Position.z=gl_Position.w;
    }`,
    fragmentShader:common+`
    uniform float time,waterDepth;
    float cloud(vec2 p){
      return noise(p)*.41+noise(p*2.08)*.255+noise(p*4.14)*.165+
             noise(p*8.15)*.094+noise(p*16.3)*.05+noise(p*32.7)*.026;
    }
    void main(){
      vec3 d=normalize(world);
      float a=length(d-sun);
      float h=max(d.y,0.);
      vec3 sky=mix(horizon(d),vec3(.532,.595,.753),smoothstep(.0,.39,pow(h,.86)));
      sky=mix(sky,vec3(.119,.255,.469),smoothstep(.18,.97,h));
      sky+=vec3(.25,.083,.012)*exp(-a*2.);
      vec2 p=d.xz/(h+.035)*vec2(1.5,2.8)+vec2(18.7,5.1);
      float c=cloud(p);
      float edge=cloud(p+sun.xz*.16);
      vec3 tint=mix(vec3(1.,.742,.62),vec3(.46,.424,.546),smoothstep(.41,.78,edge+h*.17));
      tint+=vec3(.39,.21,.09)*exp(-a*2.5);
      sky=mix(sky,tint,smoothstep(.495,.68,c)*smoothstep(.005,.1,h)*.88);
      sky+=vec3(1.,.57,.23)*(.24*exp(-a*6.)+.39*exp(-a*36.));
      sky=mix(sky,vec3(1.,1.,.97),1.-smoothstep(.010,.011,a));
      if(d.y<0.){
        // Water plane extends past the islands to the misty horizon.
        vec2 q=d.xz*(-waterDepth/d.y);
        float ripples=noise(q*.075+time*.22)*.67+noise(q*.029-time*.15)*.33;
        vec3 water=mix(vec3(.24,.365,.5),vec3(.92,.679,.557),exp(d.y*12.));
        water+=vec3(1.,.65,.25)*pow(max(dot(normalize(d.xz),normalize(sun.xz)),0.),180.)*ripples;
        vec3 sea=haze(water+(ripples-.5)*.19,d,length(q));
        sky=mix(sky,sea,smoothstep(0.,.021,-d.y));
      }
      gl_FragColor=vec4(sky+(hash(gl_FragCoord.xy)-.5)/255.,1.);
    }`})
  const sky=new T.Mesh(new T.BoxGeometry(2,2,2),material)
  sky.frustumCulled=false
  sky.renderOrder=5
  root.add(sky)
  return uniforms
}
