import * as T from 'three'
import {lagoon} from './lagoon.js'
import {models} from './models.js'
import {vegetation} from './vegetation.js'
import {cameraStand,picnic} from './equipment.js'

export function shoreline(root,sky){
  const group=new T.Group();root.add(group)
  const water=lagoon(group,sky),sway=vegetation(group)
  function mesh(geometry,material,x,y,z){
    const m=new T.Mesh(geometry,material)
    m.position.set(x,y,z);group.add(m);return m
  }
  function map(name,x,y){
    const tex=new T.TextureLoader().load(new URL('../jumbo/maps/'+name+'.webp',import.meta.url).href)
    tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping
    tex.repeat.set(x,y);tex.anisotropy=8
    return tex
  }
  const ground=new T.MeshLambertMaterial({map:map('grass_ground',42,24)})
  mesh(new T.BoxGeometry(168,2,96),ground,0,-1,41).receiveShadow=true
  const {beam,flush}=models(group,true)
  const wood=new T.MeshLambertMaterial({map:map('oak_wood_planks',2.4,.27),color:0xad906b})
  const timber=new T.BoxGeometry(2.985,.117,.165)
  const post=new T.BoxGeometry(.155,1.04,.155)
  const end=new T.MeshLambertMaterial({map:map('oak_wood_planks',.22,1.6),color:0x9d845d})
  for(let i=-6;i<=6;i++){
    const x=i*3+1.5
    const pillar=mesh(post,end,x,.52,-4.88)
    pillar.castShadow=pillar.receiveShadow=true
    if(i===6)break
    const top=mesh(timber,wood,x+1.5,.99,-4.78)
    top.receiveShadow=top.castShadow=true
    beam([x,.49,-4.86],[x+3,.49,-4.86],.019,0x696b63,true)
    for(const y of [.955,1.019])beam([x,y,-4.72],[x,y,-4.675],.027,0x585350,true)
  }
  flush()
  cameraStand(group,-1.06,-2.83,0)
  cameraStand(group,6.1,-3.2,.12)
  cameraStand(group,-6.8,-3.44,.04)
  picnic(group)
  // A flag at the end of the rail provides a nearby point of reference.
  mesh(new T.CylinderGeometry(.024,.04,3.02),new T.MeshStandardMaterial({color:0xbcbcc2}),2.52,1.51,-6.49)
  mesh(new T.SphereGeometry(.074),new T.MeshStandardMaterial({color:0xe7b355}),2.52,3.04,-6.49)
  const fittings=models(group,true)
  fittings.beam([2.484,.3,-6.48],[2.484,2.96,-6.48],.005,0xe2dfc7)
  for(const y of [2.11,2.88])fittings.add('tube',0xe2bf71,2.52,y,-6.49,.04,.026,.04)
  fittings.flush()
  const fabric=document.createElement('canvas');fabric.width=988;fabric.height=520
  const ctx=fabric.getContext('2d')
  for(let i=0;i<13;i++){
    ctx.fillStyle=i%2?'#fff9eb':'#b8273c'
    ctx.fillRect(0,i*40,988,40)
  }
  ctx.fillStyle='#253668';ctx.fillRect(593,0,395,280)
  ctx.fillStyle='#ffffff'
  for(let i=0;i<9;i++)for(let j=0;j<6-i%2;j++){
    ctx.beginPath()
    for(let k=0;k<10;k++){
      const a=k*Math.PI/5,r=k%2?4.6:12
      ctx.lineTo(626+66*j+33*(i%2)+r*Math.sin(a),28*(i+1)-r*Math.cos(a))
    }
    ctx.fill()
  }
  const cloth=new T.CanvasTexture(fabric);cloth.colorSpace=T.SRGBColorSpace
  const flag=mesh(new T.PlaneGeometry(1.52,.8,40,12),new T.MeshLambertMaterial({map:cloth,side:T.DoubleSide}),1.76,2.49,-6.49)
  function wave(time){
    const {position,uv}=flag.geometry.attributes
    for(let i=0;i<position.count;i++){
      const s=1-uv.getX(i),v=uv.getY(i)
      const phase=11*s-time*4.8+v*1.73+Math.sin(time*2.6+v)*.58
      position.setX(i,.76-1.52*s+.04*s*Math.sin(phase))
      position.setZ(i,Math.sqrt(s)*(.17*Math.sin(phase)+.048*Math.sin(phase*2.3+v)))
      position.setY(i,(v-.5)*.8-s*(.17+.078*Math.sin(phase*.55)+.022*Math.cos(phase*1.43+v)))
    }
    position.needsUpdate=true
    flag.geometry.computeVertexNormals()
  }

  // A physical countdown clock beside the rail, visible from either eye.
  const c=document.createElement('canvas');c.width=1024;c.height=256
  const g=c.getContext('2d'),display=new T.CanvasTexture(c)
  display.colorSpace=T.SRGBColorSpace;display.anisotropy=8
  const housing=new T.MeshLambertMaterial({color:0x263239})
  const face=new T.MeshBasicMaterial({map:display})
  const clock=new T.Group();group.add(clock)
  clock.position.set(.98,1.18,-4.8)
  clock.rotation.x=-.09
  const frame=new T.Mesh(new T.BoxGeometry(.88,.25,.132),housing)
  clock.add(frame)
  const board=new T.Mesh(new T.PlaneGeometry(.842,.21),face)
  board.position.z=.067;clock.add(board)
  let previous
  return (seconds,t,rocket,eye,text)=>{
    wave(seconds);sway(seconds);water(seconds,t,rocket,eye)
    if(text===previous)return
    previous=text
    g.fillStyle='#111820';g.fillRect(0,0,1024,256)
    g.textAlign='center';g.font='bold 34px monospace'
    g.fillStyle='#dad8c8';g.fillText('K S C    •    L A U N C H    C O M P L E X    3 9 A',512,53,950)
    g.fillStyle='#ffb55e';g.font='bold 146px monospace'
    g.fillText(text,512,202,963);display.needsUpdate=true
  }
}
