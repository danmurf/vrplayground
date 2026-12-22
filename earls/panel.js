import * as T from 'three'
import {canvas,texture,parts,randomSource} from './materials.js'

const white='#fff6e1',orange='#ffac48',mint='#81dcc2',black='#10151a'
const rad=Math.PI/180
function text(c,value,x,y,size,color=white){
  c.fillStyle=color;c.font='bold '+size+'px Arial';c.textAlign='center';c.textBaseline='middle'
  c.fillText(value,x,y)
}
function circle(c,r,color){
  c.fillStyle=color;c.beginPath();c.arc(0,0,r,0,7);c.fill()
}
function arc(c,start,end,r,w,color){
  c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.arc(0,0,r,(start-90)*rad,(end-90)*rad);c.stroke()
}
function tick(c,a,r,len,w,color=white){
  c.save();c.rotate(a*rad);c.fillStyle=color;c.fillRect(-w/2,-r,w,len);c.restore()
}

function face(parent,c,x,y,z,w,h){
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture(c),transparent:true,alphaTest:.1}))
  mesh.position.set(x,y,z);parent.add(mesh)
  return mesh
}

// Draw hundreds of small markings once, leaving just the pointer, compass
// card and horizon as moving parts for the renderer.
function dial(c,name,unit,min,max,count,step,from=-135,to=135,bands=[]){
  const angle=value=>from+(to-from)*(value-min)/(max-min)
  for(const [a,b,color] of bands)arc(c,angle(a),angle(b),92,6,color)
  for(let i=0;i<=count;i++){
    const a=from+(to-from)*i/count
    tick(c,a,86,i%step?7:14,i%step?1.6:3)
    if(i%step===0&&(to-from<360||i<count)){
      const value=min+(max-min)*i/count
      text(c,Math.abs(Math.round(value)),58*Math.sin(a*rad),-58*Math.cos(a*rad),15)
    }
  }
  text(c,name,0,-19,11)
  text(c,unit,0,22,10,'#c0c8c7')
  if(to-from<360)text(c,'◆',0,69,12,orange)
  return angle
}

