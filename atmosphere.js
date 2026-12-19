import * as T from 'three'

export function atmosphere(root,night,horizon){
  const clock={value:0}
  const uniforms={clock,low:{value:new T.Color(horizon)}}
  const vertexShader=`
    varying vec3 pos;
    void main(){
      pos=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
    }`
  function surface(shape,fragment,opaque=true){
    const material=new T.ShaderMaterial({uniforms,vertexShader,side:T.DoubleSide,
      defines:night?{NIGHT:1}:{},depthWrite:opaque,fragmentShader:`
      varying vec3 pos;
      uniform float clock;
      uniform vec3 low;
      float hash(vec2 p){
        vec3 p3=fract(vec3(p.xyx)*.1031);
        p3+=dot(p3,p3.yzx+33.33);
        return fract((p3.x+p3.y)*p3.z);
      }
      float noise(vec2 p){
        vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      void main(){
        vec3 d=normalize(pos-cameraPosition);
        #ifdef NIGHT
          vec3 sun=normalize(vec3(-.30,.34,-1.));
        #else
          vec3 sun=normalize(vec3(-.30,.17,-1.));
        #endif
        vec3 color;
        ${fragment}
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`})
    const mesh=new T.Mesh(shape,material);root.add(mesh);return mesh
  }
  const sky=surface(new T.SphereGeometry(120,48,32),`
    float h=max(0.,d.y), r=length(d-sun);
    #ifdef NIGHT
      color=mix(low,vec3(.019,.052,.16),smoothstep(.0,.22,h));
      color=mix(color,vec3(.003,.006,.041),smoothstep(.18,.7,h));
      float a=d.x*3.+d.z+clock*.035;
      float band=h-.46-.095*sin(2.6*a)-.035*cos(6.*a);
      float silk=noise(vec2(55.*a,clock*.14))*.43+noise(vec2(12.*a,clock*.09))*.57;
      float glow=smoothstep(-.06,.035,band)*exp(-6.*abs(band))*silk;
      color+=mix(vec3(.02,.91,.56),vec3(.36,.13,.82),smoothstep(.0,.24,band))*glow;
      color+=vec3(.42,.69,1.)*.19*exp(-10.*r);
      color=mix(color,vec3(.97,1.,.92),1.-smoothstep(.036,.038,r));
    #else
      color=mix(low,vec3(.94,.215,.23),smoothstep(.01,.34,h));
      color=mix(color,vec3(.095,.062,.29),smoothstep(.18,.76,h));
      vec2 uv=d.xz/max(.045,h)*vec2(1.,4.)+clock*.007;
      float n=noise(uv)*.65+noise(uv*2.9)*.24+noise(uv*8.)*.11;
      color=mix(color,vec3(1.,.62,.46),smoothstep(.54,.78,n)*smoothstep(.04,.15,h)*.64);
      color+=vec3(1.,.52,.09)*.65*exp(-5.*r)+vec3(1.,.7,.24)*.58*exp(-21.*abs(r-.072));
      color=mix(color,vec3(1.,.98,.78),1.-smoothstep(.071,.073,r));
    #endif
  `,false)
  sky.renderOrder=-10
  const water=surface(new T.PlaneGeometry(180,180),`
    vec2 uv=pos.xz*vec2(.9,7.);
    float t=clock*.6;
    float n=noise(uv+vec2(t,t))*.66+noise(uv*2.3-vec2(t,1.5*t))*.34;
    float f=pow(1.-abs(d.y),4.);
    float streak=abs(normalize(d.xz).x-normalize(sun.xz).x+(n-.5)*.45);
    float sparkle=(1.-smoothstep(.0,.16,streak))*smoothstep(.32,.68,n)*max(0.,-d.z);
    #ifdef NIGHT
      color=mix(vec3(.004,.026,.064),vec3(.05,.18,.28),f*(n+.3));
      color+=vec3(.49,.86,1.)*sparkle;
    #else
      color=mix(vec3(.008,.105,.15),vec3(.47,.21,.28),f);
      color+=vec3(.3,.12,.11)*(n-.35)+vec3(1.4,.73,.21)*sparkle;
    #endif
    color=mix(color,low,smoothstep(32.,72.,length(pos.xz)));
  `)
  water.rotation.x=-Math.PI/2;water.position.y=-1.05
  return seconds=>clock.value=seconds
}
