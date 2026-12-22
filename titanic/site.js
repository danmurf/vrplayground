import {v,tint,iron,rust,brass,steel,silt,dark} from './geometry.js'
import {boiler} from './bow.js'

// The stern is turned back on its course, with the fan tail toward the bow.
export function stern(g){
  const {r,between:R,box,rod,post,quad,ring,fringe,cable,flush}=g
  for(const s of [-1,1]){
    // Shaft boss, three-bladed wing screw and battered counter.
    rod(v(18,3,s*7),v(44,3,s*7),.62,steel,1.42,18)
    for(let j=0;j<5;j++)ring(v(18.2+j*.3,3,s*7),v(1,0,0),.76,.072,brass)
    rod(v(21,3,s*7),v(24,6,s*8.6),.41,iron,.56)
    rod(v(21,3,s*7),v(22,3.9,s*1.5),.33,iron,.54)
    rod(v(16,3,s*7),v(18.2,3,s*7),.39,brass,.82,16)
    for(let j=0;j<3;j++){
      let a,b
      for(let i=0;i<=14;i++){
        const t=i/14, angle=j*2*Math.PI/3+s*(.09+t*t*.55), radius=.52+t*3.1
        const point=k=>{
          const f=(.57+t*.48)*Math.sqrt(1-t**4)*k
          return v(17.45+f*.65,3+radius*Math.cos(angle)-s*f*Math.sin(angle),7*s+radius*Math.sin(angle)+s*f*Math.cos(angle))
        }
        if(i)quad(a,b,point(1),point(-1),brass)
        a=point(-1);b=point(1)
      }
    }
    // The counter overhangs the rudder and rises clear of the wing screws.
    for(let x=0;x<39;x++){
      const profile=u=>v(u,10.3-Math.min(7.6,u*.127+Math.max(0,u-23)*.36),s*(.1+13.6*Math.sqrt(1-(1-Math.min(u/38,1))**2)))
      const keel=u=>v(u,Math.max(-1.5,9.3-u*.105-Math.max(0,u-21)*.9),s*Math.min(2,u*.2))
      if(x>=12&&x<30){
        quad(keel(x),keel(x+1),v(x+1,-.6,s),v(x,-.6,s),steel,1)
      }
      quad(profile(x),profile(x+1),profile(x+1).add(v(0,2.5,0)),profile(x).add(v(0,2.5,0)),iron,1)
      quad(profile(x),profile(x+1),keel(x+1),keel(x),steel,1)
      quad(keel(x),keel(x+1),v(x+1,keel(x+1).y,0),v(x,keel(x).y,0),steel)
      if(x%3===0)rod(keel(x),profile(x),.135,iron)
    }
    for(let j=0;j<6;j++){
      const y=6+j*1.88
      const edge=x=>s*(.1+14.1*Math.sqrt(1-(1-Math.min(x/38,1))**2))
      for(let x=0;x<83;x+=2){
        if(y<11.45-Math.min(6,x*.11+Math.max(0,x-21)*.43))continue
        const damage=Math.min(1,x*.015)
        const p=v(x,y,edge(x)),q=v(x+2,y,edge(x+2))
        if(x<20||r()>damage*.84){
          const a=p.clone().add(v(0,R(-.52,.35)*damage,0))
          const b=q.clone().add(v(0,R(-.52,.35)*damage,0))
          quad(a,b,v(x+2,y-1,0),v(x,y-1,0),tint(iron,R(.55,1)))
          rod(a,b,.19,iron,.12,6,.3)
          fringe(a,b,R(.6,1.78),4)
          if(x<21||r()>.73){
            const delta=v(0,-2,-s*.09)
            quad(a,b,b.clone().add(delta),a.clone().add(delta),tint(iron,R(.72,1)),1)
            if(x>5)rod(a.clone().add(v(0,-.87,-s*.14)),a.clone().add(v(0,-.87,s*.14)),.24,dark,.21,9)
          }
        }
      }
    }
    for(let i=0;i<156;i++){
      const x=R(29,82),h=R(1,13),z=R(4,15)*s
      box(x,h,z,R(2,11),R(.12,.39),R(.5,4),tint(iron,R(.48,1.1)),R(-1,1),R(-.61,.61),R(-1,1),1)
      rod(v(x,h,z),v(x+R(-5,4),h+R(0,5),z+R(-5,5)),.18,steel)
    }
    for(let i=0;i<24;i++)box(27+i,2,10*s,1.15,6.1,4,iron,.12,r()*.12)
    // Exposed reciprocating machinery at the fracture.
    for(let i=0;i<4;i++){
      const x=70+4.55*i,z=5.22*s
      for(const d of [-1,1]){
        rod(v(x,1,z+d*2.56),v(x,11,z+d*1.18),.53,steel,.39)
        rod(v(x,4,z+d*1.66),v(x+3.84,10,z+d*1.34),.27,iron)
      }
      post(x,2,z,11,.46,iron)
      post(x,10,z,4,1.65,iron,1.96,16)
      for(const y of [10,11.25,13.64,14])post(x,y,z,.19,2.12,steel,2.12,16)
      for(let j=0;j<11;j++){
        const a=j*.571
        post(x+1.99*Math.sin(a),10,z+1.99*Math.cos(a),4.32,.091,iron)
      }
    }
    flush()
  }
  box(11,3,0,5.1,8,.85,steel,0,.18)
  post(13,0,0,8,.66,iron)
  for(let i=0;i<42;i++){
    const x=R(9,57),z=R(-10,10)
    box(x,R(14,16),z,R(2,9),.23,R(1,4),iron,R(-.7,.7),R(-1,1),R(-.7,.7))
    cable(v(x,16,z),v(x+R(-8,8),13,z+R(-9,9)),R(2,5),.08)
  }
  for(let j=0;j<10;j++){
    const x=11+j*.75
    box(x,16+j*.29,0,1.12,.25,17,iron,.045,0,.4)
  }
  // Mooring gear and remnants of the docking bridge on the lifted poop deck.
  for(const s of [-1,1]){
    for(const [x,z] of [[5,4],[9,6.6],[20,8.7],[24,10.2]]){
      const y=15.21
      box(x,y+.18,z*s,2.24,.44,.92,steel,.08)
      for(const d of [-1,1]){
        post(x+d*.62,y+.23,z*s,1,.34,iron,.26)
        post(x+d*.62,y+1.2,z*s,.14,.42,silt)
      }
    }
    for(const x of [7,22]){
      const p=v(x,16,2.8*s)
      post(p.x,15.1,p.z,1.65,.94,steel,.68)
      post(p.x,16.72,p.z,.13,.91,iron)
      ring(v(p.x,16.86,p.z),v(0,1,0),.68,.1,silt)
      cable(p,v(x+2,15.6,7*s),.59,.072,iron)
    }
    for(let j=0;j<8;j++){
      const x=2*j+1
      const edge=u=>v(u,15.33,13.94*s*Math.sqrt(1-(1-u/38)**2))
      if(j===1||j===3)continue
      g.rail(edge(x),edge(x+2),s*R(.8,1.75))
      rod(edge(x),edge(x+2),.16,iron)
      fringe(edge(x),edge(x+2),2.2,7)
    }
    for(let i=0;i<7;i++){
      const a=v(14+i*.66,17.18+i*.2,s*R(3.7,8.4))
      rod(a,a.clone().add(v(R(-2,3),R(-2,1),s*2.3)),.12,iron)
    }
    box(25,15.88,5.33*s,3,.71,1.55,steel)
    for(let i=0;i<8;i++){
      const a=v(25,16.85,5.33*s+(i-4)*.29)
      rod(a,a.clone().add(v(.03,-.04,.32)),i%3?.6:.91,i%3?iron:steel,undefined,14)
    }
    cable(v(25,16.95,s*6.2),v(17,18.25,s*7.7),1.88,.065,iron)
  }
  for(let i=0;i<4;i++)ring(v(8+i*1.52,16,1),v(0,0,1),.84,.22,steel)
  flush()
}

