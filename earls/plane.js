import * as T from 'three'
import {parts,canvas,texture,randomSource} from './materials.js'
import {panel} from './panel.js'
import {wings} from './wing.js'
import {pilot} from './pilot.js'

const ink=0x19222c,trim=0x35404a,metal=0xa7adb0,red=0xad3126,cream=0xe2dcca
function upholstery(){
  const c=canvas(512),rand=randomSource(8867)
  c.fillStyle='#f3f0eb';c.fillRect(0,0,512,512)
  for(let i=0;i<52000;i++){
    c.fillStyle=rand()<.5?'#ffffffa1':'#171b211a'
    c.fillRect(rand()*512,rand()*512,1+rand()*2,1.7)
  }
  for(const y of [9,501]){
    c.fillStyle='#0e12164a';c.fillRect(0,y-2,512,4)
    c.fillStyle='#ffffffb8'
    for(let x=0;x<512;x+=12)c.fillRect(x,y,8,2)
  }
  return new T.MeshPhongMaterial({map:texture(c),shininess:12,specular:0x171a1c})
}

function canopy(plane,frame){
  for(const [z,rake] of [[-.82,.35],[.44,.08],[1,.05]]){
    const points=[]
    for(let i=0;i<=48;i++){
      const a=i*Math.PI/48
      points.push(new T.Vector3(-.28+.61*Math.cos(a),-.315+.655*Math.sin(a),z+Math.sin(a)*rake))
    }
    const curve=new T.CatmullRomCurve3(points)
    for(const sign of [-1,1]){
      const rail=new T.Mesh(new T.TubeGeometry(curve,52,.013,10,false),
        new T.MeshPhongMaterial({color:sign===1?trim:ink,shininess:21}))
      rail.position.z=sign*.008;plane.add(rail)
    }
    for(let i=1;i<20;i++){
      const p=curve.getPoint(i/20),d=p.clone().sub(new T.Vector3(-.28,-.315,p.z)).normalize()
      p.addScaledVector(d,-.012)
      frame.ball(metal,...p,.007,.007,.007)
    }
  }
  const glass=new T.Mesh(new T.SphereGeometry(1,48,24,0,Math.PI*2,0,Math.PI/2),
    new T.MeshPhongMaterial({color:0x94c8dc,side:T.BackSide,transparent:true,opacity:.034,shininess:65,
      specular:0xbcddea,depthWrite:false}))
  glass.scale.set(.707,.716,1.53);glass.position.set(-.28,-.32,.08);plane.add(glass)
  // Sliding canopy lock, guide rail and end stops.
  frame.rod(metal,[-.28,.328,-.46],[-.28,.33,1.03],.009)
  frame.box(ink,-.28,.317,.39,.086,.042,.21)
  frame.rod(metal,[-.28,.306,.344],[-.28,.271,.337],.012)
  frame.rod(red,[-.28,.27,.337],[-.28,.27,.196],.015)
}

function propeller(plane){
  const c=canvas(512)
  c.translate(256,256)
  // Integrate the two blades over a turn. A smooth sweep avoids thin
  // rotating spokes that strobe at different display refresh rates.
  const sweep=c.createConicGradient(0,0,0)
  for(const t of [0,.25,.5,.75,1])sweep.addColorStop(t,t%0.5?'#25273404':'#25273414')
  c.fillStyle=sweep;c.beginPath();c.arc(0,0,244,0,7);c.fill()
  c.strokeStyle='#ffda8520';c.lineWidth=6;c.stroke()
  const rotor=new T.Mesh(new T.PlaneGeometry(1.86,1.86),new T.MeshBasicMaterial({
    map:texture(c),transparent:true,depthWrite:false
  }))
  rotor.position.set(-.28,-.56,-2.13);rotor.renderOrder=1;plane.add(rotor)
  return rotor
}

