import * as T from 'three'

// Static contact shade from the same ground footprints used for walking.
// A single texture covers the square, so this also works in stereo.
export function groundShade(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=2048
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='white';ctx.fillRect(0,0,2048,2048)
  ctx.scale(16,16);ctx.translate(101,48)
  function stamp(frame,x,z,w,d){
    const e=frame.elements
    ctx.save()
    ctx.transform(e[0],e[2],e[8],e[10],e[12],e[14])
    for(const [blur,opacity] of [[29,.36],[7,.49],[1.5,.4]]){
      ctx.filter='blur('+blur+'px)'
      ctx.fillStyle='rgba(0,0,0,'+opacity+')'
      ctx.fillRect(x-w/2,z-d/2,w,d)
    }
    ctx.restore()
  }
  const map=new T.CanvasTexture(canvas)
  map.flipY=false
  return {stamp,map}
}

export function shade(material,occlusion,patina){
  material.onBeforeCompile=shader=>{
    shader.uniforms.ground={value:occlusion}
    shader.uniforms.patina={value:patina}
    shader.vertexShader='varying vec3 site;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nsite=position;')
    shader.fragmentShader='varying vec3 site; uniform sampler2D ground,patina;\n'+shader.fragmentShader.replace(
      '#include <opaque_fragment>',`
        vec2 p=abs(site.xz);
        float radius=max(p.x,p.y);
        float height=site.y;
        float contact=texture2D(ground,(site.xz+vec2(101.,48.))/128.).r;
        float ao=mix(contact,1.,smoothstep(.0,1.4,height));
        float tower=1.-smoothstep(7.9,9.2,radius);
        float interior=1.-smoothstep(2.,7.8,radius);
        ao*=1.-interior*(.48+.28*smoothstep(12.,22.,height))*(1.-smoothstep(22.,24.,height));
        ao*=1.-.48*tower*exp(-abs(height-22.9)*1.45);
        ao*=1.-.38*tower*exp(-abs(height-26.75)*2.);
        ao*=1.-.32*tower*exp(-abs(height-5.28)*5.);
        float grime=texture2D(patina,(site.xz+vec2(.46,.87)*height)/8.).r;
        outgoingLight*=ao*clamp(.69+grime*.84,.61,1.16);
        #include <opaque_fragment>`)
  }
}
