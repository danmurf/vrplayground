import * as T from 'three'
import {canvas,texture,randomSource} from './materials.js'

// The top skin is unwrapped spanwise. Draw fasteners and inspection plates
// into it instead of submitting thousands of tiny objects in both eyes.
function skin(){
  const c=canvas(2048,768),rand=randomSource(456)
  const enamel=c.createLinearGradient(0,0,0,768)
  for(const [stop,color] of [[0,'#8f9ba0'],[.06,'#faf9ee'],[.21,'#fdfcf3'],[.57,'#edece7'],[.8,'#d8dbd8'],[1,'#e2e5df']])enamel.addColorStop(stop,color)
  c.fillStyle=enamel;c.fillRect(0,0,2048,768)
  function band(color,y,h){
    c.fillStyle=color;c.beginPath();c.moveTo(0,y);c.lineTo(1620,y)
    c.quadraticCurveTo(1800,y,2048,y-120);c.lineTo(2048,y+h-120)
    c.quadraticCurveTo(1800,y+h,1620,y+h);c.lineTo(0,y+h);c.fill()
  }
  band('#ad2620',46,76);band('#d7a44d',132,8);band('#253750',150,19)
  c.fillStyle='#be3029';c.fillRect(1920,0,128,768)
  c.fillStyle='#243c56';c.fillRect(1889,0,19,768)
  c.fillStyle='#cd9845';c.fillRect(1876,0,6,768)
  function rivet(x,y){
    c.fillStyle='#5457599c';c.beginPath();c.arc(x,y,1.95,0,7);c.fill()
    c.fillStyle='#ffffffcd';c.fillRect(x-1,y-.5,2,1.5)
  }
  for(const x of [98,276,492,698,889,1084,1273,1460,1628,1788,1916]){
    c.fillStyle='#20293560';c.fillRect(x,0,1.7,768)
    c.fillStyle='#ffffffc2';c.fillRect(x+2,0,1.5,768)
    for(let y=12;y<768;y+=17)rivet(x-6,y)
  }
  for(const y of [32,181,432,572,591,754]){
    c.fillStyle='#28323d73';c.fillRect(0,y,2048,1.6)
    for(let x=12;x<2048;x+=18)rivet(x,y-6)
  }
  c.fillStyle='#272d32';c.fillRect(114,581,1807,7)
  for(const x of [114,1083,1916])c.fillRect(x,581,5,187)
  for(const x of [175,725,1147,1670]){
    c.fillStyle='#bbbcb8';c.fillRect(x,573,52,24)
    for(let j=0;j<5;j++){c.fillStyle='#62686a';c.fillRect(x+3+j*10,575,2,20)}
  }
  for(const x of [398,807,1370]){
    c.strokeStyle='#646562';c.lineWidth=2
    c.beginPath();c.arc(x,487,37,0,7);c.stroke()
    for(let i=0;i<8;i++)rivet(x+31*Math.cos(i*.785),487+31*Math.sin(i*.785))
  }
  // Flush filler cap with a recessed locking bar.
  c.save();c.translate(588,290)
  for(const [r,color] of [[51,'#f7f6e7'],[46,'#555b60'],[42,'#a6acab'],[35,'#3b4045'],[32,'#af3426']]){
    c.fillStyle=color;c.beginPath();c.arc(0,0,r,0,7);c.fill()
  }
  c.fillStyle='#222524';c.fillRect(-21,-9,42,18)
  c.fillStyle='#dddacb';c.fillRect(-20,-6,40,10)
  c.fillStyle='#273136';c.font='bold 13px Arial';c.textAlign='center';c.fillText('AVGAS  100LL',0,70)
  c.restore()
  c.fillStyle='#35393b';c.fillRect(0,210,174,558)
  for(let i=0;i<5000;i++){
    c.fillStyle=rand()<.5?'#ffffff30':'#00000050';c.fillRect(rand()*172,210+rand()*558,2,2)
  }
  for(const x of [341,920,1470]){
    c.save();c.translate(x,671);c.rotate(Math.PI/2)
    c.fillStyle='#41484a';c.font='bold 19px Arial';c.textAlign='center';c.fillText('NO STEP',0,0);c.restore()
  }
  const shade=c.createLinearGradient(0,0,560,0)
  shade.addColorStop(0,'#131c2ad4');shade.addColorStop(.5,'#14233824');shade.addColorStop(1,'#21273800')
  c.fillStyle=shade;c.fillRect(0,0,560,768)
  return texture(c,8)
}

export function wings(plane,hardware){
  const paint=new T.MeshPhongMaterial({map:skin(),shininess:48,specular:0x515152,side:T.DoubleSide})
  for(const s of [-1,1]){
    const geometry=new T.BufferGeometry(),verts=[],uv=[],index=[]
    // Root, dihedral break and rounded tip. The trailing edge tapers down
    // and back, leaving a sightline ahead of the leading edge.
    const stations=[[0,1.6],[.45,1.56],[1.68,1.49],[3.62,1.14],[3.85,1.09],[3.94,.98],[3.99,.74],[4.02,.44],[4.035,.03]]
    const slices=40
    for(let i=0;i<stations.length;i++){
      const [span,chord]=stations[i]
      for(let j=0;j<=slices;j++){
        const a=j*Math.PI*2/slices,u=(1-Math.cos(a))*.5
        const thickness=.095*Math.sin(a)*(1.45-u)*chord/1.6
        const y=-.786+Math.max(0,span-1.68)*.136+thickness+.026*Math.sin(u*Math.PI)
        verts.push(-.28+s*(.54+span),y,.19+span*.015+(u-.5)*chord)
        uv.push(span/4.035,1-u)
        if(i&&j){
          const k=i*(slices+1)+j,p=k-slices-1
          if(s===1)index.push(p-1,p,k,k,k-1,p-1)
          else index.push(p-1,k,p,k,p-1,k-1)
        }
      }
    }
    geometry.setAttribute('position',new T.Float32BufferAttribute(verts,3))
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geometry.setIndex(index);geometry.computeVertexNormals()
    plane.add(new T.Mesh(geometry,paint))
    hardware.ball(s>0?0x18ab73:0xd22c27,-.28+s*4.53,-.468,.026,.094,.078,.193)
    for(const d of [1.1,2.92,3.69]){
      hardware.ball(0x969c9a,-.28+s*(.54+d),-.816+Math.max(0,d-1.68)*.136,.66,.066,.068,.25)
    }
  }
}
