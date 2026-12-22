import * as T from 'three'

export function view(root,sky){
  // Project the spectator backdrop through a calibrated telephoto camera.
  // The 111 m vehicle spans about 135 pixels on the original 1672 px frame.
  const shore=new T.TextureLoader().load(new URL('./shore.png',import.meta.url).href)
  const uniforms={shore:{value:shore},sky:{value:sky},time:{value:0},light:{value:0}}
  const frame=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms,depthWrite:false,depthTest:false,
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.)*mat3(viewMatrix);
        gl_Position=vec4(position.xy,1.,1.);
      }`,
    fragmentShader:`
      varying vec3 ray;
      uniform sampler2D shore,sky;
      uniform float time,light;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.54);}
      void main(){
        vec3 d=normalize(ray);
        vec2 p=vec2(847.,592.)+5900.*vec2(d.x,-d.y)/max(.001,-d.z);
        vec2 uv=vec2(p.x/1672.,1.-p.y/941.);
        vec3 color=texture2D(shore,uv).rgb;
        // Highlights flicker across wind-driven ripples beyond the spectators.
        if(p.y>595.&&p.y<810.){
          float water=smoothstep(.01,.09,color.b-color.r);
          vec2 cell=p/vec2(3.,1.3);
          float n=hash(floor(cell));
          float flash=pow(max(0.,sin(4.*time+54.*n)),12.);
          float shine=flash*smoothstep(.94,1.,n)*smoothstep(.28,.72,color.g);
          color+=water*(shine+.027*sin(3.*time+12.*n));
          float x=(p.x-847.)/(12.+.22*(p.y-595.));
          color+=vec3(1.,.48,.11)*water*light*exp(-x*x)*(.15+flash)*(.4+n);
        }
        float blend=1.-smoothstep(0.,100.,p.y);
        vec2 st=vec2(.59+atan(d.x,-d.z)*.15915,.5+asin(d.y)*.31831);
        vec3 high=pow(texture2D(sky,st).rgb,vec3(.4545));
        vec3 blue=mix(vec3(.28,.435,.68),vec3(.08,.22,.445),smoothstep(.1,1.,d.y));
        blue=mix(blue,high,.62*smoothstep(.15,.44,d.y));
        blue+=(hash(gl_FragCoord.xy)-.5)*.019;
        gl_FragColor=vec4(mix(color,blue,blend),1.);
      }`
  }))
  frame.frustumCulled=false;frame.renderOrder=-10;root.add(frame)
  let zoom=1,dx=0,dy=0
  const limit=T.MathUtils.clamp
  return {
    frame,
    reset(){dx=dy=0;zoom=1},
    pan(x,y){dx-=x;dy+=y},
    update(camera,rocket,t,s,magnify,dt){
      uniforms.time.value=s
      uniforms.light.value=limit((t+8)/7,0,1)*limit(1-(t-8)/11,0,1)
      zoom=T.MathUtils.damp(zoom,magnify?3:1,7,dt)
      const a=camera.aspect
      const height=Math.min(932,1660/a)/zoom,width=a*height
      // Track the flight without rotating the headset in VR.
      const pitch=Math.atan2(rocket.y+54-1.65,Math.hypot(rocket.x,rocket.z))
      const yaw=Math.atan2(rocket.x,-rocket.z)
      const follow=T.MathUtils.smoothstep(t,5,14)
      const baseY=T.MathUtils.lerp(Math.max(470,592-height*.32),a<.9?545:501,(zoom-1)/2)
      const offset=(592-baseY)/5900
      const x=T.MathUtils.lerp(-11/5900/zoom,yaw,follow)
      const y=offset+follow*(pitch-.0156)
      const fade=1-T.MathUtils.smoothstep(t,4,15)
      dx=limit(dx,-(847-width/2)/5900-x,(825-width/2)/5900-x)*fade
      dy=limit(dy,(height/2-349)/5900-y,.095-y)*fade
      camera.rotation.set(y+dy,-x-dx,0,'YXZ')
      camera.fov=T.MathUtils.radToDeg(2*Math.atan(height/11800))
      camera.updateProjectionMatrix()
    }
  }
}
