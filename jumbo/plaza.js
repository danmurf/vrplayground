import * as T from 'three'

// The small interpretation stand by the bend. Original copy and layout.
function information(b){
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=640
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#ede6d8';ctx.fillRect(0,0,1024,640)
  ctx.fillStyle='#843629';ctx.fillRect(0,0,1024,150)
  ctx.fillStyle='#fff8ec';ctx.font='bold 68px Georgia'
  ctx.fillText('Jumbo Water Tower',52,97)
  ctx.fillStyle='#292d2c';ctx.font='bold 28px Arial'
  ctx.fillText('BALKERNE GARDENS     /     COLCHESTER',56,217)
  ctx.font='33px Georgia'
  const lines=[
    'In 1883 Colchester opened this tower to supply clean',
    'water and help firefighters tackle fires in the town.',
    'Four great brick arches rise over 21 metres. A spiral',
    'staircase runs up the centre to the tank, which once',
    'held 230,000 gallons of water.'
  ]
  lines.forEach((line,i)=>ctx.fillText(line,56,288+i*46))
  ctx.fillStyle='#843629';ctx.font='bold 31px Arial'
  ctx.fillText('40.05 metres tall     •     1.2 million bricks',56,575)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  const face=b.surface(0,{map})
  const {box,block,local,panel,mat:{plain}}=b
  local(-12.4,15.5,-1.16,()=>{
    block(0,0,1,.45)
    box(plain,0x383e40,0,.53,0,.17,1.14,.14)
    box(plain,0x242d32,0,1.15,0,1.06,.69,.078,0,0,-1.05)
    panel(face,0xffffff,0,1.19,.024,.99,.61,0,-1.05)
  })
}

export function plaza(b,leaves){
  information(b)
  const {box,rod,block,local,mat:{plain,brick,grass}}=b
  // Railings along the flats and a planted strip beside the two pollards.
  box(brick,0xd7c3a9,-42,.026,-15.88,35,.16,.24)
  block(-42,-15.88,35,.2)
  for(let j=0;j<176;j++)box(plain,0x212426,-59.5+.2*j,.71,-15.88,j%10?.018:.045,1.24,.031)
  for(const y of [.17,1.25])box(plain,0x222326,-42,y,-15.88,35.04,.044,.044)
  box(grass,0x9aba60,-27,.07,-12.8,7,.22,3.7)
  for(let i=0;i<4;i++){
    const x=-23.9+i*.21,z=2.5+i*1.23
    block(x,z,.11,.11)
    rod(plain,0xb5b4ad,[x,-.05,z],[x,.81,z],.058,1,10)
  }
  // Café seating outside the Mercury.
  local(-42,8,.31,()=>{
    for(let j=0;j<4;j++){
      const x=j*2.56-13
      block(x,-1.6,2,1.44)
      box(plain,0x222628,x,.38,-1.6,.11,.86,.11)
      box(plain,0x916a44,x,.79,-1.6,.83,.065,.83)
      for(const s of [-1,1]){
        const u=x+s*.66
        for(const v of [-1.81,-1.39]){
          box(plain,0x2a2b27,u,.21,v,.39,.49,.046)
          box(plain,0x2a2b27,u+.21*s,.69,v,.05,.56,.046)
        }
        box(plain,0x997454,u,.45,-1.6,.5,.057,.52)
        box(plain,0x997454,u+.21*s,.87,-1.6,.048,.23,.49)
      }
    }
    for(const x of [-2,10]){
      block(x,-1,4,.91)
      for(let i=0;i<6;i++)box(plain,0xb79c78,x,.06+i*.128,-1,4,.12,.92)
      for(let i=0;i<22;i++)b.panel(leaves,0x9cbd78,x-1.9+i*.18,.78,-1,.96,.97,i,1.24)
    }
  })
}
