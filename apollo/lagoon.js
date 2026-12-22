import * as T from 'three'
import {randomSource} from './models.js'

// Periodic wave slopes. Mipmaps smooth out subpixel ripples at the horizon.
function slopes(){
  const n=256,rand=randomSource(1069),waves=[]
  for(let i=0;i<30;i++){
    const x=Math.round((rand()-.5)*26),z=3+Math.floor(rand()*22)
    waves.push([x,z,rand()*6.28,1/Math.hypot(x,z)])
  }
  const pixels=new Uint8Array(n*n*4)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    let u=0,v=0
    for(const [a,b,phase,f] of waves){
      const s=f*Math.sin((a*x+b*y)*Math.PI*2/n+phase)
      u+=a*s;v+=b*s
    }
    pixels.set([128+Math.tanh(u*.19)*125,128+Math.tanh(v*.14)*125,128,255],(y*n+x)*4)
  }
  const map=new T.DataTexture(pixels,n,n)
  map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
  map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;map.needsUpdate=true
  return map
}

export function lagoon(root,sky){
  const uniforms={sky:{value:sky},waves:{value:slopes()},clock:{value:0},fire:{value:new T.Vector3()},burn:{value:0}}
  sky.wrapS=T.RepeatWrapping
  const dome=new T.Mesh(new T.SphereGeometry(1600,64,32),new T.ShaderMaterial({
    uniforms,side:T.BackSide,depthWrite:false,
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform sampler2D sky;
      varying vec3 ray;
      void main(){
        vec3 d=normalize(ray);
        vec2 uv=vec2(.54+atan(d.x,-d.z)/6.283185,.5+asin(clamp(d.y,-1.,1.))/3.141593);
        vec3 c=texture2D(sky,uv).rgb;
        c=mix(c*vec3(.57,.9,1.2),c*1.15,smoothstep(.25,.74,c.r));
        c=mix(vec3(.62,.72,.83),c,smoothstep(-.04,.115,d.y));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  }))
  dome.renderOrder=-5;root.add(dome)
  const water=new T.Mesh(new T.PlaneGeometry(2400,2400,148,148),new T.ShaderMaterial({
    uniforms,
    vertexShader:`
      varying vec3 world;
      uniform float clock;
      void main(){
        // Concentrate the tessellation along the shore.
        vec2 p=position.xy/1200.;
        p=1200.*p*abs(p);
        world=(modelMatrix*vec4(p,0.,1.)).xyz;
        world.y+=.047*sin(world.z*1.7+clock*1.6+.38*sin(world.x))+.028*sin(dot(world.xz,vec2(.84,2.3))+clock*2.2);
        // Match the range's 1:32 projection at the far shore. Keep
        // wave normals in physical coordinates, including at low angles.
        float dist=length(world.xz-cameraPosition.xz);
        float scale=mix(1.,32.,smoothstep(34.,142.,dist));
        vec3 projected=world;
        projected.y=cameraPosition.y+(world.y-cameraPosition.y)/scale;
        world.xz=cameraPosition.xz+(world.xz-cameraPosition.xz)*scale;
        gl_Position=projectionMatrix*viewMatrix*vec4(projected,1.);
      }`,
    fragmentShader:`
      varying vec3 world;
      uniform float clock,burn;uniform vec3 fire;uniform sampler2D sky,waves;
      vec2 wave(vec2 p){return texture2D(waves,p).xy*2.-1.;}
      void main(){
        vec2 p=world.xz;
        vec3 dir=normalize(world-cameraPosition);
        vec2 slope=wave(p*vec2(.048,.079)+clock*vec2(.013,.032))*.134;
        slope+=wave(p.yx*vec2(.19,.095)+clock*vec2(.049,-.012)).yx*.066;
        slope+=wave(p*.42+clock*vec2(-.06,.08))*.038;
        // Retain a larger wind chop beyond the short near-shore waves.
        slope+=wave(p*vec2(.005,.014)+clock*vec2(.006,.013))*.077;
        slope+=wave(p*vec2(.001,.0022)+clock*vec2(.003,.005))*.042;
        vec3 n=normalize(vec3(slope.x,1.,slope.y));
        vec3 r=reflect(dir,n);
        vec2 uv=vec2(.54+atan(r.x,-r.z)/6.283185,.5+asin(abs(r.y))/3.141593);
        float fresnel=pow(1.-clamp(dot(-dir,n),0.,1.),4.);
        vec3 c=mix(vec3(.012,.078,.095),texture2D(sky,uv).rgb*vec3(.23,.46,.75),.22+.61*fresnel);
        float glint=max(0.,dot(r,normalize(vec3(.294,.216,-1.))));
        c+=vec3(1.,.89,.68)*(.125*pow(glint,55.)+4.1*pow(glint,990.));
        vec3 flame=normalize(fire-world);
        float streak=pow(max(0.,dot(normalize(r.xz),normalize(flame.xz))),2200.);
        c+=vec3(1.,.33,.058)*streak*burn*exp(-abs(r.y-flame.y)*13.);
        c=mix(c,vec3(.16,.248,.33),smoothstep(230.,4600.,length(world))*.57);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  }))
  water.frustumCulled=false
  water.rotation.x=-Math.PI/2;water.position.y=-.73;root.add(water)
  return (seconds,t,rocket,eye)=>{
    dome.position.copy(eye)
    uniforms.clock.value=seconds;uniforms.fire.value.copy(rocket.position)
    uniforms.burn.value=T.MathUtils.smoothstep(t,-8.9,-2)
  }
}
