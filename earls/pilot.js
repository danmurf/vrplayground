import * as T from 'three'
import {parts} from './materials.js'

const skin=0xb97450,ink=0x15191e,metal=0x999f9e,shirt=0x345b71

function headset(head){
  const {ball,rod,box,add,flush}=parts(head,new T.MeshPhongMaterial({shininess:22}))
  for(const s of [-1,1]){
    ball(ink,s*.096,0,.014,.041,.126,.095)
    ball(0x657566,s*.115,0,.014,.046,.112,.088)
    ball(0x455548,s*.132,-.002,.014,.022,.087,.066)
    ball(0x202524,s*.14,0,.014,.013,.056,.041)
    for(const z of [-.027,.055]){
      rod(metal,[s*.1,.078,.014],[s*.123,.023,z],.0028)
      ball(ink,s*.124,.021,z,.009,.014,.013)
    }
    rod(ink,[s*.11,.05,.014],[s*.101,.1,.014],.008)
    rod(metal,[s*.103,.081,.014],[s*.092,.117,.014],.004)
    // Tinted lenses and temples.
    ball(0x12191f,s*.044,.009,-.096,.09,.063,.046)
    ball(0x293946,s*.044,.011,-.099,.088,.055,.046)
    rod(ink,[s*.085,.024,-.091],[s*.094,.007,.007],.006)
  }
  rod(ink,[-.028,.018,-.111],[.028,.018,-.111],.005)
  add(new T.TorusGeometry(.114,.01,10,40,Math.PI),ink,0,.046,.014,1,.95,2.36)
  rod(ink,[.126,-.023,-.013],[.109,-.056,-.093],.004)
  rod(ink,[.109,-.056,-.093],[.04,-.067,-.137],.004)
  ball(ink,.034,-.067,-.137,.048,.027,.026)
  flush()
}

export function pilot(plane){
  const {box,ball,rod,flush}=parts(plane)
  const x=-.56
  ball(shirt,x,-.352,.016,.422,.536,.301)
  rod(skin,[x,-.184,0],[x,-.047,0],.067)
  ball(0x203a50,x,-.134,0,.207,.074,.193)
  for(const s of [-1,1]){
    ball(0x436c81,x+s*.066,-.151,-.068,.098,.026,.124,[.38,0,-s*.34])
    ball(0x213346,x+s*.103,-.599,-.213,.194,.17,.556)
    rod(0x233044,[x+s*.1,-.604,-.443],[x+s*.1,-.884,-.479],.071)
    box(ink,x+s*.112,-.308,-.114,.055,.435,.024,[.26,0,-s*.17])
    box(metal,x+s*.111,-.343,-.122,.063,.043,.022,[.26,0,-s*.17])
    box(ink,x+s*.111,-.343,-.134,.047,.027,.008,[.26,0,-s*.17])
    box(0x574c3a,x+s*.136,-.166,-.066,.005,.103,.011,[.27,0,-s*.17])
  }
  // A lead loops down from the headset to the intercom.
  const cable=new T.CatmullRomCurve3([[-.44,-.048,.026],[-.415,-.09,.093],[-.34,-.32,.115],[-.303,-.51,.026],[-.286,-.653,-.17]].map(p=>new T.Vector3(...p)))
  plane.add(new T.Mesh(new T.TubeGeometry(cable,32,.004,8),new T.MeshLambertMaterial({color:ink})))
  const head=new T.Group()
  head.position.set(x,-.02,0);plane.add(head)
  const features=parts(head)
  features.ball(skin,0,0,0,.183,.246,.219)
  features.ball(skin,0,-.056,-.028,.158,.134,.162)
  features.ball(skin,0,-.019,-.104,.039,.053,.049,[.24,0,0])
  features.ball(0x783b30,0,-.068,-.105,.067,.009,.013)
  features.ball(0x352820,0,.049,.025,.205,.187,.218)
  features.ball(0x483529,0,.09,-.024,.188,.086,.153)
  for(let i=0;i<12;i++){
    const a=(i-6)*.16
    features.ball(0x42332b,.085*Math.sin(a),.095,-.025-.05*Math.cos(a),.031,.042,.057,[.23,0,-.36])
  }
  features.flush();headset(head)
  const elbow=[-.744,-.427,-.114]
  for(const [a,b] of [[[-.716,-.213,0],elbow],[[-.401,-.211,0],[-.347,-.437,-.131]]]){
    ball(shirt,...a,.16,.169,.148)
    rod(shirt,a,b,.071)
    rod(0x28495b,b,[b[0],b[1]+.027,b[2]+.012],.073)
    ball(shirt,...b,.14,.139,.14)
  }
  rod(skin,[-.347,-.437,-.131],[-.311,-.604,-.403],.044)
  ball(skin,-.311,-.595,-.403,.088,.093,.097)
  for(let i=0;i<4;i++)ball(skin,-.27,-.62+i*.016,-.417,.023,.021,.069)
  rod(ink,[-.32,-.547,-.32],[-.319,-.563,-.347],.049)
  ball(metal,-.278,-.535,-.35,.035,.044,.045)
  ball(ink,-.272,-.532,-.351,.032,.036,.038)
  flush()

  const stick=new T.Group()
  stick.position.set(x,-.83,-.345);plane.add(stick)
  const grip=parts(stick)
  grip.rod(metal,[0,0,0],[0,.43,0],.016)
  grip.rod(ink,[0,.37,0],[0,.493,0],.025)
  grip.ball(skin,-.028,.43,.003,.08,.106,.088)
  for(let i=0;i<4;i++)grip.ball(skin,.001,.395+i*.02,-.021,.063,.024,.026)
  grip.ball(skin,.017,.456,.019,.035,.069,.026,[0,0,-.43])
  grip.flush()
  const arm=new T.Mesh(new T.CylinderGeometry(.036,.05,1,20),new T.MeshLambertMaterial({color:skin}))
  const hand=new T.Vector3(),start=new T.Vector3(...elbow),up=new T.Vector3(0,1,0)
  plane.add(arm)
  return (t,bank)=>{
    stick.rotation.z=bank*.57
    stick.rotation.x=.05*Math.sin(t*.19)
    hand.set(-.034,.43,.002).applyQuaternion(stick.quaternion).add(stick.position)
    arm.position.lerpVectors(start,hand,.5)
    arm.scale.y=hand.distanceTo(start)
    arm.quaternion.setFromUnitVectors(up,hand.sub(start).normalize())
    head.rotation.y=bank*2+.075*Math.sin(t*.31)
    head.rotation.x=-.048+.042*Math.cos(t*.42)
  }
}
