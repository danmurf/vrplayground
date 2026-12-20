import * as T from 'three'
import {painted,playbills} from './signs.js'

const dark=0x20292e,silver=0xbec3c5,white=0xffffff
export function theatre(b){
  const {box,rod,local,panel,profile,block,mat:{plain,buff,brick,glass,glazing,wood,stone}}=b
  const poster=playbills(b)
  const letters=painted(b,1024,180,g=>{
    g.fillStyle='white';g.font='900 150px Arial'
    g.fillText('MERCURY',512,100,990)
  },true)
  function name(x,y,z,w,ink=white){
    panel(letters,0x151c22,x+.039,y-.042,z,w,w*.176)
    panel(letters,ink,x,y,z+.047,w,w*.176)
  }
  // Recessed foyer with overhead lights, staircase, bar and layered glazing.
  function screen(x,y,z,w,h,count,frame){
    panel(glazing,0x425361,x,y,z,w,h)
    for(let j=0;j<=count;j++)box(plain,frame,x-w/2+w*j/count,y,z+.014,.064,h,.15)
    for(const side of [-1,1])box(plain,frame,x,y+side*h/2,z,w,.094,.15)
  }
  function doors(x){
    box(plain,dark,x,1.4,.12,3.66,2.79,.22)
    for(const s of [-1,1]){
      box(glass,0x344747,x+s*.85,1.39,.26,1.58,2.54,.09)
      box(plain,silver,x+s*.21,1.21,.37,.035,.56,.042)
      for(const y of [.94,1.47])box(plain,silver,x+s*.21,y,.33,.038,.036,.12)
      for(let j=0;j<6;j++)box(plain,white,x+s*(j*.23+.24),1.53,.315,.037,.037,.01)
    }
  }
  function bay(x,w,n){
    box(plain,0x514740,x,3.45,-.086,w,6.9,.11)
    for(const y of [1.64,5.91])screen(x,y,0,w,3.2,n,dark)
    box(plain,0x989b9c,x,3.77,.04,w,1.04,.13)
    for(let i=1;i<n;i++){
      const u=x+w*(i/n-.5)
      box(plain,0xddd4bf,u+.21,2.9,-.01,.22,.05,.023)
      box(plain,0xddd4bf,u-.16,7.04,-.01,.22,.05,.023)
    }
  }
  // The frontage and the two side walls meet in a wedge, not a cuboid.
  local(-42,7,Math.PI-.415,()=>{
    block(-.8,-4.5,37.65,9)
    box(brick,0xb69e8d,0,4,-10,36,8,5)
    block(0,-10.74,36,3.52)
    // The glazed return faces Balkerne Gate. End the mullions on a brick pier.
    local(18,-3.78,Math.PI/2,()=>{
      screen(0,5.65,0,7.56,3.63,6,silver)
      screen(0,1.68,0,7.56,3.28,5,dark)
      box(plain,silver,0,3.57,.02,7.64,.52,.29)
      box(plain,silver,0,7.66,.04,7.81,.24,.56)
      box(plain,dark,0,.09,.025,7.64,.2,.17)
      box(brick,0xe3c5af,3.83,3.93,0,.65,8,.41)
      box(plain,silver,3.83,7.99,0,.8,.09,.54)
      for(const x of [-3.74,3.45])box(plain,silver,x,3.77,.01,.14,7.55,.19)
      for(const y of [1.05,1.48])for(let j=0;j<30;j++){
        box(plain,white,-3.65+j*.23,y,.04,.058,.057,.012)
      }
    })
    for(const y of [0,3.48,7.55])box(plain,0xc2beb5,5,y,-3.64,26,.23,7.65)
    box(wood,0xe0b997,4,4.96,-7.29,26,2.89,.2)
    for(let i=0;i<13;i++){
      const x=-6+i*1.94
      box(plain,0xc0b59f,x,3.8,-4.43,.12,7.54,.12)
      for(const y of [3.17,7.14])box(plain,0xffedbf,x,y,-1.32,1.31,.08,.15)
      for(let j=0;j<3;j++)box(wood,0xf4dac3,x,4.1+j*.68,-7.1,1.9,.041,.12)
    }
    for(let j=0;j<20;j++){
      const x=-4+j*.29,y=.13+j*.17
      box(wood,0xe5d3ba,x,y,-3.2,.32,.12,1.8)
      if(j%2===0)rod(plain,silver,[x,y,-2.33],[x,y+.97,-2.33],.021)
    }
    rod(plain,silver,[-4,1.1,-2.33],[1.51,4.33,-2.33],.034)
    // Handrail inside the upper foyer, downlights and café pendants.
    rod(plain,dark,[-9.7,4.61,-.65],[17.88,4.61,-.65],.033)
    for(let j=0;j<22;j++)box(plain,silver,-9.54+j*1.28,4.1,-.65,.032,1.03,.032)
    for(let j=0;j<6;j++){
      const x=3.5+j*2.49
      rod(plain,dark,[x,3.46,-2.84],[x,2.38,-2.84],.012)
      rod(plain,0xdba760,[x,2.18,-2.84],[x,2.41,-2.84],.27,.32,12)
      rod(plain,0xffedba,[x,2.14,-2.84],[x,2.18,-2.84],.25,1,12)
    }
    box(wood,white,13,.54,-2.91,8,1.12,1.12)
    box(plain,dark,13,1.14,-2.91,8.23,.09,1.32)
    for(let i=0;i<8;i++){
      rod(plain,dark,[9.6+i,.05,-1.64],[9.6+i,.77,-1.64],.043)
      box(wood,white,9.6+i,.77,-1.64,.38,.06,.37)
    }
    screen(4.1,5.65,0,27.8,3.63,23,silver)
    screen(7.6,1.68,0,20.8,3.28,15,dark)
    box(plain,silver,4.1,3.57,.018,27.85,.52,.32)
    box(plain,silver,4.1,7.66,.05,28,.24,.58)
    for(let j=0;j<39;j++)box(plain,silver,-9.7+j*.72,7.88,0,.035,.23,.033)
    box(plain,dark,4.1,7.99,0,28,.036,.035)
    doors(9)
    box(plain,dark,9,3.14,.51,9.9,.17,1.23)
    name(9,3.66,.22,3.48)
    for(const x of [4.2,13.8])rod(plain,dark,[x,3,1.03],[x,3.73,.08],.024)
    box(brick,0xd9c1ba,-6.28,1.58,-.12,7.08,3.3,.28)
    box(plain,silver,-6.28,3.48,0,7.08,.73,.31,0,.057)
    for(let j=0;j<5;j++){
      const x=-8.95+j*1.54
      rod(plain,dark,[x,2.81,.02],[x,2.81,.39],.021)
      box(plain,dark,x,2.78,.4,.29,.094,.13)
    }
    box(buff,0xffe3bc,-14.73,4.61,-.19,9.87,9.35,.31)
    box(plain,silver,-14.73,9.31,-.19,9.99,.12,.56)
    bay(-16.31,4.58,5)
    for(let i=0;i<7;i++)poster(i,-12.65+i*1.405,1.57,.07,.91,1.46)
    for(const x of [-18.94,-13.66,-10.06]){
      box(buff,0xffedc5,x,4.16,.025,.31,8.47,.15)
    }
    for(const y of [7.72,8.81]){
      rod(plain,silver,[-19.6,y,0],[-19.94,y+.15,.29],.035)
      rod(plain,dark,[-19.94,y+.11,.29],[-19.94,y-.06,.29],.106,.63)
    }
    // Small verdigris figure on the projecting west end of the canopy.
    box(plain,dark,18.64,7.53,0,1.35,.19,1.13)
    const bronze=0x46766b
    const pose=[[19,7.64],[18.89,8.14],[18.97,8.56],[18.86,9.02]]
    function limb(a,c,r){rod(plain,bronze,[...a,0],[...c,0],r,.72)}
    for(let j=0;j<3;j++)limb(pose[j],pose[j+1],[.077,.108,.16][j])
    limb(pose[2],[19.32,8.34],.092);limb([19.32,8.34],[19.64,8.57],.069)
    limb(pose[3],[18.56,9.33],.071);limb([18.56,9.33],[18.48,9.66],.057)
    limb(pose[3],[19.19,8.88],.067);limb([19.19,8.88],[19.46,9.04],.051)
    b.add(new T.SphereGeometry(.132,10,7),plain,bronze,18.88,9.18,0)
    for(const s of [-1,1])limb([18.88,9.25],[18.88+s*.24,9.45],.069)
  })
  // East elevation along the road. Three gables with pointed clerestories,
  // timber infill, tall recessed windows, poster cases and projecting eaves.
  local(-24,15,Math.PI/2,()=>{
    block(-19,-11,38,22)
    box(buff,0xfce2b9,-19,4.24,-11.23,38,8.6,22)
    box(buff,0xffe7bf,-6.5,4.61,-.215,13,9.35,.29)
    box(plain,silver,-6.5,9.31,-.18,13.12,.12,.56)
    for(const x of [-2.56,-6.26,-9.96])bay(x,3.27,3)
    doors(-6.26);name(-6.26,8.52,.045,5.15,0x1b2226)
    box(plain,dark,-12.37,1.26,-.04,.98,2.65,.19)
    for(let i=0;i<10;i++)box(plain,0x4c5150,-12.37,1.75+i*.051,.062,.65,.027,.04)
    for(let i=0;i<3;i++){
      const x=-17.18-i*8.32
      box(buff,0xffe5ba,x,3.83,-.18,8.31,7.8,.22)
      profile([[-3,0],[0,1.93],[3,0]],stone,0xe3dfd8,x,8.35,-4,8.35)
      profile([[-2.95,0],[0,1.84],[2.95,0],[0,-1.64]],glass,0x32454d,x,8.16,.08,.08)
      box(plain,silver,x,8.21,.16,5.95,.064,.14)
      box(plain,silver,x,8.29,.16,.056,3.44,.11)
      box(glass,0x2f3b3d,x,3.69,.02,.91,5.58,.11)
      for(const y of [.88,3.6,6.44])box(plain,silver,x,y,.14,1.04,.086,.15)
      for(const s of [-1,1]){
        box(plain,0xc7c6bb,x+s*1.58,9.43,0,3.78,.24,2.24,0,-s*.54)
        box(plain,0x676665,x+s*1.58,9.58,0,3.8,.052,2.28,0,-s*.54)
        box(plain,0xbdbbb2,x+s*3.66,8.46,0,1.1,.28,2.25)
        box(brick,0xc78674,x+s*1.76,7.13,.03,2.99,.13,.13,0,s*.5)
        box(wood,0xbba696,x+s*3.59,4.09,0,8.22,1.02,.11,0,Math.PI/2)
        for(let j=0;j<9;j++)for(const [y,h] of [[2.48,5.02],[7.28,1.77]]){
          box(wood,j%3?0xffe2c4:0xd0c0a8,x+s*(3.14+j*.11),y,.08,.066,h,.076)
        }
        for(const dx of [-.49,.49])box(plain,silver,x+s*3.59+dx,5.7,.14,.052,1.43,.074)
        box(plain,silver,x+s*.51,3.69,.12,.074,5.65,.13)
        rod(plain,0x646962,[x+s*3.94,.12,.23],[x+s*3.94,8.38,.23],.056)
        box(glass,0x334145,x+s*3.59,5.69,.085,.98,1.38,.11)
        box(plain,silver,x+s*4.13,4.13,.12,.15,8.36,.17)
      }
      poster(i+2,x+1.78,3.64,.1,1.64,3.45)
      box(plain,silver,x+1.78,5.99,.16,.26,.14,.42)
    }
    for(let j=0;j<23;j++){
      const x=-j*1.71
      rod(plain,0xbfc2bf,[x,-.06,1.58],[x,.81,1.58],.052,1,10)
      block(x,1.58,.105,.105)
    }
  })
  box(brick,0xc19781,-54,3.89,15.1,11,7.9,7.35)
  block(-54,15.1,11,7.35)
  box(stone,0x746f64,-44,8.13,28,18,10,19,.34)
  box(plain,0x5a5a55,-44,13.2,28,18.4,.27,19.4,.34)
  box(brick,0xc19781,-52,4,36,15,8.1,35)
  block(-52,36,15,35)
}
