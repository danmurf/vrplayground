import * as T from 'three'
import {trajectory} from './saturn.js'

const clamp=x=>Math.min(1,Math.max(0,x))
let seed=1107
const random=()=>(seed=seed*16807%2147483647)/2147483647

// Bake a softly lit turbulent puff. Particle positions are functions of
// launch time so pausing or replaying never accumulates simulation error.
function puff(){
  const n=128,canvas=document.createElement('canvas')
  canvas.width=canvas.height=n
  const g=canvas.getContext('2d'),pixels=g.createImageData(n,n)
  const field=new Float32Array(n*n)
  for(let size=32;size>=1;size/=2){
    const m=n/size+1,a=Float32Array.from({length:m*m},()=>random()-.5)
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const i=Math.floor(x/size)+Math.floor(y/size)*m,u=x%size/size,v=y%size/size
      field[x+y*n]+=((a[i]*(1-u)+a[i+1]*u)*(1-v)+(a[i+m]*(1-u)+a[i+m+1]*u)*v)*Math.pow(size/32,.67)
    }
  }
  for(let i=0;i<n*n;i++){
    const x=i%n/64-1,y=Math.floor(i/n)/64-1,r=Math.hypot(x,y)
    const light=clamp(.69+.32*(x-y)+field[i]*.26+((field[i-255]||0)-field[i])*.65)
    pixels.data.set([255*light,255*light,255*light,255*clamp((1-r)*6)*clamp((.73-r+field[i]*.6)*3)],4*i)
  }
  g.putImageData(pixels,0,0)
  return new T.CanvasTexture(canvas)
}

export function exhaust(root,rocket){
  const plane=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry())
  const data=new T.InstancedBufferAttribute(new Float32Array(1100*4),4)
  const shade=new T.InstancedBufferAttribute(new Float32Array(1100*4),4)
  plane.setAttribute('centerSize',data);plane.setAttribute('tint',shade)
  const smoke=new T.Mesh(plane,new T.ShaderMaterial({
    uniforms:{cloud:{value:puff()}},transparent:true,depthWrite:false,
    vertexShader:`
      attribute vec4 centerSize, tint;
      varying vec2 v; varying vec4 c; varying float altitude;
      void main(){
        v=uv;c=tint;altitude=centerSize.y+position.y*centerSize.w;
        vec4 p=modelViewMatrix*vec4(centerSize.xyz,1.);
        p.xy+=position.xy*centerSize.w*length(modelViewMatrix[0].xyz);
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      uniform sampler2D cloud;
      varying vec2 v; varying vec4 c; varying float altitude;
      void main(){
        vec4 p=texture2D(cloud,v);
        gl_FragColor=vec4(c.rgb*(.53+.47*p.r),p.a*c.a*smoothstep(1.,10.,altitude));
      }`
  }))
  smoke.frustumCulled=false;smoke.renderOrder=1;root.add(smoke)
  const flame=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{clock:{value:0},power:{value:0}},
    vertexShader:`
      varying vec2 v;
      void main(){
        v=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 v;
      uniform float clock,power;
      float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      float noise(vec2 p){
        vec2 f=fract(p),i=floor(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      void main(){
        float y=1.-v.y,x=v.x-.5;
        vec2 p=vec2(x*29.,y*14.-clock*18.);
        float a=noise(p)*.5+noise(p*2.)*.32+noise(p*5.)*.18;
        float r=abs(x+.025*y*(a-.5))/(.021+.065*y);
        float hot=clamp(1.88-1.35*y-r+1.8*(a-.5),0.,1.);
        float tail=1.-smoothstep(.28,1.,y);
        vec3 light=vec3(1.,.22,.025)*exp(-r*.95)*tail;
        light+=vec3(1.,.66,.27)*hot*tail*1.43;
        gl_FragColor=vec4(light*power,1.);
      }`
  }))
  flame.renderOrder=3;rocket.add(flame)
  const halo=new T.Sprite(new T.SpriteMaterial({map:glow(),transparent:true,blending:T.AdditiveBlending,depthWrite:false,color:0xff8736}))
  halo.renderOrder=4;rocket.add(halo)
  const particles=Array.from({length:460},(_,i)=>({side:i%2?1:-1,u:random(),v:random(),w:random(),j:random()}))
  return (t,seconds)=>{
    const burn=clamp((t+8.9)/6.8),alt=rocket.position.y-22
    const length=Math.min(20+alt,184)*burn*(.96+.04*Math.sin(62*t))
    flame.visible=halo.visible=burn>0
    flame.scale.set(160+clamp(alt/1200)*130,length,1)
    flame.position.set(0,-length/2,4)
    flame.material.uniforms.clock.value=t
    flame.material.uniforms.power.value=burn
    halo.scale.setScalar((130+length)*burn)
    halo.position.set(0,-Math.min(14,length*.38),6)
    halo.material.opacity=burn*(.56+.07*Math.sin(t*39))
    let count=0
    function add(x,y,z,size,r,g,b,opacity){
      data.setXYZW(count,x,y,z,size)
      shade.setXYZW(count++,r,g,b,opacity)
    }
    // Cryogenic boil-off, followed by two expanding trench plumes.
    if(t<1)for(let i=0;i<44;i++){
      const age=(seconds+i*.19)%5
      add(-age*5,22+(i%2?83:48)-age*2+Math.sin(i)*age,-4843,4+age*6,1,1,1,.26*(1-age/5)*clamp(1-t))
    }
    for(const {side,u,v,w,j} of particles){
      const age=t+6.6-17*u
      if(age<=0||age>80)continue
      const growth=Math.sqrt(age),width=growth*(10+j*20)
      const spread=1-Math.exp(-age*.46)
      const x=side*(17+v*(side>0?152:204))*spread-3.4*age
      const y=11+growth*(2+w*12)*(1.+.22*Math.sin(v*13.+side*2.))+age*(.25+w)
      const heat=clamp(1-Math.abs(x)/120)*clamp(1-(t-3)/6)
      const c=.73+.29*w+.14*j-.08*v
      add(x,y,-4850+(j-.43)*85,width,c+heat*.65,c-.18*heat,c-.38*heat,.88*spread*clamp(1-age/80))
    }
    // Sample earlier locations of the engine bells along the actual path.
    for(let i=1;i<=430;i++){
      const age=.025*i+.00027*i*i
      if(age>t)break
      const p=trajectory(t-age),q=particles[i],d=rocket.position.y-p.y
      const fade=clamp((d-15)/115)*clamp(1-age/50)
      const width=13+Math.sqrt(age)*29
      add(p.x-3.4*age+(q.u-.5)*width*.55,p.y+age*1.8,p.z-6,width*(.68+q.v*.54),.96,.927,.88,fade*(.24+.37*q.j))
    }
    plane.instanceCount=count;data.needsUpdate=shade.needsUpdate=true
  }
}
function glow(){
  const c=document.createElement('canvas');c.width=c.height=128
  const g=c.getContext('2d'),p=g.createRadialGradient(64,64,0,64,64,64)
  for(const [s,a] of [[0,1],[.09,.67],[.28,.24],[.58,.065],[1,0]])p.addColorStop(s,'rgba(255,255,255,'+a+')')
  g.fillStyle=p;g.fillRect(0,0,128,128)
  return new T.CanvasTexture(c)
}
