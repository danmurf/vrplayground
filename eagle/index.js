import {legs,earth} from './hardware.js'
import * as T from 'three'
import {cabin} from './cabin.js'
import {surface} from './surface.js'
import {flight,smooth,phases,end,clock} from './flight.js'

function columbia(parent){
  const craft=new T.Group()
  parent.add(craft)
  function section(top,bottom,y,height,color,angle=0,length=Math.PI*2){
    const m=new T.Mesh(new T.CylinderGeometry(top,bottom,height,64,1,false,angle,length),
      new T.MeshStandardMaterial({color,metalness:.25,roughness:.42}))
    m.position.y=y;craft.add(m);return m
  }
  section(.17,.17,.34,.68,0x9d9e99)
  section(.59,.57,.74,.2,0x3e4447)
  section(1.96,.56,2.37,3.18,0xd9d6ca)
  section(1.96,1.96,4,.18,0x393739)
  section(1.95,1.95,7.8,7.42,0xe3e3df)
  for(const h of [4.23,5.01,7,9.75,11.45])section(1.963,1.963,h,.068,0x646365)
  for(let i=0;i<12;i++){
    section(1.96,1.96,7,5.71,0x8f9092,i*Math.PI/6,.013)
    section(1.97,1.97,10.55,1.49,0x606067,i*Math.PI/6,.468)
    section(.58,.58,.585,.13,0x333536,i*Math.PI/6,.39)
    if(i%3===0)section(1.115,.91,1.75,.49,0x151a22,i*Math.PI/6,.29)
  }
  section(1.27,.51,12.86,2.78,0x5a5551)
  for(let i=0;i<4;i++){
    const group=new T.Group()
    group.rotation.y=i*Math.PI/2+.68
    craft.add(group)
    function fitting(geo,color,x,y,z,rot=0){
      const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color,metalness:.34,roughness:.38}))
      mesh.position.set(x,y,z);mesh.rotation.z=rot;group.add(mesh)
    }
    fitting(new T.BoxGeometry(.41,.41,.3),0xb98039,0,5,2)
    fitting(new T.BoxGeometry(.055,.64,.057),0x635b52,0,.37,.35,-.12)
    fitting(new T.BoxGeometry(.085,.12,.16),0xc0b7a9,0,.635,.51)
    for(const side of [-1,1]){
      fitting(new T.CylinderGeometry(.128,.053,.285),0x353638,side*.347,5,2.07,-side*Math.PI/2)
      fitting(new T.CylinderGeometry(.128,.053,.285),0x353638,0,5+side*.347,2.07,side===1?0:Math.PI)
    }
  }
  section(.58,.58,.541,.042,0x9d9c91)
  section(.24,.24,.068,.06,0x212325)
  section(.135,.135,.006,.026,0x625b51)
  section(.065,.065,-.024,.052,0x1e1f20)
  return t=>{
    const turn=smooth(24,158,t)
    const range=2.42+Math.min(t,165)*.19+Math.max(t-1672,0)*.64
    craft.visible=range<1800
    craft.position.set(-.405+turn*3,range*Math.cos(turn*1.52),.245-range*Math.sin(turn*1.52))
    craft.rotation.set(-turn*1.18,t*.014,turn*-.52)
  }
}
export function eagle(){
  const root=new T.Group(),sky=new T.Group()
  sky.position.set(-.4,1.6,.45);root.add(sky)
  const light=new T.DirectionalLight(0xffeed5,2.15)
  light.position.set(-3,6,3)
  const fill=new T.PointLight(0xffcf96,.36,1.15)
  fill.position.set(-.54,1.58,.45);root.add(fill)
  root.add(light,new T.HemisphereLight(0xe5eeff,0x867f76,1.12))
  const cabinUpdate=cabin(root),terrain=surface(sky),craft=columbia(root)
  legs(root)
  const globe=earth(sky)
  const spawn={x:-.395,z:.667,yaw:-.048,pitch:-.172}
  const views=[spawn,{x:.395,z:.667,yaw:.048,pitch:-.172},{x:-.405,z:.299,yaw:0,pitch:1.54},
    {x:-.41,z:.224,yaw:0,pitch:-.94},{x:0,z:1.28,yaw:0,pitch:-.26}]
  let t=0,running=true,speed=1,last,phase=-1
  const $=id=>document.getElementById(id)
  function show(){
    const f=flight(t)
    if(f.phase!==phase){
      phase=f.phase
      $('phase').textContent=phases[phase][1]
      $('chapters').value=phase
    }
    $('time').textContent=clock(t)
    $('alt').textContent=f.alt>=1000?(f.alt/1000).toFixed(2)+' km':f.alt.toFixed(1)+' m'
    $('velocity').textContent=(f.speed>=100?Math.round(f.speed).toLocaleString('en-US'):f.speed.toFixed(1))+' m/s'
    $('vertical').textContent=f.rate.toFixed(1)+' m/s'
    $('seek').value=t
    $('seek').style.setProperty('--progress',100*t/end+'%')
    sky.rotation.set(-f.pitch,0,-f.roll,'XZY')
    globe(f);terrain(f);craft(t);cabinUpdate(f)
  }
  function play(value){
    running=value
    $('play').classList.toggle('paused',!value)
    $('play').title=running?'Pause (Space)':'Play (Space)'
    $('play').setAttribute('aria-label',$('play').title)
  }
  function seek(time){
    t=Math.min(end,Math.max(0,time));last=undefined
    if(t>=end)play(false)
    show()
  }
  function toggle(){
    if(t===end)seek(0)
    play(!running)
  }
  function jump(dir){
    const i=dir>0?Math.min(phase+1,phases.length-1):Math.max(0,phase-(t-phases[phase][0]<3?1:0))
    seek(phases[i][0])
  }
  phases.forEach(([time,label],i)=>{
    $('chapters').add(new Option(label+'  ·  '+clock(time),i))
  })
  $('play').onclick=toggle
  $('previous').onclick=()=>jump(-1)
  $('next').onclick=()=>jump(1)
  $('seek').oninput=e=>seek(+e.target.value)
  $('chapters').onchange=e=>seek(phases[+e.target.value][0])
  $('rate').onchange=e=>{speed=+e.target.value;last=undefined}
  play(true)
  return {root,spawn,stations:views,far:20000,speed:.52,
    canWalk:(x,z)=>Math.abs(x)<.843&&z>.177&&z<1.31&&(z>.293||Math.abs(x)>.18&&Math.abs(x)<.693),
    key(code){
      if(code==='Space')toggle()
      if(code==='BracketRight')jump(1)
      if(code==='BracketLeft')jump(-1)
    },
    hand(side){if(side==='left')toggle();else jump(1)},
    leave(){last=undefined},
    update(seconds){
      const now=performance.now()/1000
      if(running&&last!==undefined){
        t=Math.min(end,t+(now-last)*speed)
        if(t===end)play(false)
      }
      if(running||last===undefined)show()
      last=now
    }
  }
}