export function seabed(g){
  const {r,between:R,quad,rod,box,flush}=g
  function ground(x,z){
    return .28*Math.sin(x*.32+z*.15)+.12*Math.sin(z*.81)+.18*Math.cos(z*.23-x*.11)+.16*r()
  }
  for(let x0=-128;x0<856;x0+=64){
    let row
    for(let i=0;i<=32;i++){
      const next=[],x=x0+i*2
      for(let z=-125;z<=185;z+=2)next.push(v(x,ground(x,z),z))
      if(i)for(let j=1;j<next.length;j++)quad(row[j-1],row[j],next[j],next[j-1],silt,3)
      row=next
    }
    for(let j=0;j<450;j++){
      const x=R(x0,x0+64),z=R(-46,117),size=R(.08,.59),y=ground(x,z)-.23
      rod(v(x,y,z),v(x+.16,y+size,z+.11),size*1.33,tint(silt,R(.42,.85)),size*.41,6,.42)
    }
    flush()
  }
  for(let k=0;k<13;k++){
    for(let j=0;j<100;j++){
      const x=R(k*60-10,k*60+50)
      const z=x<128?(r()<.5?1:-1)*R(13,22):x<620?(x-140)*.145+R(-24,24):70+R(-37,27)
      const l=R(.28,x<137?2.14:5.56)
      box(x,.045,z,l,R(.10,.36),l*R(.13,.67),tint(iron,R(.45,1)),R(-.87,.87),r()*6,R(-.32,.31),1)
      if(j%6===0)rod(v(x,-.18,z),v(x+l,.24,z+1),.13,steel)
    }
    if(k===3||k===4||k===8||k===9)boiler(g,k*60,1.92,(k*60-140)*.145)
    flush()
  }
}
