import {v,tint,iron,rust,silt,chalk,steel,dark,brass} from './geometry.js'

const sides=[-1,1]
const width=x=>.17+14.05*Math.sin(Math.min(Math.PI/2,x*.0193))
const sheer=x=>10+3.65*Math.max(0,1-x/49)**1.7
const sink=x=>.00165*Math.max(0,x-90)**2
const beam=(x,y)=>Math.max(.1,width(x)-Math.max(0,sheer(x)-y)*(.052+.04*Math.cos(x*.04)))
const side=(x,y,s,d=0)=>v(x,y,s*(beam(x,y)+d))

export function bow(g){
  const {between:R,r,quad,box,rod,post,ring,fringe,rail,cable,growth,flush}=g
  // Anchor beds, flukes, stocks and the hawse openings set into the flared shell.
  function anchor(s){
    const at=(x,y,d)=>side(x,y,s,d)
    const x=4.9,y=10.45
    const ax=v(-.23,0,s).normalize(),p=at(x,y,.05)
    rod(at(x,y,-.1),at(x,y,.1),.73,dark,.64,28)
    ring(p,ax,.75,.16,iron)
    const foot=at(5.55,7.48,.54)
    rod(foot,at(x,y,.57),.24,steel,.19,9,.12)
    rod(at(x,y,.59),p,.22,steel)
    rod(at(4.05,7.92,.59),foot,.32,iron,.41,8,.15)
    rod(at(7.05,7.92,.59),foot,.32,iron,.41,8,.15)
    for(const sign of sides){
      const a=5.55+1.44*sign,b=5.55+1.15*sign
      rod(at(a,7.64,.61),at(b,9.33,.17),.35,steel,.09,7,.16)
      rod(at(a,8.12,.59),at(b,9.33,.17),.4,iron,.04)
      fringe(at(a-.25,7.7,.78),at(a+.25,7.7,.78),1.25,22)
    }
    ring(at(5.55,7.6,.9),ax,.25,.09)
    fringe(at(4.2,10.95,.18),at(5.85,10.93,.19),.76,13)
  }
  function port(x,y,s,radius=.245){
    const base=side(x,y,s,-.08),tip=side(x,y,s,.055)
    const ax=v(-.27*Math.cos(Math.min(x*.0193,1.57)),-.06,s).normalize()
    rod(base,tip,radius,dark,radius,14)
    ring(tip,ax,radius,.043,tint(iron,R(.7,1.4)),12)
    if(r()<.52)growth(tip.add(v(.08,-radius,0)),.64,.038)
  }
  for(const s of sides){
    anchor(s)
    for(let i=0;i<134;i++){
      const top=x=>(x<31.01?sheer(x):x<54.01?7.22:10)-sink(x)
      const y1=top(i+.001),y2=i===30||i===53?top(i+.01):top(i+1)
      const a=side(i,y1,s),b=side(i+1,y2,s)
      const split=i>114,low=split?Math.max(-3,(i-126)*.8+R(-5,2)):-3
      const c=tint(iron,R(.92,1.04))
      if(i<129||r()<.58){
        quad(a,b,side(i+1,low,s),side(i,low,s),c,1,
          [c,c,tint(steel,.69),tint(steel,.69)])
        rod(a,b,.12,tint(chalk,.82),.12,6,.17)
        if(i<30||r()<.44)fringe(a,b,i<30?3.3:1.25,i<30?17:4)
        if(i<53&&r()<.96){
          const line=y1-R(1,6)
          fringe(side(i,line,s),side(i+1,line-.08,s),1.65,8)
        }
      }
      if(split){
        const p=side(i,low,s)
        rod(p,p.clone().add(v(R(-2,5),R(-2,2),s*R(0,4))),R(.08,.28),iron)
      }
    }
    for(let i=9;i<126;i+=1.7){
      const row=5.68+Math.max(0,25-i)*.118-sink(i)
      if((i<31||i>54)&&r()>.16)port(i,row+2.64,s,.25)
      if(i>15&&r()>.09)port(i,row,s,.225)
      if(i>20&&r()>.16)port(i+.6,row-2.59,s,.185)
    }
    // Rails at the stem. Leave a gap on the port side where a section fell.
    for(let i=0;i<31;i+=3.875){
      if(s===1&&i>=7&&i<15)continue
      const t=i+3.875
      rail(side(i,sheer(i),s),side(t,sheer(t),s),R(-.18,.18))
    }
    for(let i=31;i<54;i+=5.75){
      if(r()<.8)rail(side(i,7.22,s),side(i+5.75,7.22,s),s*R(.1,1.1))
    }
    for(let i=1;i<31;i+=2){
      const h=sheer(i)
      rod(side(i,h-.33,s,.03),side(i+2,sheer(i+2)-.33,s,.03),.092,rust)
    }
    flush()
  }
  rod(v(.42,-2,0),v(-.06,13.69,0),.26,iron,.25,12,.25)
  rod(v(.06,12.63,0),v(-.39,12.63,0),.4,dark,.39,18)
  ring(v(-.38,12.63,0),v(-1,0,0),.44,.13,chalk)
  for(const s of sides){
    rod(v(-.14,13.61,.28*s),v(-.16,14.35,.31*s),.135,iron)
    rod(v(-.16,14.35,.31*s),v(-.16,14.42,.13*s),.14,iron)
    fringe(v(-.1,13.66,.2*s),v(2,13.52,.71*s),3.4,24)
  }
  // Forecastle and well deck. Leave the holds open through the deck.
  function planks(start,end,y,halfWidth,opening=0){
    for(let i=start;i<end;i++){
      for(const s of sides){
        const a=Math.min(halfWidth,width(i)),b=Math.min(halfWidth,width(i+1))
        const h=x=>(y||sheer(x))-sink(x)
        quad(v(i,h(i),s*opening),v(i,h(i),a*s),v(i+1,h(i+1),b*s),v(i+1,h(i+1),s*opening),tint(silt,R(.85,1.07)),2)
      }
    }
  }
  function hatch(x,y,l,b){
    box(x,y-1.9,0,l,.2,b,dark)
    for(const s of sides){
      box(x,y-.72,b*s/2,l,2.4,.18,steel)
      box(x+s*l/2,y-.72,0,.18,2.4,b,steel)
      box(x,y+.49,s*b/2,l,.125,.29,iron)
      box(x+s*l/2,y+.49,0,.29,.125,b,iron)
      fringe(v(x-l/2,y+.5,s*b/2),v(x+l/2,y+.5,s*b/2),.68)
    }
  }
  planks(0,24,0,15);planks(24,29,0,15,2);planks(29,31,0,15)
  hatch(26.5,10.95,5,4)
  box(31,8.98,0,.24,3.68,width(31)*2,iron)
  planks(31,33,7.2,15);planks(33,39,7.2,15,2.65);hatch(36,7.2,6,5.3)
  planks(39,45,7.2,15);planks(45,52,7.2,15,3);hatch(48.5,7.2,7,6)
  planks(52,54,7.2,15)
  function bitt(x,y,z,f=1){
    box(x,y+.09,z,1.74*f,.24,.81*f,steel)
    for(const s of sides){
      post(x+s*.45*f,y+.2,z,.68*f,.24*f,iron)
      post(x+s*.45*f,y+.85*f,z,.09,.31*f,chalk)
    }
  }
  function winch(x,y,z){
    box(x,y+.18,z,2.55,.38,1.34,steel)
    for(let j=0;j<7;j++){
      const a=v(x,y+.76,z+(j-3.5)*.32),rad=j%3===0?.74:.5
      rod(a,a.clone().add(v(0,0,.32)),rad,j%3?iron:steel,rad,14,.09)
    }
    for(let i=0;i<5;i++)post(x+.84,y+.38,z+(i-2)*.24,.69,.1,iron)
    fringe(v(x-.43,y+.94,z-1),v(x-.43,y+.94,z+1),.8)
  }
  // Central spare anchor well and the small folding derrick.
  box(7.35,12.72,0,4.4,.13,1.45,steel,0,0,-.108)
  rod(v(5.64,13.04,0),v(9.41,12.77,0),.18,iron)
  post(10.5,sheer(10.5),0,2.65,.27,iron,.19)
  rod(v(10.5,13.3,0),v(5.9,14.15,-.37),.22,iron,.12)
  cable(v(10.5,15.08,0),v(5.9,14.16,-.37),.14,.046,iron)
  for(const s of sides){
    for(const i of [9,14,20,28])bitt(i,sheer(i),s*(width(i)-.89),i<11?.7:1)
    for(const i of [16,21]){
      const y=sheer(i),z=1.75*s
      post(i,y,z,.9,.71,steel,.55)
      post(i,y+.87,z,.18,.73,iron)
      ring(v(i,y+1.05,z),v(0,1,0),.58,.08,chalk)
    }
    for(let i=0;i<42;i++){
      const x=5.9+i*.41,z=s*(1.06+.015*i)
      ring(v(x,sheer(x)+.16,z),i%2?v(0,1,0):v(0,0,1),.205,.07,steel,8)
    }
    winch(24,sheer(24),4.27*s)
    for(const i of [34,42,51])bitt(i,7.25,s*(width(i)-1))
    winch(44,7.2,5.45*s)
    // Paired well-deck derricks, with fallen lattice jibs.
    const p=v(50,9.3,8.53*s),end=v(32.8,8.26,s*5.86)
    post(50,7.2,p.z,2.24,1.07,iron,.87,18)
    post(50,9.38,p.z,.31,1.22,steel)
    box(50,10.51,p.z,2.21,1.92,1.92,iron,.13,.23*s)
    for(const d of sides){
      rod(p.clone().add(v(0,0,d*.52)),end,.13,iron,.065)
      rod(p.clone().add(v(0,1.56,d*.52)),end,.095,iron,.052)
    }
    for(let j=0;j<19;j++){
      const a=p.clone().lerp(end,j/19),b=p.clone().lerp(end,(j+1)/19)
      a.y+=1.6*(1-j/19)*(j%2);b.y+=1.6*(1-j/19)*(1-j%2)
      rod(a,b,.063,iron)
    }
    cable(p.clone().add(v(0,2,0)),v(36,8,s*6),1.1)
    for(let j=0;j<3;j++)cable(v(40,9+j*.5,s),v(58,20,s*(6+j)),R(3,6),.033)
    for(let j=0;j<11;j++)box(31+j*.27,10.68-j*.32,5*s,.35,.11,1.23,iron)
  }
  const foot=v(40,7.2,0),peak=v(87,21.1,-2.38)
  const elbow=v(59,20.95,-.71)
  rod(foot,elbow,.89,iron,.69,18,.06)
  rod(elbow,peak,.69,iron,.29,14,.13)
  for(let i=0;i<22;i++){
    const p=foot.clone().lerp(elbow,i/22)
    rod(p,p.clone().add(v(.11,.08,0)),.93-i*.009,steel,.93-i*.009,16)
  }
  fringe(elbow,peak,1.1)
  const mastSide=v(-.57,.82,0)
  for(let i=0;i<13;i++){
    const p=foot.clone().lerp(elbow,(i+1)/14).addScaledVector(mastSide,.9-i*.019)
    rod(p.clone().add(v(0,0,-.28)),p.clone().add(v(0,0,.28)),.034,steel)
    if(i%4===0)fringe(p,p.clone().add(v(0,0,-.54)),1.1)
  }
  cable(v(2,14.31,0),elbow,4.95,.034)
  flush()
  superstructure(g,planks,hatch,winch)
}

