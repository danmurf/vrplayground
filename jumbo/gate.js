import * as T from 'three'
import {painted} from './signs.js'

const cream=new T.Color(1.92,1.86,1.67),black=0x222321,white=0xfff8e8
const pi=Math.PI

function pubSigns(b){
  const fascia=painted(b,768,236,g=>{
    g.fillStyle='#14211f';g.fillRect(0,0,768,236)
    g.strokeStyle='#d5ad75';g.lineWidth=4;g.strokeRect(12,12,744,212)
    g.fillStyle='#f6e8cc';g.font='bold 52px Georgia';g.fillText('REAL ALES',384,79)
    g.font='italic 43px Georgia';g.fillText('Beer Garden',384,161)
  })
  const name=painted(b,1024,550,g=>{
    g.fillStyle='#221f19';g.font='bold 86px Georgia'
    g.fillText('THE',512,65)
    g.font='bold 119px Georgia'
    for(const [i,char] of [...'HOLE IN THE'].entries()){
      const a=(i-5)*.157
      g.save();g.translate(512+645*Math.sin(a),865-645*Math.cos(a))
      g.rotate(a);g.fillText(char,0,0);g.restore()
    }
    g.fillText('WALL',512,466)
  },true)
  function board(lines){
    return painted(b,384,640,g=>{
      g.fillStyle='#192326';g.fillRect(0,0,384,640)
      g.strokeStyle='#dfa764';g.lineWidth=3;g.strokeRect(13,13,358,614)
      g.fillStyle='#eee7d4';g.font='italic 25px Georgia'
      g.fillText('The Hole in the Wall',192,51)
      lines.forEach((line,i)=>{
        g.font=i%2?'italic 33px Georgia':'bold 56px Georgia'
        g.fillStyle=['#fff6d9','#dfab76','#9ed4ce','#deb67b'][i%4]
        g.fillText(line,192,128+i*93,330)
      })
      g.fillStyle='#e6b962';g.fillText('•  ◆  •',192,586)
    })
  }
  return {name,fascia,events:board(['LIVE MUSIC','at the bar','QUIZ NIGHT','bring a team','POOL']),
    food:board(['WELCOME','real ales','CIDER','beer garden','OPEN'])}
}