function avionics(plane,path){
  const c=canvas(512,384),screen=face(plane,c,-.28,-.392,-.478,.194,.1455)
  const map=screen.material.map
  map.generateMipmaps=false;map.minFilter=T.LinearFilter
  const stamp=p=>[93+p.x*.12,186+p.z*.091]
  let last=-1,state=''
  function label(title){state=title;last=-1}
  function draw(t,kt,ft,hdg,x,z,yaw){
    if(Math.floor(t*5)===last)return
    last=Math.floor(t*5)
    c.fillStyle='#08141d';c.fillRect(0,0,512,384)
    c.fillStyle='#183641';c.fillRect(0,0,512,55)
    text(c,'EGSR',62,29,32,orange);text(c,'RWY 06',207,29,25)
    text(c,String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0'),430,29,29,mint)
    c.save();c.beginPath();c.rect(0,55,269,250);c.clip()
    c.fillStyle='#253d37';c.fillRect(0,55,269,250)
    c.fillStyle='#86c4a422'
    for(let i=0;i<8;i++){
      c.fillRect(0,i*40,268,1);c.fillRect(i*40,55,1,248)
    }
    c.fillStyle=white;c.fillRect(87,151,12,71)
    c.beginPath()
    for(let i=0;i<path.length;i+=65)c.lineTo(...stamp(path[i]))
    c.closePath();c.lineWidth=4;c.setLineDash([9,5]);c.strokeStyle='#ef92dc';c.stroke();c.setLineDash([])
    text(c,'06',59,207,21)
    c.translate(...stamp({x,z}));c.rotate(yaw)
    c.beginPath();c.moveTo(0,-22);c.lineTo(15,17);c.lineTo(0,10);c.lineTo(-15,17);c.closePath()
    c.strokeStyle='#101920';c.stroke();c.fillStyle='#ffcf4c';c.fill()
    c.restore()
    for(const [i,key,value,unit] of [[0,'HDG',String(Math.round(hdg)%360).padStart(3,'0'),'°'],[1,'SPD',Math.round(kt),'KT'],[2,'ALT',Math.round(ft),'FT']]){
      const y=99+i*80
      text(c,key,313,y,24,'#b6d1d6');text(c,value,405,y,50,mint);text(c,unit,483,y,22)
    }
    c.fillStyle='#122533';c.fillRect(0,305,512,79)
    text(c,state.toUpperCase(),146,344,29,orange)
    text(c,'TRIGGER / SPACE',397,331,20)
    text(c,'GRIP  •  PLACES',398,361,18,'#9fbbbf')
    map.needsUpdate=true
  }
  return {label,draw}
}

export function panel(plane,path){
  const rand=randomSource(230),c=canvas(2048,704)
  const hardware=parts(plane,new T.MeshPhongMaterial({shininess:38,specular:0x4a4f54}))
  const {box,ball,rod,add}=hardware
  const rim=new T.TorusGeometry(1,.055,8,52),pewter=0x848e94,dark=0x15191f
  const z=-.512
  const paint=c.createLinearGradient(0,0,0,704)
  paint.addColorStop(0,'#14191e');paint.addColorStop(.32,'#495058');paint.addColorStop(1,'#303840')
  c.fillStyle=paint;c.fillRect(0,0,2048,704)
  for(let i=0;i<90000;i++){
    c.fillStyle=rand()<.5?'#ffffff16':'#00000023';c.fillRect(rand()*2048,rand()*704,2,2)
  }
  c.translate(1024,352);c.scale(1800,-1800);c.translate(.28,.434)
  const print=(value,x,y,size,color)=>{
    c.save();c.translate(x,y);c.scale(.00055,-.00055);text(c,value,0,0,size,color);c.restore()
  }
  function mounting(x,y){
    c.save();c.translate(x,y);c.scale(.000544,-.000544)
    c.fillStyle='#111519';c.beginPath();c.roundRect(-108,-108,216,216,24);c.fill()
    const bevel=c.createLinearGradient(0,-109,0,109)
    for(const [stop,color] of [[0,'#a5aeb5'],[.16,'#343a3d'],[.64,'#131519'],[1,'#7e888a']])bevel.addColorStop(stop,color)
    circle(c,110,bevel);circle(c,104,'#070b0f');circle(c,96,black)
    for(const i of [-93,93])for(const j of [-93,93]){
      c.save();c.translate(i,j);circle(c,8,'#858b8e');circle(c,6,'#41474a')
      c.rotate(rand()*6);c.fillStyle='#141519';c.fillRect(-5,-1.5,10,3);c.restore()
    }
    add(rim,0x2e343a,x,y,z+.003,.056,.056,.073)
  }
  const pointers=[]
  const shafts=new T.BoxGeometry(.0022,.049,.0015).translate(0,.016,0)
  function needle(x,y,angle,read,color=0xfffae2){
    const pointer=new T.Mesh(shafts,new T.MeshBasicMaterial({color}))
    pointer.position.set(x,y,z+.003);plane.add(pointer)
    ball(0x111315,x,y,z+.004,.014,.014,.006)
    ball(pewter,x,y,z+.007,.006,.006,.002)
    pointers.push(data=>pointer.rotation.z=-angle(read(data))*rad)
  }
  const standard=[[0,32,mint],[32,36,'#ea5133']]
  const upper=-.337,lower=-.469
  const left=-.724,centre=-.593,right=-.462
  const speed=-.098,horizon=.033,alt=.164
  function gauge(x,y,params,read,color){
    mounting(x,y)
    const angle=dial(c,...params)
    c.restore();needle(x,y,angle,read,color)
  }
  gauge(left,upper,['RPM','× 100',0,36,36,4,-144,144,standard],a=>a.rpm,0xffb14a)
  gauge(centre,upper,['OIL TEMP','°C',40,140,50,10,-126,126,[[60,115,mint],[115,140,'#db5646']]],a=>73+13*a.power)
  gauge(right,upper,['PRESS','PSI',0,100,40,8,-130,130,[[0,15,'#db5646'],[40,85,mint]]],a=>41+27*a.power)
  gauge(left,lower,['FUEL L','LITRES',0,60,30,5,-126,126,[[0,10,'#d85b41']]],a=>49-a.time*.005,0xffb14a)
  gauge(centre,lower,['BUS','VOLTS',8,16,32,4,-126,126,[[12,15,mint]]],()=>13.8)
  gauge(right,lower,['FUEL R','LITRES',0,60,30,5,-126,126,[[0,10,'#d85b41']]],()=>45,0xffb14a)
  gauge(speed,upper,['AIRSPEED','KNOTS',0,160,80,10,-30,288,[[42,110,mint],[110,140,orange],[140,160,'#ed5241']]],a=>a.kt)
  gauge(alt,upper,['ALT','100 FT',0,10,50,5,0,360],a=>a.ft/100)
  gauge(alt,lower,['VERTICAL','100 FT / MIN',-20,20,40,5,-235,55],a=>a.fpm/100)
  // Artificial horizon and turn coordinator. The wings are fixed to
  // the instrument glass, the sky/earth boundary counter-rolls underneath.
  for(const [x,y] of [[horizon,upper],[horizon,lower],[speed,lower]]){
    mounting(x,y)
    c.restore()
    const card=canvas(256);card.translate(128,128)
    card.beginPath();card.arc(0,0,125,0,7);card.clip()
    if(y===upper){
      card.fillStyle='#378fd1';card.fillRect(-128,-128,256,128)
      card.fillStyle='#925632';card.fillRect(-128,0,256,128)
      card.fillStyle=white;card.fillRect(-128,-2,256,4)
      for(let j=-3;j<=3;j++)if(j)card.fillRect(j%2?-16:-32,j*17, j%2?32:64,2)
      for(let a=-60;a<=60;a+=10)tick(card,a,120,a%30?9:19,4)
    }else if(x===horizon){
      circle(card,127,black)
      for(let i=0;i<72;i++){
        tick(card,i*5,122,i%2?8:16,3)
        if(i%6)continue
        card.save();card.rotate(i*5*rad)
        text(card,i%18?i/2:'NESW'[i/18],0,-87,27,i%18?white:orange);card.restore()
      }
      box(0xffad39,x,y+.048,z+.007,.004,.012,.003)
    }else{
      circle(card,127,black);text(card,'TURN',0,-64,18)
      text(card,'L',-91,-15,22);text(card,'R',91,-15,22)
      text(card,'2 MIN',0,83,16)
      card.fillStyle=white;card.fillRect(-87,-3,174,7);card.fillRect(-4,-26,8,26)
      arc(card,157,203,54,12,white);card.translate(0,54);circle(card,8,black)
      for(const s of [-1,1])box(0xeeeecc,x+s*.04,y-.011,z+.007,.009,.003,.002)
    }
    const disc=face(plane,card,x,y,z+.004,.106,.106)
    pointers.push(a=>disc.rotation.z=y===upper?-a.bank:x===horizon?a.hdg*rad:a.bank*2.4)
    if(x===horizon){
      for(const s of [-1,1])box(0xffba43,x+s*.021,y,z+.007,.024,.003,.001)
      box(0xffba43,x,y,z+.007,.004,y===upper?.006:.036,.002)
    }
  }

  for(const side of [-1,1]){
    const x=-.28+side*.31
    for(const s of [-1,1])for(const y of [-.263,-.602]){
      ball(pewter,x+s*.191,y,z+.001,.009,.009,.004)
      box(dark,x+s*.191,y,z+.003,.006,.001,.0006)
    }
    for(let i=0;i<6;i++){
      const k=x+(i-2.5)*.054
      print((side<0?['BATT','ALT','PUMP','MAG L','MAG R','START']:['NAV','STROBE','LAND','PITOT','CABIN','AUX'])[i],k,-.555,14)
      box(0x121619,k,-.579,z+.002,.038,.031,.008)
      box(i<2&&side<0?0xb93229:0x394047,k,-.579,z+.008,.028,.025,.012,[i%3?-.24:.26,0,0])
      box(i%3?0xc8f5bf:pewter,k,-.574,z+.015,.012,.003,.002)
    }
  }
  face(plane,c,-.28,-.434,z,2048/1800,704/1800)
  box(dark,-.28,-.436,z-.09,1.146,.401,.177)
  box(0x171d22,-.28,-.428,z+.012,.222,.338,.039)
  for(const y of [-.31,-.473]){
    for(let i=0;i<7;i++)box(0x41484b,-.28+.023*(i-3),y,-.477,.016,.01,.012)
  }
  for(const x of [-.369,-.191])for(const y of [-.286,-.49,-.548]){
    rod(0x73777b,[x,y,-.49],[x,y,-.473],.016)
    rod(dark,[x,y,-.474],[x,y,-.455],.014)
    box(0xf4ede4,x,y+.009,-.454,.002,.009,.002)
  }
  const radio=canvas(512,192)
  radio.fillStyle='#0d1316';radio.fillRect(0,0,512,192)
  text(radio,'COM  1       STBY',256,37,29,'#8dbbb2')
  text(radio,'122.50  124.80',256,99,54,'#ffc066')
  text(radio,'XPDR     7000       ALT',256,161,29,mint)
  face(plane,radio,-.28,-.54,-.48,.138,.052)
  const gps=avionics(plane,path)
  hardware.flush()
  function update(speed,y,bank,yaw,time,climb,position){
    const kt=speed*1.94384,ft=y*3.28084,hdg=(60+yaw/rad)%360
    const power=Math.min(1,speed/22)*(1-.44*T.MathUtils.smoothstep(time,98,144))
    const data={kt,ft,bank,hdg,time,power,rpm:8+power*18,fpm:climb*196.85}
    for(const move of pointers)move(data)
    gps.draw(time,kt,ft,hdg,position.x,position.z,yaw)
  }
  return {update,label:gps.label}
}