function sidewall(plane,frame,soft,s){
  const x=-.28+s*.6
  frame.box(cream,x,-.66,0,.06,.7,2.21)
  soft.box(ink,x,-.317,0,.079,.036,2.19)
  frame.box(metal,x-s*.041,-.333,0,.009,.012,2.15)
  soft.box(0x693c27,x-s*.034,-.402,0,.017,.11,2.1)
  frame.box(0xcea56e,x-s*.043,-.446,0,.003,.005,2.09)
  soft.box(0x444044,x-s*.035,-.676,0,.023,.4,2.11)
  for(let i=-10;i<=10;i++){
    frame.ball(metal,x-s*.019,-.298,i*.098,.009,.003,.009)
    frame.box(0x26292e,x-s*.047,-.7,i*.097,.003,.25,.003)
  }
  soft.box(ink,x-s*.06,-.558,.1,.064,.044,.37)
  frame.box(trim,x-s*.046,-.402,-.231,.014,.064,.16)
  frame.rod(metal,[x-s*.052,-.399,-.269],[x-s*.071,-.394,-.269],.014)
  frame.rod(metal,[x-s*.071,-.394,-.269],[x-s*.071,-.392,-.152],.009)
  frame.rod(red,[x-s*.071,-.392,-.222],[x-s*.071,-.392,-.154],.011)
  frame.box(0x292a2b,x-s*.047,-.401,.03,.014,.084,.191)
  const label=canvas(512,224)
  label.fillStyle='#1a2026';label.fillRect(0,0,512,224)
  label.strokeStyle='#e1ddc6';label.strokeRect(7,7,498,210)
  label.fillStyle='#ffc065';label.font='bold 49px Arial';label.textAlign='center'
  label.fillText('CANOPY',256,70)
  label.fillStyle='#fff5df';label.font='bold 37px Arial'
  label.fillText('PULL TO RELEASE',256,134);label.fillText(s===1?'◀     OPEN':'OPEN     ▶',256,192)
  const placard=new T.Mesh(new T.PlaneGeometry(.18,.078),new T.MeshBasicMaterial({map:texture(label)}))
  placard.position.set(x-s*.055,-.401,.03);placard.rotation.y=-s*Math.PI/2;plane.add(placard)
}

function seats(soft,frame){
  // Round the edges of the pads but retain flat, stitched leather panels.
  const pad=new T.BoxGeometry(1,1,1,5,5,5)
  const point=new T.Vector3(),core=new T.Vector3()
  const {position,normal}=pad.attributes
  for(let i=0;i<position.count;i++){
    point.fromBufferAttribute(position,i)
    core.copy(point).clampScalar(-.29,.29)
    point.sub(core).normalize()
    normal.setXYZ(i,...point)
    point.multiplyScalar(.21).add(core)
    position.setXYZ(i,...point)
  }
  const saddle=0x774932
  for(const x of [-.56,0]){
    for(const z of [x===0?.326:.23,.91]){
      soft.add(pad,saddle,x,-.657,z-.203,.478,.158,.49)
      soft.add(pad,saddle,x,-.37,z,.456,.585,.143,[-.117,0,0])
      for(let j=-2;j<=2;j++){
        soft.add(pad,0x80513a,x,-.35+j*.085,z-.071+j*.01,.331,.088,.045,[-.117,0,0])
      }
      for(const s of [-1,1]){
        soft.add(pad,0x603824,x+s*.195,-.359,z-.036,.097,.586,.164,[-.117,0,0])
        frame.rod(metal,[x+s*.072,-.14,z],[x+s*.072,-.025,z+.027],.011)
        if(z>.5)soft.box(ink,x+s*.126,-.367,z-.106,.047,.534,.014,[-.116,0,s*.18])
      }
      soft.add(pad,saddle,x,-.004,z+.047,.267,.15,.118,[-.13,0,0])
      soft.add(pad,0x845239,x,-.004,z+.001,.219,.126,.048,[-.13,0,0])
    }
  }
}

