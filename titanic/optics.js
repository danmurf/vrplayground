import * as T from 'three'

// Subtle contact shadows on small fittings and overlaps. This pass is skipped
// for XR, where each eye renders directly into the headset framebuffer.
export function optics(low){
  const target=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1),samples:low?0:2})
  const stage=new T.Scene(), flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const size=new T.Vector2()
  const uniforms={image:{value:target.texture},distanceMap:{value:target.depthTexture},size:{value:size},
    near:{value:.1},far:{value:160},light:{value:1}}
  stage.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms,
    vertexShader:`
      varying vec2 coord;
      void main(){ coord=uv;gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader:`
      varying vec2 coord;
      uniform vec2 size;
      uniform sampler2D image,distanceMap;
      uniform float near,far,light;
      float depthAt(vec2 p){
        float z=texture2D(distanceMap,p).x;
        return near*far/(far-z*(far-near));
      }
      void main(){
        vec2 p=coord-.5;
        float d=depthAt(coord);
        vec3 color=texture2D(image,coord).rgb;
        float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        if(d<51.){
          float shade=0.;
          vec2 stepDir=vec2(cos(noise*6.28),sin(noise*6.28));
          float radius=clamp(.81/d,.004,.055);
          for(int i=1;i<=14;i++){
            float t=float(i)/14.;
            vec2 delta=stepDir*t*radius*vec2(size.y/size.x,1.);
            float dz=d-depthAt(coord+delta);
            float f=dz/(t*radius*d);
            shade+=smoothstep(.12,1.9,f)*(1.-smoothstep(.32,2.5,dz));
            stepDir=mat2(-.737,.676,-.676,-.737)*stepDir;
          }
          color*=exp(-shade*.165*(1.-smoothstep(28.,51.,d)));
        }
        // Side-mounted work lights in the near water column.
        vec2 beam=vec2(abs(p.x),p.y)-vec2(.55,-.34);
        float width=.018+.18*length(beam);
        float a=abs(dot(beam,vec2(.57,.82)))/width;
        float cone=exp(-a*a)*exp(-3.8*length(beam));
        color+=light*vec3(.51,1.1,1.33)*cone*smoothstep(1.,14.,d);
        color*=1.-.52*smoothstep(.18,.64,length(p));
        color+=.023*(noise-.5);
        gl_FragColor=vec4(color,1.);
      }`
  })))
  return (renderer,scene,camera,light)=>{
    renderer.getDrawingBufferSize(size)
    if(size.x!==target.width||size.y!==target.height)target.setSize(size.x,size.y)
    uniforms.near.value=camera.near;uniforms.far.value=camera.far;uniforms.light.value=light
    renderer.setRenderTarget(target)
    renderer.render(scene,camera)
    renderer.setRenderTarget(null)
    renderer.render(stage,flat)
  }
}
