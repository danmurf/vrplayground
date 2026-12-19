import * as T from 'three'

const white=0xffffff,ironwork=0x452c28,red=0x983831
const sides=[-1,1],pi=Math.PI
function arc(r,reverse=false,steps=48){
  return Array.from({length:steps+1},(_,i)=>{
    const angle=pi*(reverse?1-i/steps:i/steps)
    return [Math.cos(angle)*r,Math.sin(angle)*r]
  })
}

// Four elevations built looking towards +Z. Ground on the central staircase
// axis is (0,0,0). The clear arch crown is at 70 ft above ground.
export function tower(b){
  const {mat:{brick,aged,plain,stone,iron},box,add,rod,profile,block,local,panel,lettering}=b
  const plaque=lettering('WATER TOWER   1882','#f0b98b','#8f4029')
  const door=0x28352f
  const ring=(r,w,m,color,x,y,z,d)=>profile([...arc(r+w),...arc(r,true)],m,color,x,y,z,d)
  const slab=(m,color,y,width,h)=>box(m,color,0,y,0,width,h,width)
  const coat=(y,w,h,col)=>slab(stone,col,y,w,h)
  // Service pier, water mains, and girders visible through the arches.
  block(0,0,4.45,4.45)
  slab(brick,0xb5a59c,11.5,3.82,23)
  for(let i=0;i<5;i++)slab(aged,0xc6bcb0,.25+i*.5,4.38-i*.1,.5)
  coat(2.56,4.12,.13,0xbb9b81)
  slab(plain,0x251d19,23.05,12.5,.44)
  for(let j=-6;j<=6;j++){
    box(plain,ironwork,j,22.7,0,.16,.46,12.8)
    box(plain,0x302823,j,22.46,0,.29,.05,12.8)
  }
  for(let i=0;i<4;i++)local(0,0,i*pi/2,()=>{
    // Corner pier with a splayed, heavily weathered plinth and deep string courses.
    block(5.6,5.6,5.42,5.42)
    box(brick,0xe6d1c9,5.5,13.9,5.5,4.56,18.8,4.56)
    for(let j=0;j<7;j++){
      const w=5.48-j*.14,y=j*.76
      box(j<5?aged:brick,j<5?0xc8c3b8:0xdec9b9,5.6,y+.38,5.6,w,.76,w)
      box(stone,0x927965,5.6,y+.74,5.6,w+.09,.09,w+.09)
    }
    for(const [y,w,h] of [[5.31,4.97,.16],[5.48,4.84,.18],[5.62,4.71,.11],[23.14,4.7,.14],[23.28,4.78,.12]])
      box(stone,0xc4afa1,5.5,y,5.5,w,h,w)
    for(const s of sides){
      box(brick,0xffeee4,5.5+1.99*s,14.39,7.8,.5,17.45,.17)
      box(brick,0xffeee4,7.8,14.39,5.5+1.99*s,.17,17.45,.5)
    }
    for(let j=0;j<7;j++){
      const w=4.7+.024*j*j
      box(stone,0xd8a985,5.5,23.4+j*.16,5.5,w,.161,w)
    }
    box(stone,0xf4eee2,5.5,24.49,5.5,5.72,.18,5.72)

    // Spandrel and concentric brick reveals. The inner arch has a real soffit.
    profile([...arc(3.22),[-3.22,5.02],[3.22,5.02]],brick,0xf0dfd3,0,18.12,5.81,3.68)
    for(const [r,w,z,col] of [[3.22,.18,7.71,0xfca876],[3.4,.11,7.82,0xbb6447],
      [3.51,.19,7.88,0xfcb18a],[3.7,.11,7.79,0xab5540],[3.81,.11,7.93,0xdca284]]){
      ring(r,w,stone,col,0,18.12,z,.25)
      for(const s of sides)box(stone,col,(r+w/2)*s,11.9,z,w,12.44,.25)
    }
    for(let j=0;j<=72;j++){
      const a=j*pi/72
      box(plain,0x874930,3.57*Math.cos(a),18.12+3.57*Math.sin(a),8.008,.19,.012,.012,0,a)
    }
    for(const s of sides){
      box(brick,0xdec2ac,3.43*s,11.72,3.7,.45,13,.98)
      block(2.84*s,3.18,.32,.32)
      rod(plain,0x413733,[2.84*s,0,3.18],[2.84*s,22.6,3.18],.16,1,16)
      for(let k=0;k<8;k++)rod(plain,ironwork,[2.84*s,k*3+.3,3.18],[2.84*s,k*3+.42,3.18],.213)
    }
    local(0,0,pi/4,()=>local(0,3.65,pi/2,()=>{
      for(const y of [8,15.3,21.8]){
        profile([[-1.35,0],[1.35,0],[1.35,-1.85],...arc(1.35).map(([x,h])=>[x,h-1.85])],
          brick,0xbba096,0,y,0,.58)
      }
    }))

    // Two tiers of corbels, blind arcading and diagonal terracotta band.
    for(let j=-5;j<=5;j++)box(brick,white,j*.87,22.95,7.73,.49,.27,.16)
    for(let j=-4;j<=4;j++){
      box(brick,white,j*.94,23.82,7.46,.31,1.32,1.04)
      box(stone,0xf5be93,j*.94,23.89,7.72,.36,.12,.64)
    }
    for(let j=-16;j<=16;j++)box(stone,j%2?0xffad88:0xdb8f6c,j*.477,24.69,8.02,.33,.33,.15,0,pi/4)
    for(let j=-8;j<=8;j++){
      const x=j*.93
      box(brick,0xfde4cb,x,25.8,7.71,.35,1.67,1.14)
      box(stone,0xe0bc97,x,25.68,8,.4,.12,.69)
      if(j<8)profile([...arc(.296,false,10),[-.296,.41],[.296,.41]],brick,white,x+.465,26.28,7.71,1.14)
    }
    // Bolted cast iron panels, round tie plates and perimeter maintenance walks.
    for(let j=-7;j<=7;j++){
      const x=j*1.08
      box(plain,0x90402f,x,29.32,8.39,.029,3.65,.044)
      for(const y of [28.02,29.35,30.63]){
        rod(iron,0xffd9c3,[x,y,8.37],[x,y,8.45],.176,1,14)
        rod(plain,ironwork,[x,y,8.45],[x,y,8.53],.049,1,6)
      }
    }
    for(const y of [27.48,31.17]){
      for(let j=0;j<6;j++)box(plain,ironwork,0,y,8.42+j*.133,18.22,.045,.052)
      for(let j=-9;j<=9;j++){
        box(plain,ironwork,j,y-.09,8.39,.075,.16,1.48)
        box(plain,red,j,y+.43,9.07,.03,.88,.03)
      }
      for(const h of [.42,.87])box(plain,red,0,y+h,9.07,18.2,.028,.028)
    }
    if(i===3){
      // West gallery ladder, retaining hoops and pier floodlight.
      for(const x of [-.29,.29])box(plain,ironwork,x,29.84,8.72,.045,4.68,.05)
      for(let j=0;j<15;j++)box(plain,ironwork,0,27.63+j*.29,8.72,.6,.034,.04)
      for(const y of [29,30,31,32])add(new T.TorusGeometry(.46,.017,4,16).rotateX(pi/2),plain,ironwork,0,y,8.97)
      for(const x of [-.32,0,.32])box(plain,ironwork,x,30.5,9.42-x*x,.02,3,.02)
      rod(plain,0x737269,[-4.7,12.18,7.76],[-4.7,12.73,8.46],.038)
      box(plain,0x414342,-4.7,12.69,8.46,.52,.35,.19,0,0,.53)
      panel(plain,0x998f77,-4.7,12.64,8.55,.45,.28,0,.53)
    }
    // Staircase openings, blind on north and south.
    for(let j=0;j<5;j++){
      const y=5.52+j*3.52
      profile([...arc(.31),[-.31,-.87],[.31,-.87]],i%2?plain:brick,i%2?0x171b1c:0x76584b,0,y,1.926,.05)
      ring(.31,.115,brick,0xffbc95,0,y,1.967,.13)
      box(stone,0xf2d2ad,0,y-.89,1.97,.88,.1,.22)
      if(i%2)for(const x of [-.16,0,.16])box(plain,ironwork,x,y-.32,1.97,.022,1.05,.03)
    }
    if(i===3){
      profile([...arc(.69),[-.69,-2],[.69,-2]],plain,door,0,2,2.23,.14)
      for(const [r,z,tint] of [[.69,2.25,0xeb915f],[.81,2.29,0xfaaf7f],[.935,2.33,0xd07749]]){
        ring(r,.126,stone,tint,0,2,z,.24)
        for(const s of sides)box(stone,tint,s*(r+.063),1,z,.128,2,.24)
      }
      for(let j=-5;j<=5;j++)box(plain,0x162622,j*.12,1,2.31,.012,1.99,.02)
      for(const y of [.4,1.75])box(plain,ironwork,0,y,2.33,1.36,.095,.06)
      box(plain,0xc18a42,.47,1,2.36,.07,.21,.06)
      box(stone,0xe79472,0,3.54,1.99,2.26,.48,.22)
      panel(plaque,white,0,3.54,2.11,2.12,.33)
      for(const s of sides){
        box(stone,0xe9a47d,s*.875,1.98,2.34,.47,.12,.34)
        box(stone,0xbf7043,s*.875,.21,2.34,.45,.38,.32)
      }
      for(const y of [3.28,3.79])box(stone,0xfab380,0,y,2.08,2.38,.071,.13)
      block(0,2.23,2.2,.28)
    }
    // Keep west and south entrances open for the walk.
    for(const s of sides){
      const open=i===0||i===3
      local(s*2.86,7.77,open?-s*pi/2:0,()=>{
        block(-1.43*s,0,2.86,.1)
        for(const y of [.19,.38,1.48,1.63])box(plain,red,-1.43*s,y,0,2.86,.045,.064)
        for(let j=0;j<=20;j++){
          const x=-s*.143*j
          box(plain,red,x,.91,0,.029,1.68,.029)
          rod(plain,red,[x,1.73,0],[x,1.88,0],.058,0,4)
          if(j%5===0)box(plain,red,x,.97,0,.065,1.93,.065)
        }
      })
    }
  })
  slab(brick,0x4a3c37,25.15,14.36,4.1)
  for(const [y,w,h,tint] of [[23.16,15.72,.12,0xd7b999],[24.59,16,.64,0xf2ad84],
    [26.84,16.67,.34,0xf1d4b9],[27.15,16.79,.28,0xa4947e]])coat(y,w,h,tint)
  slab(iron,0xffe5db,29.32,16.74,3.98)
  for(const y of [27.54,28.69,30.01,31.18])slab(plain,0x823426,y,16.88,.068)

  // Copper standing seams, glazed lantern and elephant weather vane.
  const copper=0x8ad4c0
  function pyramid(y,w,top,h){
    const geo=new T.CylinderGeometry(top/Math.SQRT2,w/Math.SQRT2,h,4).rotateY(pi/4)
    add(geo,stone,copper,0,y+h/2,0)
    for(let i=0;i<4;i++)local(0,0,i*pi/2,()=>{
      for(let j=-w/2;j<w/2;j+=.64){
        const run=w/2-Math.max(top/2,Math.abs(j))
        rod(plain,0x427f76,[j,y,w/2],[j,y+h*run*2/(w-top),w/2-run],.026,1,5)
      }
    })
  }
  pyramid(31.31,17.45,3.55,3.53)
  slab(plain,0xf1edda,35.25,3.6,.87)
  slab(plain,0x334644,36.34,3.42,1.34)
  for(let i=0;i<4;i++)local(0,0,i*pi/2,()=>{
    for(let j=-2;j<=2;j++)box(plain,white,j*.86,36.35,1.74,.13,1.57,.16)
    for(const s of sides)box(plain,white,s*1.69,36.57,1.84,.14,1.32,.16,0,-s*.55)
  })
  slab(plain,white,37.08,4.43,.2)
  pyramid(37.18,4.62,.16,.95)
  rod(plain,ironwork,[0,38,0],[0,39.68,0],.043)
  for(const y of [38.57,39.17])box(plain,ironwork,0,y,0,1.8,.044,.048)
  profile([[-.68,.05],[-.65,.36],[-.5,.5],[-.1,.54],[.22,.44],[.4,.48],[.58,.32],[.61,.06],
    [.76,.17],[.75,.02],[.55,-.02],[.46,.19],[.3,.24],[.27,0],[.12,0],[.08,.2],[-.34,.2],[-.44,0],[-.58,0]],
    plain,ironwork,0,39.51,0,.04)
}
