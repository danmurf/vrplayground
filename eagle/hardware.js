import * as T from 'three'

export function legs(root){
  const foil=0xd09b4f, metal=0xb1a281, dark=0x332a23
  const frame=new T.Group()
  root.add(frame)
  const tube=(from,to,r,color,top=r)=>{
    const a=new T.Vector3(...from),b=new T.Vector3(...to)
    const mesh=new T.Mesh(new T.CylinderGeometry(top,r,a.distanceTo(b),16),
      new T.MeshStandardMaterial({color,roughness:.54,metalness:.46,flatShading:true}))
    mesh.position.lerpVectors(a,b,.5)
    mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize())
    frame.add(mesh)
  }
  tube([0,-3.288,-3.18],[0,-3.17,-3.18],.395,metal,.46)
  tube([0,-3.16,-3.18],[0,-1.05,-.92],.095,foil,.19)
  for(let i=0;i<22;i++){
    const a=i/11
    tube([0,-3.16+a,-3.18+a*1.07],[0,-3.125+a,-3.143+a*1.07],.102+.048*a,i%7?foil:dark,.117+.046*a)
  }
  for(const s of [-1,1]){
    tube([s*.067,-2.87,-2.83],[s*1.57,-1.97,-.62],.062,foil)
    tube([s*.21,-2.96,-3.05],[s*.21,-.63,-.91],.023,metal)
  }
  for(let i=0;i<9;i++){
    const y=-2.86+i*.26,z=-2.96+i*.239
    tube([-.21,y,z],[.21,y,z],.019,metal)
  }
}

export function earth(parent){
  // A small procedural illuminated disk, 1.9 degrees across.
  const planet=new T.Mesh(new T.SphereGeometry(135,48,32),new T.ShaderMaterial({
    uniforms:{light:{value:new T.Vector3()}},
    vertexShader:`varying vec3 n;
      void main(){n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 n;
    uniform vec3 light;
    void main(){
      vec3 p=normalize(n);
      float c=sin(13.*p.z+4.*sin(6.*p.x))+sin(32.*p.y+9.*sin(8.*p.z))+sin(64.*p.x+22.*p.z);
      vec3 color=mix(vec3(.14,.36,.67),vec3(1.),smoothstep(-.85,1.65,c));
      gl_FragColor=vec4(color*pow(max(0.,dot(light,p)),.34),1.);
    }`
  }))
  parent.add(planet)
  return f=>{
    const a=f.lon*Math.PI/180,b=(101-f.lon)*Math.PI/180
    planet.position.set(-.07,Math.cos(a),-Math.sin(a)).normalize().multiplyScalar(8100)
    planet.material.uniforms.light.value.set(.025,Math.cos(b),Math.sin(b))
  }
}