function cabin(plane,frame){
  const soft=parts(plane,upholstery())
  seats(soft,frame)
  frame.box(ink,-.28,-.997,0,1.21,.1,2.2)
  frame.box(ink,-.28,-.736,-.836,1.14,.49,.09)
  frame.box(trim,-.28,-.8,-.3,.14,.28,1.34)
  for(const s of [-1,1]){
    sidewall(plane,frame,soft,s)
    for(const x of [-.56,0]){
      const dx=x+s*.096
      frame.rod(metal,[dx,-.965,-.69],[dx,-.791,-.638],.016)
      frame.box(trim,dx,-.79,-.637,.13,.116,.025,[-.34,0,0])
      for(let i=-2;i<=2;i++)frame.box(ink,dx,-.794+i*.018,-.622-i*.006,.1,.006,.006)
    }
  }
  // Coaming, welt, demister slots and a pair of eyeball vents.
  soft.box(0x282b2e,-.28,-.239,-.665,1.158,.034,.37)
  soft.rod(ink,[-.851,-.238,-.489],[.291,-.238,-.489],.021)
  frame.rod(0x555454,[-.849,-.219,-.488],[.29,-.219,-.488],.002)
  for(const x of [-.67,.06]){
    frame.box(0x121518,x,-.221,-.724,.269,.006,.067)
    for(let i=-8;i<=8;i++)frame.box(trim,x+i*.015,-.217,-.724,.005,.005,.063)
  }
  for(const x of [-.806,.244]){
    frame.rod(ink,[x,-.271,-.513],[x,-.271,-.47],.031)
    frame.rod(metal,[x,-.271,-.475],[x,-.271,-.463],.027)
    frame.rod(ink,[x,-.271,-.466],[x,-.271,-.462],.023)
    for(let i=-2;i<=2;i++)frame.box(trim,x,-.271+i*.007,-.461,.033,.003,.005)
  }
  for(const x of [-.311,-.255]){
    frame.rod(metal,[x,-.605,-.516],[x,-.605,-.415],.011)
    frame.rod(x<-.28?ink:red,[x,-.605,-.453],[x,-.605,-.407],.022)
  }
  // Passenger control stick with rubber gaiter, grip and transmit button.
  for(let i=0;i<7;i++)frame.rod(trim,[0,-.95+i*.012,-.348],[0,-.94+i*.012,-.348],.071-i*.007)
  frame.rod(metal,[0,-.884,-.348],[0,-.501,-.324],.014)
  frame.rod(ink,[0,-.518,-.324],[0,-.398,-.317],.023)
  for(let i=0;i<5;i++)frame.ball(trim,0,-.496+i*.019,-.327,.051,.021,.052)
  frame.ball(ink,0,-.394,-.317,.067,.052,.059)
  frame.ball(red,.009,-.372,-.315,.025,.014,.024)
  soft.flush()
}

// Coordinates in metres, relative to the right-seat eye point.
export function cockpit(plane,path){
  const frame=parts(plane,new T.MeshPhongMaterial({shininess:32,specular:0x35383b}))
  const instruments=panel(plane,path),fly=pilot(plane)
  wings(plane,frame);cabin(plane,frame);canopy(plane,frame)
  const nose=canvas(1024,512)
  nose.fillStyle='#eeeadd';nose.fillRect(0,0,1024,512)
  for(const [width,color] of [[217,'#253750'],[179,'#f1ebd3'],[151,'#ae3024']]){
    nose.fillStyle=color;nose.fillRect(512-width/2,0,width,512)
  }
  for(const y of [98,354]){
    nose.fillStyle='#565957';nose.fillRect(0,y,1024,2)
    for(let x=0;x<1024;x+=43){nose.beginPath();nose.arc(x,y+5,2,0,7);nose.fill()}
  }
  const cowling=new T.Mesh(new T.SphereGeometry(1,52,40),new T.MeshPhongMaterial({map:texture(nose),shininess:65}))
  // Project the same livery continuously over the rounded engine cover.
  const {position,uv}=cowling.geometry.attributes
  for(let i=0;i<position.count;i++)uv.setXY(i,.5+position.getX(i)*.5,.5+position.getZ(i)*.5)
  cowling.scale.set(.53,.37,.79);cowling.position.set(-.28,-.61,-1.39);plane.add(cowling)
  frame.ball(red,-.28,-.56,-2.17,.28,.28,.36)
  frame.box(cream,-.28,-.55,1.72,1.15,.69,1.5)
  frame.box(red,-.28,.01,2.34,.09,1.01,.65)
  frame.box(cream,-.28,-.45,2.42,3,.08,.6)
  frame.flush()
  const rotor=propeller(plane)
  function update(speed,y,bank,yaw,t,climb,position){
    instruments.update(speed,y,bank,yaw,t,climb,position)
    rotor.rotation.z=t*4.5
    fly(t,bank)
  }
  return {update,label:instruments.label}
}
