import * as T from 'three'

export const v=(x,y,z)=>new T.Vector3(x,y,z)
export const tint=(c,f)=>c.map(n=>n*f)
export const iron=[.55,.35,.23], rust=[.68,.32,.13], silt=[.58,.56,.49], chalk=[.79,.72,.56],
  steel=[.26,.22,.19], dark=[.062,.049,.043], brass=[.67,.52,.29]

// Merge static parts in spatial groups. Dimensions and texture coordinates are in metres.
export function workshop(root,material){
  let seed=19120415
  const r=()=> (seed=seed*16807%2147483647)/2147483647
  const between=(a,b)=>a+(b-a)*r()
  let pos=[],norm=[],color=[],uv=[],mode=[],index=[]
  const scratch=v(),u=v(),w=v(),q=new T.Quaternion()
  function vertex(p,n,c,k,x,y){
    pos.push(p.x,p.y,p.z); norm.push(n.x,n.y,n.z)
    color.push(...c);mode.push(k);uv.push(x,y)
  }
  function flush(){
    if(!index.length)return
    // Bucket by position so that the near field can be drawn independently
    // of the rest of the site. Vertices are shared inside each cell.
    const cells=new Map()
    for(let i=0;i<index.length;i+=3){
      const j=3*index[i]
      const key=Math.floor(pos[j]/24)*100+Math.floor(pos[j+2]/24)
      if(!cells.has(key))cells.set(key,[])
      cells.get(key).push(index[i],index[i+1],index[i+2])
    }
    const map=new Uint32Array(mode.length)
    for(const indices of cells.values()){
      const geom=new T.BufferGeometry()
      const unique=[...new Set(indices)]
      unique.forEach((j,i)=>map[j]=i)
      for(const [key,data,count] of [['position',pos,3],['normal',norm,3],['tint',color,3],['uv',uv,2],['kind',mode,1]]){
        const buffer=new Float32Array(unique.length*count)
        let offset=0
        for(const j of unique)for(let i=0;i<count;i++)buffer[offset++]=data[j*count+i]
        geom.setAttribute(key,new T.BufferAttribute(buffer,count))
      }
      geom.setIndex(indices.map(j=>map[j]))
      geom.computeBoundingBox()
      root.add(new T.Mesh(geom,material))
    }
    pos=[];norm=[];color=[];uv=[];mode=[];index=[]
  }
  function quad(a,b,c,d,col,k=0,colors=null){
    const i=mode.length
    const n=scratch.crossVectors(u.subVectors(b,a),w.subVectors(d,a)).normalize()
    const floor=Math.abs(n.y)>.65, end=Math.abs(n.x)>Math.abs(n.z)
    let j=0
    for(const p of [a,b,c,d]){
      vertex(p,n,colors?colors[j++]:col,k,floor||!end?p.x:p.z,floor?p.z:p.y)
    }
    index.push(i,i+1,i+2,i,i+2,i+3)
  }
  const cube=new T.BoxGeometry()
  function box(x,y,z,l,h,b,c=iron,rx=0,ry=0,rz=0,k=0){
    const i=mode.length
    q.setFromEuler(new T.Euler(rx,ry,rz))
    const {position,normal}=cube.attributes
    for(let j=0;j<24;j++){
      const p=u.fromBufferAttribute(position,j)
      p.set(p.x*l,p.y*h,p.z*b).applyQuaternion(q)
      p.x+=x;p.y+=y;p.z+=z
      const n=w.fromBufferAttribute(normal,j).applyQuaternion(q)
      vertex(p,n,c,k,Math.abs(n.x)>.71?p.z:p.x,Math.abs(n.y)>.71?p.z:p.y)
    }
    for(const j of cube.index.array)index.push(i+j)
  }
  // Tube from a to b, with optional taper and roughness.
  function rod(a,b,rad,c=iron,top=rad,sides=7,rough=0,cap=true){
    const dir=v().subVectors(b,a).normalize()
    const X=v().crossVectors(dir,Math.abs(dir.y)>.9?v(1,0,0):v(0,1,0)).normalize()
    const Y=v().crossVectors(X,dir)
    const i=mode.length
    for(let j=0;j<sides;j++){
      const t=j*2*Math.PI/sides
      const n=scratch.copy(X).multiplyScalar(Math.cos(t)).addScaledVector(Y,Math.sin(t))
      const f=rough?between(1-rough,1+rough):1
      const p=u.copy(a).addScaledVector(n,rad*f),s=w.copy(b).addScaledVector(n,top*f)
      vertex(p,n,c,0,p.x+p.z,p.y+.3*p.z)
      vertex(s,n,c,0,s.x+s.z,s.y+.3*s.z)
      const h=i+2*j,m=i+2*((j+1)%sides)
      index.push(h,h+1,m,m,h+1,m+1)
    }
    if(cap&&rad>=.18){
      for(let end=0;end<2;end++){
        const normal=dir.clone().multiplyScalar(end?1:-1),start=mode.length
        for(let j=0;j<sides;j++){
          const p=u.fromArray(pos,3*(i+2*j+end))
          vertex(p,normal,c,0,p.dot(X),p.dot(Y))
          if(j>1)index.push(start,start+j-1,start+j)
        }
      }
    }else if(cap){
      for(let j=1;j<sides-1;j++){
        const h=i+2*j
        index.push(i,h,h+2,i+1,h+3,h+1)
      }
    }
  }
  function post(x,y,z,h,rad,c=iron,top=rad,n=10){
    rod(v(x,y,z),v(x,y+h,z),rad,c,top,n)
  }
  function ring(center,axis,radius,tube,c=iron,sides=20){
    const a=v().crossVectors(axis,Math.abs(axis.y)>.8?v(1,0,0):v(0,1,0)).normalize()
    const b=v().crossVectors(axis,a).normalize()
    let last
    for(let i=0;i<=sides;i++){
      const t=i*2*Math.PI/sides
      const p=center.clone().addScaledVector(a,Math.sin(t)*radius).addScaledVector(b,Math.cos(t)*radius)
      if(i)rod(last,p,tube,c,tube,tube<.1?4:7,0,false)
      last=p
    }
  }
  function cable(a,b,sag,rad=.025,c=steel,steps=12){
    let last=a
    for(let i=1;i<=steps;i++){
      const t=i/steps,p=a.clone().lerp(b,t)
      p.y-=sag*4*t*(1-t)
      rod(last,p,rad,c,rad,5,0,false)
      last=p
    }
  }
  function growth(p,len=1,width=.09){
    const c=tint(r()<.14?chalk:rust,between(.57,1.25))
    const h=len*between(.24,1.12)
    const mid=p.clone().add(v(between(-.03,.03),-h*between(.2,.65),between(-.03,.03)))
    const end=p.clone().add(v(between(-.055,.055),-h,between(-.055,.055)))
    rod(p,mid,width,c,width*.55,5,.36,false)
    rod(mid,end,width*.75,tint(c,.85),.007,4,.45,false)
  }
  function fringe(a,b,length=1,density=5){
    const n=a.distanceTo(b)*density
    for(let j=0;j<n;j++){
      const p=a.clone().lerp(b,r())
      const len=length*(.5+.4*Math.cos(p.x*3+p.z*2)+r()**3)
      const size=between(.035,.135)
      growth(p,len,size)
      if(r()<.35)growth(p.add(v(.085,0,.045)),len*.7,size*.55)
    }
  }
  function rail(a,b,bend=0){
    const n=Math.ceil(a.distanceTo(b)/1.42)
    let last
    for(let j=0;j<=n;j++){
      const t=j/n,foot=a.clone().lerp(b,t),k=bend*Math.sin(t*Math.PI)
      const tip=foot.clone().add(v(.025*r(),1.04-Math.abs(k)*.48+.06*r(),k))
      rod(foot,tip,.044,tint(iron,1.25),.038,6)
      for(const f of [.32,.64,1]){
        const p=foot.clone().lerp(tip,f)
        if(last){
          const prev=last[0].clone().lerp(last[1],f)
          rod(prev,p,f===1?.053:.024,f===1?chalk:iron)
          if(f===1)fringe(prev,p,.51,3)
        }
      }
      last=[foot,tip]
    }
  }
  return {r,between,quad,box,rod,post,ring,cable,growth,fringe,rail,flush}
}
