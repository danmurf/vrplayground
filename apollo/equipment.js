import * as T from 'three'
import {models} from './models.js'

// A press photographer's 35 mm camera, long lens and aluminium tripod.
export function cameraStand(group,x,z,angle){
  const base=new T.Group();group.add(base)
  base.position.set(x,0,z);base.rotation.y=angle
  const {add,beam,flush}=models(base,true)
  const black=0x222328,silver=0xc1c1b9,dark=0x414445
  for(let j=0;j<3;j++){
    const a=j*Math.PI*2/3
    const pt=k=>[Math.cos(a)*k,1.31-k*2.36,Math.sin(a)*k]
    beam(pt(.03),pt(.55),.032,silver,true)
    beam(pt(.03),pt(.31),.045,dark,true)
    beam(pt(.29),pt(.325),.052,black,true)
    beam(pt(.525),pt(.553),.043,black,true)
    beam([0,.84,0],pt(.27),.014,silver,true)
  }
  add('tube',silver,0,1.15,0,.035,.75,.035)
  add('tube',black,0,1.25,0,.15,.084,.15)
  add('tube',black,0,1.48,0,.098,.105,.098)
  beam([0,1.49,0],[.076,1.33,.34],.014,silver,true)
  beam([.076,1.33,.34],[.1,1.3,.41],.032,black,true)
  add('box',dark,0,1.536,0,.09,.025,.12)
  add('box',black,0,1.583,.186,.16,.101,.069)
  add('box',silver,0,1.625,.186,.162,.024,.07)
  add('box',silver,0,1.538,.186,.162,.008,.07)
  add('box',black,0,1.64,.19,.062,.043,.072)
  add('box',silver,0,1.662,.19,.032,.008,.04)
  add('box',dark,0,1.634,.222,.048,.035,.018)
  add('box',black,0,1.634,.232,.035,.022,.005)
  for(const side of [-1,1]){
    add('tube',dark,side*.057,1.643,.18,.033,.014,.033)
    add('tube',silver,side*.057,1.651,.18,.025,.004,.025)
  }
  for(const [a,b,r,color] of [[.13,.16,.084,silver],[-.21,.13,.086,black],[.04,.09,.093,dark],[-.09,-.02,.095,dark],[-.16,-.09,.098,black],[-.25,-.16,.113,black],[-.28,-.25,.113,silver],[-.38,-.28,.141,black]]){
    beam([0,1.591,a],[0,1.591,b],r,color,true)
  }
  for(const z of [.1,.035,-.019,-.11,-.156,-.21,-.31])beam([0,1.591,z],[0,1.591,z+.003],z<-.28?.143:z<-.16?.114:.099,silver,true)
  beam([0,1.591,-.38],[0,1.591,-.381],.118,0x17334a,true)
  // Camera strap.
  for(const side of [-1,1]){
    beam([side*.081,1.615,.19],[side*.124,1.19,.225],.012,0x513220)
    beam([side*.124,1.19,.225],[0,1.13,.21],.012,0x513220)
  }
  flush()
}

export function picnic(group){
  const {add,beam,flush}=models(group,true)
  // Folding aluminium lawn chairs with woven two-tone straps.
  for(const [x,z,color] of [[-3.5,2.9,0x49887c],[-2.5,3.2,0xcc6339],[4.6,1,0x668994],[5.6,1.6,0xc59945],[-6,-2,0x879a69]]){
    for(const d of [-.31,.31]){
      beam([x+d,.02,z-.31],[x+d,.65,z+.27],.029,0xb7b9b8,true)
      beam([x+d,.02,z+.31],[x+d,.65,z-.31],.029,0xb7b9b8,true)
      beam([x+d,.4,z+.23],[x+d,1.04,z+.38],.025,0xb7b9b8,true)
      add('box',0xf5e2bd,x+d,.66,z,.056,.032,.59)
    }
    for(let j=0;j<9;j++){
      const c=j%3?color:0xf2eed5
      add('box',c,x-.26+j*.065,.41,z,.058,.023,.51)
      add('box',c,x-.26+j*.065,.73,z+.3,.058,.62,.024,[.23,0,0])
    }
    for(let j=0;j<6;j++)add('box',j%2?color:0xf2eed5,x,.5+j*.086,z+.24+j*.02,.58,.052,.028,[.23,0,0])
  }
  for(const [x,z] of [[-1.53,3.1],[3.9,.78]]){
    add('box',0x982c1c,x,.19,z,.63,.36,.36)
    add('box',0xf6edda,x,.394,z,.66,.065,.38)
    add('box',0xb9b8b3,x,.34,z-.19,.065,.125,.018)
    add('tube',0xe6d9bb,x+.18,.595,z,.091,.34,.091)
    add('tube',0x882c21,x+.18,.758,z,.094,.069,.094)
  }
  flush()
}