function pub(b){
  const {box,block,local,rod,add,panel,profile,mat:{plain,brick,roof,glass,plaster,wood}}=b
  const {name,fascia,events,food}=pubSigns(b)
  const sphere=new T.SphereGeometry(1,12,8)
  // Small pelargonium heads. Cross the flowering stems to keep their
  // silhouettes when walking along the wall or looking down into the beds.
  const flowers=painted(b,256,256,g=>{
    for(let j=0;j<9;j++){
      const az=j*2.4,reach=Math.sqrt(j)*31
      const x=128+Math.cos(az)*reach,y=128+Math.sin(az)*reach
      g.save();g.translate(x,y);g.rotate(az)
      for(let k=0;k<5;k++){
        g.rotate(pi*.4)
        g.fillStyle=['#f4e6d9','#fff8ee','#dcb9ae','#fff7e4','#e1c4be'][k]
        g.beginPath();g.ellipse(0,17,12,18,.12,0,pi*2);g.fill()
      }
      g.fillStyle='#e3a343';g.beginPath();g.arc(0,0,5,0,pi*2);g.fill()
      g.restore()
    }
  },true)
  flowers.side=T.DoubleSide
  function blossom(x,y,z,i){
    const colour=[0xe93c54,0xffe1de,white,0xbd1848,0xf68c9d][i%5]
    rod(plain,0x465424,[x,y-.16,z],[x,y,z],.004,1,3)
    for(const angle of [0,pi/2])panel(flowers,colour,x,y,z,.107,.107,i+angle,-.42,i)
  }
  function sash(x,y,z,w=1.14,h=1.46){
    box(plain,black,x,y,z,w+.16,h+.19,.08)
    box(glass,0x273031,x,y,z+.06,w,h,.08)
    for(const s of [-1,1]){
      box(plain,white,x+s*w/2,y,z+.12,.07,h+.07,.08)
      box(plain,white,x,y+s*h/2,z+.12,w+.13,.076,.08)
      box(plain,white,x+s*w/6,y,z+.114,.025,h,.032)
    }
    box(plain,white,x,y,z+.154,w,.068,.077)
    box(plain,black,x,y-h/2-.09,z+.12,w+.3,.072,.22)
    box(plain,white,x,y+h/2+.106,z+.091,w+.24,.1,.13)
  }
  function basket(x,y,z){
    rod(plain,black,[x,y+.74,z],[x,y+.74,z+.53],.018)
    rod(plain,black,[x,y+.45,z],[x,y+.74,z+.49],.012)
    for(let i=0;i<3;i++){
      const a=i*2*pi/3
      rod(plain,black,[x,y+.74,z+.5],[x+.23*Math.cos(a),y,z+.5+.23*Math.sin(a)],.007)
    }
    rod(wood,0x775533,[x,y-.16,z+.5],[x,y,z+.5],.11,2.25,12)
    for(let j=0;j<7;j++){
      panel(b.leaves,0xa5bb76,x,y+.09,z+.5,.62,.48,j*2.4,.3,j*.34-1)
      blossom(x+.18*Math.cos(j),y+.091+.078*Math.sin(j*3.4),z+.5+.16*Math.sin(j),j)
    }
  }
  function lantern(x,y,z){
    rod(plain,black,[x,y+.34,z],[x,y+.34,z+.38],.026)
    rod(plain,black,[x,y+.17,z+.38],[x,y+.39,z+.38],.017)
    rod(plain,0xe9d2a3,[x,y-.21,z+.38],[x,y+.18,z+.38],.095,1.64,6)
    rod(plain,black,[x,y+.18,z+.38],[x,y+.31,z+.38],.206,.15,6)
    for(const s of [-1,1])rod(plain,black,[x+s*.086,y-.21,z+.38],[x+s*.14,y+.18,z+.38],.014)
  }
  function wing(w,d,h,rise){
    box(plaster,cream,0,h/2,-d/2,w,h+.12,d)
    block(0,-d/2,w,d)
    box(plain,black,0,.15,-d/2,w+.055,.39,d+.055)
    for(const s of [-1,1]){
      const slope=Math.atan2(rise,w*.5)
      box(roof,0x977861,s*w/4,h+rise/2,-d/2,Math.hypot(w/2,rise)+.37,.14,d+.42,0,-s*slope)
      box(plain,black,s*w/2,h-.08,-d/2,.18,.12,d+.44)
      profile([[-w/2,0],[0,rise],[w/2,0]],plaster,cream,0,h,-d/2+s*d/2,.12)
      rod(plain,black,[s*(w/2+.12),h-.07,.18],[0,h+rise,.18],.059)
    }
    rod(roof,0xb48e6c,[0,h+rise+.08,.23],[0,h+rise+.08,-d-.23],.121)
  }
  local(-81,-9.8,0,()=>{
    wing(4.4,10.2,5.43,2.18)
    panel(name,white,0,5.95,.113,3.25,1.78)
    sash(.53,1.94,.06,1.22,1.69)
    panel(fascia,white,.53,.673,.105,1.58,.49)
    basket(-1.21,3.52,0)
    rod(plain,black,[-2.13,0,.09],[-2.13,5.45,.09],.065)
    for(const z of [-5.7,-8.7]){
      box(plaster,cream,1.46,7.16,z,.79,3.33,.78)
      box(plain,0x676458,1.46,8.79,z,.93,.14,.91)
      for(const s of [-1,1])rod(brick,white,[1.46+s*.19,8.81,z],[1.46+s*.19,9.22,z],.13,.89)
    }
    // Entrance set in the east-facing return of the gable.
    local(2.2,-1.73,pi/2,()=>{
      panel(name,white,0,3.99,.095,3.21,1.71)
      for(const s of [-1,1]){
        rod(plain,black,[s*.55,4.94,.06],[s*.55,4.94,.55],.021)
        rod(plain,black,[s*.55,4.94,.55],[s*.55,4.83,.49],.074,1.45)
        rod(wood,0x6f4a32,[s*.82,2.66,.04],[s*.82,2.96,.52],.042)
      }
      box(plain,white,0,1.69,.09,1.46,2.37,.18)
      box(plain,0x182622,0,1.68,.208,1.23,2.24,.12)
      for(const s of [-1,1])for(const y of [1.04,1.78,2.44]){
        box(plain,0x0c1714,s*.268,y,.28,.43,.51,.055)
        box(y>2?glass:plain,0x29362d,s*.268,y,.318,.37,.45,.026)
      }
      box(plain,0xc7a258,0,1.37,.34,.41,.074,.059)
      add(sphere,plain,0xedc78b,-.47,1.56,.373,.059,.059,.059)
      for(let i=0;i<4;i++)box(b.mat.stone,0xc2b9a8,0,.05+.14*i,1.3-i*.33,1.73,.15,.364)
      for(const s of [-1,1]){
        box(brick,white,s*.98,.39,.77,.25,.88,1.57)
        box(b.mat.stone,white,s*.98,.87,.77,.3,.09,1.62)
      }
      block(0,.78,2.23,1.64,false)
      box(wood,0x5d5344,0,2.98,.27,2.74,.081,.62)
      panel(food,white,1.16,1.92,.1,.46,1.65)
      basket(-1.16,2.14,.09)
    })
  })
  local(-71.45,-16.71,pi/2,()=>wing(6.9,7.38,5.43,1.67))
  local(-75.13,-13.26,0,()=>{
    for(const x of [-1.96,1.19])for(const y of [1.55,4.28])sash(x,y,0)
    rod(plain,black,[-.53,0,.11],[-.53,5.38,.11],.064)
    box(wood,0x74513b,.02,1.59,.07,.88,1.55,.08)
    panel(events,white,.02,1.59,.118,.81,1.49)
    basket(.36,2.88,.09)
    rod(plain,black,[3.49,0,.11],[3.49,5.39,.11],.056)
    for(const x of [-.53,3.49])for(const y of [.42,2.7,5.09]){
      rod(plain,black,[x,y,.11],[x,y+.051,.11],.079)
      box(plain,black,x,y,.037,.21,.051,.071)
    }
    for(let j=0;j<16;j++){
      const x=-3.2+j*.41
      rod(plain,black,[x,2.78,.11],[x,2.68,.11],.015)
      add(sphere,plain,0xf6d7a1,x,2.655,.11,.038,.045,.038)
    }
    for(let i=0;i<8;i++)box(plain,black,-3.35+i*.86,2.79,.055,.87,.027,.058)
  })
  local(-71.45,-16.71,pi/2,()=>{
    panel(food,white,2.24,1.9,.099,1.02,1.7)
    sash(.4,4.26,.079)
    sash(-1.92,1.69,.079)
    sash(.4,1.69,.079)
    basket(1.63,3.1,0)
    lantern(-1.92,3.12,0)
  })
  local(-83.2,-14.9,-pi/2,()=>{
    for(const x of [-2.96,.18,3.35])sash(x,4.14,.05)
    for(const x of [-2.96,3.35])sash(x,1.71,.05)
    box(plain,black,.18,1.12,.048,1.32,2.32,.16)
    for(let j=0;j<7;j++)box(wood,0x5f5347,-.29+j*.157,1.11,.14,.149,2.18,.051)
    lantern(-.88,2.42,.09)
    rod(plain,black,[4.84,0,.13],[4.84,5.4,.13],.061)
  })
  // Courtyard wall, coach house, fixed tables, folded parasols and globe lamps.
  box(brick,0xc8a38d,-64.41,.62,-14.01,9.89,1.33,.34)
  box(brick,0xeccab0,-64.41,1.32,-14.01,9.98,.16,.38)
  block(-64.41,-14.01,9.9,.38)
  box(plaster,cream,-65.44,1.38,-21.16,12.17,2.88,3)
  box(b.mat.stone,0x5a605f,-65.44,3.38,-20.78,12.36,.18,3.06,0,0,.55)
  block(-65.44,-21.16,12.2,3.1)
  for(let j=0;j<14;j++)box(plain,0xd5c5af,-65.44,.13+j*.19,-19.63,12,.024,.06)
  for(const x of [-67.94,-64.76,-61.52]){
    const z=-16.42
    block(x,z,2.43,2.52)
    box(wood,white,x,.84,z,1.67,.102,.94)
    for(const s of [-1,1]){
      box(wood,0xb29b80,x,.47,z+s*.77,1.79,.1,.32)
      for(const side of [-1,1])box(wood,white,x+.53*s,.39,z+side*.47,.13,.94,.11,0,0,-side*.49)
    }
    rod(plain,0x42271c,[x,0,z],[x,2.91,z],.04)
    rod(plain,0x834354,[x,1.54,z],[x,2.85,z],.32,.31,10)
    rod(plain,0xedd5ba,[x,1.62,z],[x,1.72,z],.315,.959,10)
    rod(plain,0xe0b5a3,[x,2.72,z],[x,2.98,z],.155,.14,10)
  }
  for(let j=0;j<5;j++){
    const x=-68.42+j*1.97
    box(wood,0x59402d,x,1.54,-14.03,1.58,.37,.32)
    box(plain,black,x,1.71,-14.03,1.63,.045,.36)
    for(let i=0;i<18;i++){
      const u=x-.71+i*.083,y=1.72+.14*b.random()
      panel(b.leaves,0x9bb75f,u,y,-14,.62,.65,i*.55,b.random())
      blossom(u,y+.08,-13.91+.03*Math.sin(i*4),i+j)
    }
  }
  for(const x of [-69.6,-61.29]){
    block(x,-13.61,.18,.18)
    rod(plain,black,[x,0,-13.61],[x,3.36,-13.61],.077,.58)
    add(sphere,plain,white,x,3.45,-13.61,.216,.219,.216)
    rod(plain,black,[x,3.42,-13.61],[x,3.46,-13.61],.234,1,20)
  }
}

