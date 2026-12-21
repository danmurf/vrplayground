// Seconds since 100:12:00 GET. Lengths in metres, speeds in m/s.
export const doi=5054, pdi=8465, end=pdi+755
export const phases=[
  [0,'Undocking'],[120,'Inspection'],[1672,'Separation'],[doi,'Descent orbit insertion'],
  [pdi,'Powered descent'],[pdi+515,'Approach'],[pdi+623,'Final descent'],[end,'Touchdown']
]
export const radius=1737400, degree=Math.PI/180
const clamp=x=>Math.max(0,Math.min(1,x))
export function smooth(a,b,t){
  const u=clamp((t-a)/(b-a))
  return u*u*(3-2*u)
}
// Hermite interpolation preserves vertical rates at the descent waypoints.
// Time, altitude, vertical rate, horizontal speed, remaining surface distance.
const descent=[
 [0,15240,0,1685],[60,15040,-6,1650],[180,13400,-20,1340],
 [300,10200,-34,960],[420,5520,-40,535],[515,2220,-29,212],
 [570,850,-18,96],[623,180,-6,23],[660,85,-1.6,14],[690,48,-1,5],
 [720,21,-.7,1.2],[741,7,-.55,.6],[755,0,-.5,0]
]
descent.at(-1)[4]=0
for(let i=descent.length-2;i>=0;i--){
  const a=descent[i],b=descent[i+1]
  a[4]=b[4]+(b[0]-a[0])*(a[3]+b[3])/2
}
const transfer=Math.PI/(pdi-doi)
export function flight(t){
  const s=t-pdi
  let alt,rate,speed,distance
  if(s<0){
    const angle=Math.min(Math.PI,-s*transfer)
    alt=15240+47700*(1-Math.cos(angle))
    rate=-47700*transfer*Math.sin(angle)
    speed=1630+55*(1+Math.cos(angle))/2
    distance=descent[0][4]+radius*(angle+.052*Math.sin(angle)+Math.max(0,doi-t)*1630/(radius+110640))
  }else{
    const i=descent.findIndex(row=>row[0]>=s)
    const b=descent[Math.max(i,1)],a=descent[Math.max(i-1,0)]
    const dt=b[0]-a[0],u=clamp((s-a[0])/dt),v=1-u
    alt=a[1]*v*v*(1+2*u)+b[1]*u*u*(3-2*u)+dt*u*v*(a[2]*v-b[2]*u)
    rate=6*u*v*(b[1]-a[1])/dt+a[2]*v*(1-3*u)+b[2]*u*(3*u-2)
    speed=a[3]*v+b[3]*u
    distance=a[4]-dt*u*(a[3]+speed)/2
  }
  const lon=23.473+distance/radius/degree
  // Roll around the flight axis from windows down to windows up.
  const pitch=-28-21*smooth(280,700,t)+128*smooth(-400,0,s)-
    7*smooth(0,230,s)-55*smooth(260,515,s)-17*smooth(515,640,s)
  const roll=-10+10*smooth(160,650,t)+180*(smooth(-400,0,s)-smooth(180,230,s))
  const lat=.674+1.1*Math.sin(distance/radius)
  return {t,alt,rate:t>=end||t<doi?0:rate,speed,distance,lon,lat,pitch:pitch*degree,roll:roll*degree,
    phase:phases.findLastIndex(([time])=>t>=time)}
}
export function clock(t){
  const seconds=Math.floor(t)+360720
  return [Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(n=>String(n).padStart(2,'0')).join(':')
}

// A broad spray builds below 32 m. Stop emission when the probes make
// contact and let the last grains cross the visible area before playback ends.
export function dustStrength({alt,t}){
  return (1-smooth(2,32,alt))*(1-smooth(end-1.9,end,t))
}
