// Time (s), eye position, and point of interest, in metres above the sea floor.
// The descent and the open-water section between wrecks are time-compressed.
export const chapters=[
  [0,'Descent'],[45,'The bow'],[97,'Forecastle'],[130,'Forward well deck'],
  [158,'Bridge'],[190,'Boat deck'],[236,'Starboard promenade'],[284,'The break'],
  [323,'Port side'],[392,'Debris field'],[460,'Stern'],[511,'Propellers'],
  [559,'Engine room'],[596,'Poop deck']
]
const stops=[
  [0,-50,3798,32,-32,3807,21],
  [5,-50,3785,32,-32,3792,21],
  [10,-50,3710,32,-32,3709,21],
  [17,-50,3100,32,-32,3096,21],
  [26,-50,1090,32,-32,1083,21],
  [34,-49,141,31,-31,132,20],
  [39,-45,49,30,-20,30,13],
  [45,-34,21,26,2,9,1],
  [57,-17,10,18,3,8,0],
  [67,-10,8,12,4,10,1],
  [78,-13,11,0,0,11,0],
  [89,-9,15,-11,3,12,-1],
  [97,-2,18,-11,8,13,0],
  [111,11,21,-6,16,12,0],
  [122,23,19,-8,27,11,0],
  [130,31,17,-14,37,9,-2],
  [142,39,16,-19,48,11,-4],
  [150,44,18,-15,54,15,-2],
  [158,47,20,-9,59,18,0],
  [171,51,24,4,60,20,0],
  [181,59,27,7,67,22,0],
  [190,68,30,5,72,20,0],
  [202,80,31,0,84,19,-1],
  [216,95,29,-4,93,20,-10],
  [229,98,24,-20,89,18,-15],
  [236,91,19,-26,81,16,-13],
  [248,80,13,-28,77,13,-14],
  [258,78,10,-30,94,12,-14],
  [269,98,11,-27,111,11,-12],
  [284,120,10,-30,127,7,-10],
  [301,146,9,-17,133,6,-6],
  [313,149,7,2,137,3,0],
  [323,143,10,20,127,7,11],
  [340,119,15,30,106,13,13],
  [356,93,15,26,80,14,13],
  [370,70,19,29,62,16,12],
  [380,65,23,32,76,17,13],
  [392,105,27,32,135,8,14],
  [410,184,12,12,209,3,10],
  [436,457,14,50,483,2,50],
  [450,569,16,62,598,4,67],
  [460,604,13,68,641,9,70],
  [472,616,12,80,637,11,71],
  [486,636,8,93,649,7,76],
  [499,654,6,94,657,5,79],
  [511,645,4.98,90,651,3,77],
  [521,639,4.85,83,650,3,77],
  [533,630,5,70,647,4,69],
  [546,644,5.1,51,652,3,62],
  [559,677,12,41,694,9,59],
  [572,706,19,43,709,10,65],
  [585,731,19,67,712,9,70],
  [596,709,27,80,695,13,71],
  [616,671,31,72,661,15,69],
  [634,641,27,66,640,15,70],
  [655,609,15,62,639,9,70]
]
export const duration=stops.at(-1)[0]
export const chapterAt=t=>chapters.findLastIndex(a=>a[0]<=t)

// Interpolate angles independently to keep the view stable even when the
// sub slows down or switches from a distant landmark to a close inspection.
const keys=[]
for(const [t,x,y,z,a,b,c] of stops){
  let yaw=Math.atan2(x-a,z-c)
  const prev=keys.at(-1)?.[4]??yaw
  yaw=prev+Math.atan2(Math.sin(yaw-prev),Math.cos(yaw-prev))
  keys.push([t,x,y,z,yaw,Math.atan2(b-y,Math.hypot(a-x,c-z))])
}
function slope(i,j){
  if(i===0||i===keys.length-1)return 0
  const [a,b,c]=keys.slice(i-1,i+2)
  const left=(b[j]-a[j])/(b[0]-a[0]),right=(c[j]-b[j])/(c[0]-b[0])
  return left*right<=0?0:2*left*right/(left+right)
}
export function sample(t){
  const i=Math.min(keys.length-2,keys.findLastIndex(k=>k[0]<=t))
  const a=keys[i],b=keys[i+1],dt=b[0]-a[0],f=(t-a[0])/dt,g=1-f
  return [1,2,3,4,5].map(j=>a[j]+(b[j]-a[j])*f*f*(3-2*f)+
    dt*f*g*(g*slope(i,j)-f*slope(i+1,j)))
}