function superstructure(g,planks,hatch,winch){
  const {box,quad,rod,fringe,rail,ring,post,cable,between:R,r,flush}=g
  // Four levels above the forward well deck, with recessed glazing and open galleries.
  for(let j=0;j<4;j++){
    const y=7.2+3.12*j,x=[54,55,57,59][j]
    const span=[13,13,12,12][j]
    box(x+1.4,y+1.5,0,.32,3,span*2,dark)
    box(x,y+.54,0,.34,1.08,span*2,chalk)
    box(x,y+2.85,0,.39,.5,span*2,silt)
    for(let i=-span;i<=span;i++){
      box(x,y+1.81,i,.34,1.75,i%5===0?.47:.18,chalk)
    }
    box(x+2,y+3,0,4.53,.27,span*2,silt)
    fringe(v(x-.23,y+3,span),v(x-.23,y+3,-span),1.83,8)
    for(const s of sides){
      const z=[13.92,13.92,13.72,13.55][j]*s
      for(let i=x;i<124;i++){
        const h=y-sink(i)
        const lost=i>108&&r()<(i-108)*.043
        const c=j<1?iron:tint(chalk,R(.76,1))
        if(!lost){
          box(i+.5,h+1.49,z*.84,1.04,3.1,.28,dark)
          box(i+.5,h+.49,z,1.01,1,.33,c)
          box(i+.5,h+2.87,z,1.05,.51,.4,c)
          box(i,h+1.81,z,i%4?.17:.49,1.78,.31,c)
          if(j<2&&i%4===0)box(i+.5,h+1.8,z,1,1.68,.29,c)
          if(r()<.52)fringe(v(i,h+2.93,z+s*.23),v(i+1,h+2.93,z+s*.23),1.94,6)
        }
        if(i<110||!lost)box(i+.5,h,z*.5,1.05,.24,Math.abs(z)+.38,silt)
      }
      box((x+54)/2,y+1.56,s*13,x-54+.4,3,.4,silt)
    }
    flush()
  }
  // Boat deck, telemotor on the exposed bridge, wing stubs.
  const H=19.68
  planks(57,67,H,13.66);planks(67,74,H,13.66,3.3)
  planks(74,79,H,13.66);planks(79,87,H,13.66,4.6)
  planks(87,97,H,13.66);planks(97,104,H,13.66,3.3)
  planks(104,119,H,13.66)
  hatch(83,H,8,9.2)
  post(60,H,0,1.32,.36,brass,.26)
  rod(v(60,21.1,0),v(60.55,21.1,0),.39,brass,.37,16)
  ring(v(60.56,21.1,0),v(1,0,0),.31,.06,brass)
  for(const x of [70.5,100.5]){
    const y=H-sink(x)
    post(x,y-3,0,3.4,3.27,dark,3.22,30)
    for(let i=0;i<28;i++){
      const t=i*Math.PI/14,a=v(x+3.24*Math.sin(t),y,3.24*Math.cos(t))
      rod(a,a.clone().add(v(R(-.4,.4),R(.73,2.6),R(-.4,.4))),.32,iron,.18,5,.29)
    }
    ring(v(x,y+.94,0),v(0,1,0),3.22,.26,steel,27)
  }
  for(const s of sides){
    box(58,H,13.44*s,3.51,.36,3.42,silt,.17*s)
    rail(v(57,H,0),v(57,H,10*s),.65*s)
    for(let i=0;i<7;i++)box(60+R(-1,1),H+.2,i*1.66*s,R(.5,2.1),.2,.14,iron,0,R(-.55,.55))
    for(const [x,l] of [[66,6],[76,8],[91,7],[103,12]]){
      const y=H-sink(x)
      box(x,y+1.27,6.45*s,l,2.56,3.6,tint(chalk,.72))
      box(x,y+2.65,6.45*s,l+.38,.25,3.98,silt,.02*s,0,R(-.064,.064))
      for(const d of sides){
        const px=x+l*d*.5
        for(let j=-1;j<=1;j++){
          const p=v(px,y+1.58,6.45*s+j)
          rod(p,p.clone().add(v(.064*d,0,0)),.26,dark,.26,16)
          ring(p,v(1,0,0),.27,.045,iron,12)
        }
        fringe(v(px+.23*d,y+2.59,4.57*s),v(px+.23*d,y+2.59,8.35*s),1.4,7)
      }
      for(let i=0;i<l-1;i++){
        box(x-l/2+1+i,y+1.38,8.27*s,.64,1.23,.08,dark)
      }
      fringe(v(x-l/2,y+2.62,8.45*s),v(x+l/2,y+2.62,8.45*s),1.8,9)
    }
    for(let i=61;i<114;i+=6){
      const h=H-sink(i),z=12.86*s
      if(r()<.72)rail(v(i,h,z),v(i+4,H-sink(i+4),z),R(-1,1))
      // Gooseneck davits in different stages of collapse.
      for(const j of [0,4]){
        const a=v(i+j,h,z),lean=R(-.9,1.65)
        const b=a.clone().add(v(lean,2.47-Math.abs(lean)*.65,.26*s))
        const c=b.clone().add(v(.15,.67,1.2*s))
        const d=c.clone().add(v(.06,-.27,1.07*s))
        rod(a,b,.19,iron,.13);rod(b,c,.14,iron);rod(c,d,.13,iron,.09)
        rod(b,d,.049,steel)
        cable(d,a,.69,.025);fringe(b,d,.84,4)
      }
      if(r()<.6)winch(i,h,10*s)
    }
    flush()
  }
  // Torn transverse decks and frames at the aft end of the bow section.
  for(let j=0;j<7;j++){
    for(let i=-13;i<14;i++){
      const x=137-j*2+R(-4,3), y=2.9*j+1.1-sink(x)
      const a=v(113,y+1.5,i),b=v(x,y,i)
      quad(a,b,b.clone().add(v(R(-1.7,1.7),R(-1.8,1),1)),a.clone().add(v(0,0,1)),tint(iron,R(.49,.93)))
      rod(b,b.clone().add(v(R(-2,5),R(-3,1),R(-2,2))),.13,iron)
      fringe(b,b.clone().add(v(0,0,1)),2,3)
      if(i%3===0)post(x-5,y,i,3.44,.15,steel)
    }
  }
  for(let i=0;i<5;i++)boiler(g,135,2.1,(i-2)*4.56)
  flush()
}
export function boiler(g,x,y,z){
  const {rod,ring,fringe}=g
  rod(v(x-3,y,z),v(x+3,y,z),2.17,iron,2.17,24,.045)
  for(let j=-3;j<=3;j+=1.5)ring(v(x+j,y,z),v(1,0,0),2.15,.071,steel)
  for(const s of sides){
    for(const i of [-1,0,1]){
      const p=v(x+3*s,y-.78,z+1.12*i)
      rod(p,p.clone().add(v(.12*s,0,0)),.45,dark,.45,12)
      ring(p,v(1,0,0),.49,.095,iron,12)
    }
    fringe(v(x+3*s,y+1.58,z-1.32),v(x+3*s,y+1.58,z+1.32),1.25)
  }
}
