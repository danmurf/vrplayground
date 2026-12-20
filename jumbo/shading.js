import * as T from 'three'

// Static contact shade from the same ground footprints used for walking.
// A single texture covers the square, so this also works in stereo.
export function groundShade(areas){
  const west=Math.min(...areas.map(a=>a.bounds[0]))-4
  const north=Math.min(...areas.map(a=>a.bounds[1]))-4
  const east=Math.max(...areas.map(a=>a.bounds[2]))+4
  const south=Math.max(...areas.map(a=>a.bounds[3]))+4
  const size=Math.max(east-west,south-north)
  const scale=2048/size
  const mask=document.createElement('canvas')
  mask.width=mask.height=2048
  const ctx=mask.getContext('2d')
  ctx.scale(scale,scale);ctx.translate(-west,-north)
  function stamp(frame,x,z,w,d){
    const e=frame.elements
    ctx.save()
    ctx.transform(e[0],e[2],e[8],e[10],e[12],e[14])
    ctx.fillRect(x-w/2,z-d/2,w,d)
    ctx.restore()
  }
  // Blur the combined footprint once per radius. Overlapping walls and
  // furniture legs no longer build up opaque black patches.
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=2048
  const map=new T.CanvasTexture(canvas)
  map.flipY=false
  const bounds=new T.Vector3(west,north,size)
  function bake(){
    const paint=canvas.getContext('2d')
    paint.fillStyle='white';paint.fillRect(0,0,2048,2048)
    for(const [radius,opacity] of [[1.8,.36],[.45,.49],[.095,.4]]){
      paint.filter='blur('+radius*scale+'px)'
      paint.globalAlpha=opacity
      paint.drawImage(mask,0,0)
    }
    map.needsUpdate=true
  }
  return {stamp,map,bounds,bake}
}

export function shade(material,occlusion,patina){
  material.onBeforeCompile=shader=>{
    shader.uniforms.ground={value:occlusion.map}
    shader.uniforms.groundBounds={value:occlusion.bounds}
    shader.uniforms.patina={value:patina}
    shader.vertexShader='varying vec3 site;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nsite=position;')
    shader.fragmentShader='varying vec3 site; uniform sampler2D ground,patina; uniform vec3 groundBounds;\n'+shader.fragmentShader.replace(
      '#include <opaque_fragment>',`
        vec2 p=abs(site.xz);
        float radius=max(p.x,p.y);
        float height=site.y;
        float contact=texture2D(ground,(site.xz-groundBounds.xy)/groundBounds.z).r;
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
