import * as T from 'three'

const pi=Math.PI,white=0xffffff,metal=0x282b2b
export function streets(b){
  const {mat:{plain,tar,stone,grass,yard,brick,ruin,roof},box,add,profile,local,block,panel,rod,lettering,random}=b
  // Metres east and south from the tower. Balkerne Gardens turns twice
  // around the lawn on the way from Balkerne Passage to Church Street.
  function paving(m,tint,y,points){
    const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))
    add(new T.ShapeGeometry(shape).rotateX(-pi/2),m,tint,0,y,0)
  }
  box(yard,0xffffff,0,-.15,0,212,.2,200)
  const bend=new T.CatmullRomCurve3([[36,-41],[22,-17],[12,-12],[-8,-12],[-15,-11],
    [-20,-6],[-20.1,1],[-19,10],[-17,19],[-12,24],[-4,28],[0,35],[.4,47],[0,66]].map(([x,z])=>new T.Vector3(x,0,z)))
  function edge(distance){
    return Array.from({length:151},(_,i)=>{
      const p=bend.getPoint(i/150),d=bend.getTangent(i/150)
      return [p.x+distance*d.z,p.z-distance*d.x]
    })
  }
  function strip(m,tint,y,a,b){
    paving(m,tint,y,[...edge(a),...edge(b).reverse()])
  }
  strip(tar,0xfaf9f5,-.039,-3.15,3.15)
  paving(b.mat.paving,white,-.032,[[-76,-11],[-38,-11],[-23,-7.4],[-23,-1.4],[-38,-5.4],[-76,-5.4]])
  for(const z of [-11.21,-5.22])box(stone,0xffffff,-57,-.042,z,38,.024,.32)
  for(const s of [-1,1]){
    strip(stone,0xe3d8c9,-.023,3.12*s,3.38*s)
    for(const d of [2.8,2.98])strip(plain,0x97886a,-.029,d*s,(d+.073)*s)
  }
  paving(grass,0xc2ff86,-.015,[[-12.8,-8.3],[9,-8.3],[9,27],[-2,25],[-8,22],[-12,19],[-13,15]])
  box(tar,0x888887,0,0,0,16.9,.01,16.9)
  box(tar,0xc4c0b7,-10.5,.006,0,5,.02,2.32)
  box(tar,0x999898,22,-.065,0,26,.07,20)
  for(let j=-3;j<=3;j++)box(plain,0xcfcbbf,11.6,-.022,j*2.47,5.15,.01,.07)
  const glass=b.surface(1,new T.MeshBasicMaterial({vertexColors:true,combine:T.MixOperation,reflectivity:.49}))
  function windowBay(x,y,z,w,h,sash){
    box(plain,0x3d3531,x,y,z,w+.19,h+.19,.16)
    box(glass,[0x456078,0x30424b,0x696963,0x334557,0x465458][Math.floor(random()*5)],x,y,z+.09,w,h,.08)
    for(const s of [-1,1]){
      box(plain,sash,x+s*w/2,y,z+.15,.072,h+.1,.09)
      box(plain,sash,x,y+s*h/2,z+.15,w+.1,.075,.09)
    }
    box(plain,sash,x,y+.12,z+.16,w,.05,.085)
    if(h>1.5)box(plain,sash,x,y,z+.164,.04,h,.08)
    box(stone,white,x,y-h/2-.11,z+.16,w+.35,.125,.31)
  }
  function house(x,z,angle,w,h,d,m,color,tiles,floors){
    local(x,z,angle,()=>{
      block(0,-d/2,w,d)
      const rise=d*.37
      box(m,color,0,h/2,-d/2,w,h+.12,d)
      if(z===-18.25){
        box(stone,0xfffcf4,0,h/2,.01,3,h,.11)
        for(let j=0;j<3;j++)box(plain,0x523832,0,2.4+j*.43,.08,.18,.18,.08)
      }
      for(const s of [-1,1]){
        local(s*w/2,-d/2,s*pi/2,()=>profile([[-d/2,0],[d/2,0],[0,rise]],m,color,0,h,0,.14))
        box(roof,tiles,0,h+rise/2,-d/2+s*d/4,w+.38,.17,Math.hypot(d/2,rise)+.43,0,0,s*Math.atan2(rise,d/2))
      }
      box(plain,metal,0,h-.08,.2,w+.23,.16,.19)
      box(stone,0xb2a091,0,.28,0,w,.63,.12)
      rod(plain,metal,[w/2-.19,0,.14],[w/2-.19,h,.14],.066)
      const cols=Math.max(2,Math.floor(w/3))
      for(let col=0;col<cols;col++){
        const u=w*((col+.5)/cols-.5)
        for(let j=0;j<floors;j++){
          if(j===0&&col===1&&z!==-18.25){
            box(plain,0x233733,u,1.18,.08,1.25,2.4,.15)
            box(glass,0x577070,u,1.68,.17,.84,.91,.09)
            box(plain,0xb09d75,u,1,.18,.35,.08,.08)
            box(stone,white,u,2.45,.18,1.65,.15,.65)
          }else windowBay(u,1.65+j*h/floors,0,1.21,1.46,0xebe6d9)
        }
        if(floors===2&&col%2===0&&w>9){
          box(stone,white,u,h+.68,-.97,1.74,1.54,1.86)
          windowBay(u,h+.7,-.05,1.21,1.06,white)
          box(plain,metal,u,h+1.51,-.92,2,.1,2.23)
        }
      }
      box(brick,0xb4a38e,w*.33,h+rise,-d/2,1.08,2.72,.83)
      for(const u of [-.26,.26])rod(plain,0xb05d36,[w*.33+u,h+rise+1.36,-d/2],[w*.33+u,h+rise+1.88,-d/2],.15)
    })
  }
  // North terrace, rear service buildings and the little tiled shed.
  for(let j=-4;j<=2;j++){
    const render=j===0||j===-2
    house(j*12-5,-18.25,0,12,render?8.95:6.45,9,render?stone:brick,render?0xfff8e6:0xdfc9bd,0xb3aaa1,render?3:2)
  }
  house(9.6,31,-pi/2,13,6.6,11,brick,0xe1b6ac,0x999ca0,2)
  house(10.3,44,-pi/2,13,8.3,11,stone,0xfef7e9,0x716760,3)
  house(23,11,pi,24,5.9,8,brick,0xc8b29c,0xa69281,2)
  house(26,-2,-pi/2,23,6.2,10,brick,0xcbbcbc,0x856e68,2)
  local(10,6,-pi/2,()=>{
    block(0,-2.4,7.4,4.8)
    box(brick,0xe5c1b4,0,1.65,-2.4,7.4,3.4,4.8)
    for(const s of [-1,1]){
      box(roof,0x948582,0,3.98,-2.4+s*1.2,7.76,.158,2.93,0,0,s*.49)
      local(s*3.7,-2.4,s*pi/2,()=>profile([[-2.4,0],[2.4,0],[0,1.29]],brick,white,0,3.31,0,.1))
    }
    box(stone,white,0,1.42,.052,3.18,2.88,.2)
    box(plain,0x1d4134,0,1.31,.156,2.78,2.68,.11)
    box(plain,metal,0,1.31,.216,.025,2.68,.012)
    for(const x of [-.12,.12])box(plain,0xbf9846,x,1.27,.247,.08,.12,.06)
  })
  for(let j=-3;j<=3;j++)house(j*14,58,pi,14,7+random()*3,11,j%2?brick:stone,0xdfd6cf,0x725c58,3)
  house(30,-27,-pi/2,24,10,12,brick,0xcebdab,0x796a5d,3)
  house(7,-37,0,36,13,10,stone,0xc1bab3,0x776763,4)
  house(-89,-14,0,24,7,10,brick,0xc1bab3,0x886866,2)
  house(-67,36,pi/2,24,8,10,brick,0xc1bab3,0x886866,2)
  house(-69,-15,0,17,5.3,10,stone,0xfff1db,0x958577,2)
  panel(lettering('HOLE IN THE WALL','#ffe8c6','#242521'),white,-69,2.85,-14.72,6,.8)

  // Theatre entrance faces north-east across the pedestrian square.
  local(-42,8,.31,()=>{
    const sign=lettering('M E R C U R Y','#ffffff','#5d6366','bold 98px Arial')
    block(0,13,36,26)
    box(brick,0xb69680,0,4,14,36,8,24)
    box(plain,0xbac3cb,0,4,2,36,8,1)
    for(let i=-12;i<12;i++){
      const x=(i+.5)*1.5
      for(let j=0;j<2;j++){
        box(glass,j?0x375269:0x16333d,x,1.9+j*4,.16,1.49,3.7,.22)
        box(plain,0x868687,x-.73,1.9+j*4,0,.065,3.87,.16)
        box(plain,0xa89a80,x,3.1+j*4,.025,1.36,.024,.07)
      }
    }
    for(const y of [3.86,7.96])box(plain,0xc6c9c6,0,y,.48,36.6,.48,1.65)
    local(0,0,pi,()=>panel(sign,white,0,3.86,.37,4,.43))
  })
  block(-41,35,34,47)
  box(brick,0xffe0ae,-41,4.35,35,34,8.8,47)
  for(let j=0;j<15;j++){
    box(stone,0xc7b8a8,-23.97,4,j*3+13,.32,8,.39)
    box(glass,0x354247,-23.92,5,j*3+14.5,.18,3,2.45)
  }
  for(let j=0;j<4;j++){
    box(glass,0x243a42,-23.89,1.67,13.2+j*3,.16,3.24,2.47)
    box(plain,0x938d83,-23.87,3.47,13.2+j*3,.15,.51,2.5)
  }
  box(stone,0x81817c,-40,11,32,17,10,17,.42)
  panel(lettering('BALKERNE GATE','#15191d','#eee9da','bold 93px Arial'),white,-55,2.8,-18.08,1.85,.28)
  // Fragment of the Roman wall and surviving passage to the west.
  local(-76,0,pi/2,()=>{
    for(const s of [-1,1]){
      block(s*4.3,0,6,4.4)
      box(ruin,0xcdb8a3,s*4.3,2.4,0,6,4.9,4.4)
      for(const y of [.7,1.84,2.7,3.35,4.34])box(brick,0xa47b66,s*4.3,y,0,6,.128,4.46)
    }
    const curve=Array.from({length:25},(_,i)=>[1.3*Math.cos(pi*i/24),1.3*Math.sin(pi*i/24)])
    profile([...curve,[-1.3,2.25],[1.3,2.25]],ruin,0xcbbca6,0,2.6,0,4.4)
    for(let j=0;j<49;j++){
      const h=.35+random()*.73+.35*Math.sin(j*.39)
      box(ruin,0xa6a18d,j*.29-7,4.82,0,.54,h+.16,4.15)
    }
    for(const s of [-1,1])for(let j=0;j<29;j++){
      const a=pi*(j+.5)/29
      box(brick,0xb4816e,1.52*Math.cos(a),2.6+1.52*Math.sin(a),s*2.18,.43,.156,.18,0,a)
    }
    block(-33,0,52,3)
    box(ruin,0xbbaf99,-33,2,0,52,4,3)
  })
  return glass
}