function romanWall(b){
  const {box,local,profile,block,random,add,mat:{ruin,brick,plain}}=b
  const stone=new T.DodecahedronGeometry(1,0)
  const flint=new T.IcosahedronGeometry(1,0)
  const colours=[0x998e80,0xbdad9b,0x88837d,0xece2ca,0xaaa198,0xaea799]
  const plaque=painted(b,768,448,g=>{
    g.fillStyle='#222a2a';g.fillRect(0,0,768,448)
    g.strokeStyle='#c2ab76';g.lineWidth=4;g.strokeRect(12,12,744,424)
    g.fillStyle='#e5d8bc';g.font='bold 64px Georgia';g.fillText('BALKERNE GATE',384,94)
    g.font='italic 45px Georgia';g.fillText('Roman Colchester',384,174)
    g.font='32px Georgia'
    g.fillText('This passage survives from the west gate',384,275)
    g.fillText('of the Roman town of Camulodunum.',384,326)
  })
  local(-81.6,-4.85,pi/2,()=>{
    // Layered flint and tile, irregular broken parapet and recessed second arch.
    // Leave the surviving northern passage open through the full wall.
    block(-7.94,.03,13.55,3.73)
    box(ruin,0xb3a292,-7.94,1.92,.025,13.55,3.98,3.76)
    block(1.79,.03,1.26,3.73)
    box(ruin,0xb6a798,1.79,1.94,.025,1.26,3.98,3.76)
    const curve=Array.from({length:25},(_,i)=>[1.17*Math.cos(pi*i/24),1.17*Math.sin(pi*i/24)])
    profile([...curve,[-1.17,1.61],[1.17,1.61]],ruin,0xcbbca6,0,2.31,0,3.78)
    for(const s of [-1,1]){
      // Return the tile courses into the passage and line its barrel vault.
      for(let i=0;i<5;i++){
        box(brick,0xcb9d87,s*1.157,.3+i*.45,0,.04,.063,3.75)
      }
      for(let i=0;i<12;i++){
        const a=pi*(i+.5)/24
        box(ruin,0x867b6f,s*1.178*Math.cos(a),2.31+1.178*Math.sin(a),0,.069,.161,3.76,0,s*a)
      }
      for(const centre of [0,-4.25]){
        if(centre)box(ruin,0x67564c,centre,1.15,s*1.921,2.3,2.34,.12)
        for(let j=0;j<29;j++){
          const a=pi*(j+.5)/29
          const r=1.36+random()*.024
          box(brick,j%3?0xc28c79:0xe9b39d,centre+r*Math.cos(a),2.31+r*Math.sin(a),s*1.94,.416+random()*.069,.136,.22+random()*.05,0,a)
        }
      }
      for(let i=0;i<7;i++){
        const y=.33+i*.526
        for(let j=0;j<35;j++){
          const x=-10.9+j*.382
          if(Math.abs(x)<1.37||Math.abs(x+4.25)<1.24||random()<.23)continue
          for(const offset of [0,.069]){
            box(brick,random()>.5?0xf1b59d:0xbd9b8c,x,y+.051*Math.sin(x*2)+offset,s*1.904,.376,.054,.174,0,random()*.081-.04)
          }
        }
      }
      for(let i=0;i<1250;i++){
        const x=2.35-random()*16.89,y=random()*3.98
        if(Math.hypot(x,Math.max(0,y-2.31))<1.35||Math.hypot(x+4.25,Math.max(0,y-2.31))<1.31)continue
        const width=.056+random()*.115
        add(flint,ruin,colours[i%colours.length],x,y,s*1.896,width,.05+random()*.097,.064+random()*.066,
          new T.Euler(random()*.57,random()*.32,random()-.5))
      }
      for(let j=0;j<76;j++){
        const x=2.22-j*.222,h=.17+random()*.23+.21*Math.sin(x*1.7)
        add(stone,ruin,0xb7ac96,x,3.93+h*.38,s*1.72,.41,h,.33,new T.Euler(.13,0,random()))
        if(Math.sin(x*1.62)+random()*2>1.04){
          for(let k=0;k<3;k++){
            b.panel(b.leaves,k%2?0x768e61:0xafbb77,x,3.87+random()*.31,s*2.06,
              .61+random()*.54,.53+random()*1.29,random(),0,pi+random())
          }
        }
      }
    }
    for(let j=0;j<55;j++){
      const x=2.16-j*.31,h=.18+random()*.21
      add(stone,ruin,0x95856a,x,3.89,0,.44,h,2.22)
    }
    block(-32,0,35,2.7)
    box(ruin,0xc1b5a9,-32,1.92,0,35,4,2.7)
    box(plain,0x3e3b35,-4.25,1.31,2.03,1.07,.69,.08)
    b.panel(plaque,white,-4.25,1.31,2.08,1.04,.65)
  })
}

