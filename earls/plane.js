import * as T from 'three'

// Coordinates in metres, relative to the right-seat eye point.
export function cockpit(plane){
  const cube=new T.BoxGeometry(),oval=new T.SphereGeometry(.5,20,14)
  const red=0xa92921,cream=0xf4ead7,black=0x181e24,leather=0x483830,skin=0xb76d48
  function part(shape,color,x,y,z,w,h,d,parent=plane){
    const m=new T.Mesh(shape,new T.MeshLambertMaterial({color}))
    m.scale.set(w,h,d);m.position.set(x,y,z);parent.add(m)
    return m
  }
  const box=(...a)=>part(cube,...a),ball=(...a)=>part(oval,...a)
  function rod(color,a,b,r){
    const start=new T.Vector3(...a),end=new T.Vector3(...b),mid=start.clone().lerp(end,.5)
    const m=part(new T.CylinderGeometry(r,r,start.distanceTo(end),10),color,...mid,1,1,1)
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize())
    return m
  }
  box(black,-.28,-.99,0,1.2,.1,2.2)
  for(const s of [-1,1]){
    const x=-.28+s*.6
    box(cream,x,-.64,0,.06,.64,2.12)
    box(black,x,-.32,0,.075,.035,2.14)
    box(red,x,-.37,0,.065,.04,2.1)
    box(cream,-.28+s*1.19,-.76,0,2.4,.16,1.58)
    const wing=new T.Group()
    wing.position.set(-.28+s*2.36,-.76,0);wing.rotation.z=s*.21
    plane.add(wing)
    box(cream,s*1.02,0,0,2.08,.13,1.47,wing)
    box(red,s*1.96,0,0,.22,.14,1.48,wing)
    box(red,s*.96,.067,-.47,2,.005,.11,wing)
    box(0x746959,s*.96,.067,.44,2,.005,.012,wing)
  }
  box(cream,-.28,-.55,1.65,1.12,.67,1.62)
  box(red,-.28,.01,2.34,.09,1.01,.65)
  box(cream,-.28,-.45,2.42,3,.08,.6)
  for(const z of [-.82,.42,1]){
    const points=[]
    for(let i=0;i<=32;i++){
      const a=i*Math.PI/32
      points.push(new T.Vector3(-.28+.61*Math.cos(a),-.32+.64*Math.sin(a),z+Math.sin(a)*(z<0?.35:.08)))
    }
    part(new T.TubeGeometry(new T.CatmullRomCurve3(points),36,.016,8,false),z<0?black:cream,0,0,0,1,1,1)
  }
  const glass=new T.Mesh(new T.SphereGeometry(1,36,18,0,Math.PI*2,0,Math.PI/2),
    new T.MeshBasicMaterial({color:0x99deff,side:T.BackSide,transparent:true,opacity:.045,depthWrite:false}))
  glass.scale.set(.68,.69,1.34);glass.position.set(-.28,-.32,0);plane.add(glass)
  ball(cream,-.28,-.61,-1.39,1.06,.74,1.58)
  ball(red,-.28,-.56,-2.12,.28,.28,.36)
  const prop=new T.Mesh(new T.CircleGeometry(.88,48),new T.MeshBasicMaterial({color:0x312f29,transparent:true,opacity:.058,depthWrite:false}))
  prop.position.set(-.28,-.56,-2.1);plane.add(prop)
  for(const x of [-.56,0]){
    box(leather,x,-.63,.04,.47,.17,.49)
    box(leather,x,-.34,.2,.48,.65,.13).rotation.x=.12
    ball(leather,x,-.025,.25,.29,.27,.15)
    box(leather,x,-.36,.83,.48,.66,.16)
  }
  box(black,-.28,-.44,-.68,1.12,.39,.29)
  box(0x414748,-.28,-.435,-.529,1.07,.34,.013)
  box(black,-.28,-.246,-.685,1.15,.039,.36)
  const needles=[]
  for(const x of [-.726,-.596,-.466,-.094,.036,.166])for(const y of [-.34,-.47]){
    const dial=document.createElement('canvas');dial.width=dial.height=128
    const c=dial.getContext('2d')
    c.translate(64,64);c.fillStyle='#101615';c.beginPath();c.arc(0,0,64,0,7);c.fill()
    c.fillStyle='#f5ecd8';c.font='12px monospace';c.textAlign='center'
    for(let i=0;i<50;i++){
      c.fillRect(-1,-58,2,i%5?5:11)
      if(!(i%5))c.fillText(i/5,0,-34)
      c.rotate(Math.PI/25)
    }
    const face=new T.Mesh(new T.CircleGeometry(.058,32),new T.MeshBasicMaterial({map:new T.CanvasTexture(dial)}))
    face.position.set(x,y,-.52);plane.add(face)
    const pivot=new T.Group();pivot.position.set(x,y,-.516);plane.add(pivot)
    box(0xffb354,0,.019,0,.003,.057,.003,pivot);needles.push(pivot)
  }
  for(let i=0;i<12;i++)box(i<3?red:cream,-.69+.074*i,-.57,-.5,.018,.027,.038)
  box(black,-.28,-.424,-.51,.212,.278,.043)
  const screen=document.createElement('canvas');screen.width=512;screen.height=384
  const map=new T.CanvasTexture(screen)
  const radio=new T.Mesh(new T.PlaneGeometry(.197,.148),new T.MeshBasicMaterial({map}))
  radio.position.set(-.28,-.394,-.487);plane.add(radio)
  function label(title){
    const c=screen.getContext('2d')
    c.fillStyle='#0b1c22';c.fillRect(0,0,512,384)
    c.textAlign='center';c.fillStyle='#f5b750';c.font='bold 48px monospace';c.fillText('EGSR   /   06',256,76)
    c.fillStyle='#b9f5dd';c.font='bold 56px Arial';c.fillText(title,256,181)
    c.font='39px Arial';c.fillText('TRIGGER   /   SPACE',256,258);c.fillText('GRIP   •   PLACES',256,335)
    map.needsUpdate=true
  }

  // Pilot, shoulder harness, headset and linked stick hand.
  const shirt=0x386575
  ball(shirt,-.56,-.344,.012,.419,.54,.308)
  rod(skin,[-.56,-.18,0],[-.56,-.04,0],.073)
  rod(black,[-.707,-.106,.02],[-.451,-.535,-.147],.027)
  const head=new T.Group();head.position.set(-.56,-.02,0);plane.add(head)
  ball(skin,0,0,0,.192,.264,.228,head)
  ball(0x382a21,0,.053,.031,.21,.194,.219,head)
  ball(skin,0,-.018,-.109,.037,.056,.043,head)
  ball(black,0,.008,-.091,.19,.062,.055,head)
  for(const s of [-1,1]){
    ball(0x344139,s*.107,0,.016,.055,.12,.103,head)
    box(black,s*.079,.009,-.035,.012,.015,.127,head)
    box(0x20303b,-.56+s*.112,-.596,-.229,.177,.157,.49)
  }
  part(new T.TorusGeometry(.12,.013,8,24,Math.PI),black,0,.02,.016,1,1,1,head)
  rod(black,[-.45,-.04,0],[-.51,-.087,-.129],.006)
  ball(black,-.51,-.087,-.129,.04,.025,.023)
  rod(shirt,[-.724,-.218,0],[-.748,-.424,-.12],.071)
  rod(skin,[-.748,-.424,-.12],[-.562,-.401,-.326],.043)
  rod(shirt,[-.398,-.215,0],[-.354,-.42,-.135],.068)
  rod(skin,[-.354,-.42,-.135],[-.298,-.532,-.431],.043)
  ball(skin,-.298,-.532,-.435,.09,.082,.103)
  const stick=new T.Group();stick.position.set(-.56,-.83,-.345);plane.add(stick)
  box(black,0,.241,0,.031,.482,.03,stick)
  ball(skin,0,.43,0,.094,.105,.08,stick)
  function update(speed,y,bank,t){
    needles.forEach((n,i)=>n.rotation.z=-2.3-i*.71-(i%2?speed*.055:y*.028))
    stick.rotation.z=bank*.57
    stick.rotation.x=.05*Math.sin(t*.19)
    head.rotation.y=bank*2+.075*Math.sin(t*.31)
  }
  return {update,label}
}