export function balkerneGate(b){
  pub(b)
  romanWall(b)
  const {box,rod,block,mat:{plain,brick,grass}}=b
  // Footway and rail on the edge of Balkerne Hill.
  b.tree(-96,-8,11,4.9)
  b.tree(-100,-1,13,5)
  b.tree(-98,-18,9,4.1)
  box(grass,0xb4c975,-98,-.063,3,8,.06,53)
  box(plain,black,-94.14,.95,-1,.055,.066,47)
  box(plain,black,-94.14,.18,-1,.045,.051,47)
  for(let j=-23;j<22;j+=.2)box(plain,black,-94.14,.44,j,.025,1.06,.024)
  block(-94.14,-1,.12,47)
  for(let i=0;i<140;i++){
    b.panel(b.leaves,0x98b477,-94.87,.69+b.random()*.39,-22+i*.21,2.42,2.27,b.random()*pi,b.random()-.5)
  }
  box(brick,0xb09d89,-94.14,.025,-1,.31,.19,47)
  for(const z of [-14,1,15,29]){
    box(brick,0xdab8a6,-113,3.5,z,12,9,14.8)
    box(plain,0x554e46,-113,8.14,z,13,.31,15)
    for(let j=-5;j<=5;j+=2.2)for(const y of [1.4,4.3,6.92]){
      box(b.mat.glass,0x39434a,-106.91,y,z+j,.12,1.73,1.17)
      box(plain,white,-106.89,y-.92,z+j,.21,.12,1.41)
      box(plain,white,-106.82,y+.34,z+j,.064,.071,1.18)
    }
  }
  for(const x of [-87,-91]){
    rod(plain,black,[x,0,-13],[x,1.12,-13],.064)
    block(x,-13,.13,.13)
  }
}
