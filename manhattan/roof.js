import * as T from 'three'

// Static fittings share geometry and use per-instance colours.
export function fittings(root,shadows=false){
  const boxes=[],pipes=[]
  function add(list,x,y,z,w,h,d,col,rx=0,ry=0,rz=0){
    const mat=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz))
    mat.scale(new T.Vector3(w,h,d)).setPosition(x,y,z)
    list.push({mat,col})
  }
  function batch(list,geo){
    if(!list.length)return
    const mesh=new T.InstancedMesh(geo,new T.MeshStandardMaterial({roughness:.78}),list.length)
    list.forEach(({mat,col},i)=>{
      mesh.setMatrixAt(i,mat)
      mesh.setColorAt(i,new T.Color(col))
    })
    mesh.castShadow=mesh.receiveShadow=shadows
    root.add(mesh)
  }
  return {
    box:(...args)=>add(boxes,...args),
    tube:(...args)=>add(pipes,...args),
    finish(){
      batch(boxes,new T.BoxGeometry())
      batch(pipes,new T.CylinderGeometry(.5,.5,1,12))
    }
  }
}

function timber(){
  const c=document.createElement('canvas')
  c.width=256;c.height=3072
  const g=c.getContext('2d')
  g.fillStyle='#cd9058';g.fillRect(0,0,c.width,c.height)
  const knots=[[42,480],[179,1320],[90,2430]]
  for(let i=-12;i<272;i+=.5){
    g.beginPath()
    for(let y=0;y<=c.height;y+=4){
      let x=i+5*Math.sin(y*.006+i*.024)+3*Math.cos(y*.012)
      for(const [u,v] of knots){
        const r=Math.hypot((i-u)*2,y-v)
        x+=(i-u)*3*Math.exp(-r/46)
      }
      g.lineTo(x,y)
    }
    g.strokeStyle=Math.random()<.5?'#ffe1a8':'#3c1e10'
    g.globalAlpha=Math.random()*.42;g.stroke()
  }
  for(const [x,y] of knots){
    for(let r=16;r>0;r-=2){
      g.beginPath();g.ellipse(x,y,r,r*2.8,.06,0,Math.PI*2)
      g.fillStyle=r%4?'#874822':'#452717';g.globalAlpha=.45;g.fill()
    }
  }
  for(let i=0;i<42000;i++){
    g.globalAlpha=Math.random()*.23;g.fillStyle=i%2?'#ffedad':'#371a15'
    g.fillRect(Math.random()*256,Math.random()*3072,1,Math.random()*13)
  }
  g.globalAlpha=1
  for(const x of [0,252]){
    g.fillStyle='#edb978';g.fillRect(x,0,4,c.height)
  }
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  return map
}

function sign(root,x,y,z,heading,body){
  const c=document.createElement('canvas')
  c.width=768;c.height=320
  const g=c.getContext('2d')
  g.fillStyle='#1b242d';g.fillRect(0,0,768,320)
  g.fillStyle='#ffc343';g.fillRect(10,10,748,107)
  g.textAlign='center';g.font='bold 76px sans-serif'
  g.fillStyle='#1b242d';g.fillText(heading,384,91,695)
  g.fillStyle='white';g.font='bold 60px sans-serif'
  body.forEach((line,i)=>g.fillText(line,384,196+i*77,705))
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const mesh=new T.Mesh(new T.PlaneGeometry(.98,.41),new T.MeshStandardMaterial({map}))
  mesh.position.set(x,y,z);root.add(mesh)
}

export function roof(root){
  const sun=new T.DirectionalLight(0xffc181,3.15)
  sun.position.set(42,12,62);sun.target.position.set(77,0,56)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-10,right:10,bottom:-6,top:6,near:15,far:55})
  sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.006
  sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true
  root.add(sun,sun.target,new T.HemisphereLight(0xfff2eb,0xbdaec9,1.58))
  const {box,tube,finish}=fittings(root,true)
  const black=0x30323a,steel=0x69717a,yellow=0xf2a220,half=Math.PI/2
  const map=new T.TextureLoader().load(new URL('../jumbo/maps/concrete_pavers_02.webp',import.meta.url).href)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(6,6)
  const deck=new T.Mesh(new T.PlaneGeometry(13.8,14),new T.MeshStandardMaterial({map,color:0xb9aba3}))
  deck.rotation.x=-half;deck.position.set(76.86,0,61.91);deck.receiveShadow=true
  root.add(deck)
  box(76.86,-.12,61.91,13.8,.22,14,steel)
  // A four metre cantilever and 1.2 m of anchored timber.
  box(77,-.035,53.5,.45,.1,5.2,0xa86638)
  const board=new T.Mesh(new T.PlaneGeometry(.45,5.2),new T.MeshStandardMaterial({map:timber()}))
  board.rotation.x=-half;board.position.set(77,.016,53.5);board.receiveShadow=true
  root.add(board)
  for(const side of [-1,1]){
    const x=77+side*3.55
    box(x,.077,55.03,6.1,.154,.23,black)
    for(const y of [.56,1.08]){
      tube(x,y,55.02,.055,6.05,.055,yellow,0,0,half)
      tube(77+side*6.55,y,59.52,.055,9,.055,yellow,half)
    }
    for(let i=0;i<=10;i++){
      const xx=77+side*(.55+Math.min(i,4)*1.5),z=55.02+Math.max(0,i-4)*1.5
      tube(xx,.55,z,.065,1.1,.065,black)
      tube(xx,1.08,z,.077,.085,.077,yellow)
      box(xx,.12,z,.15,.24,.15,steel)
      if(!i){
        tube(xx,1.165,z,.11,.08,.11,black)
        tube(xx,1.25,z,.09,.12,.09,0xff3612)
      }
    }
    for(let i=0;i<26;i++)box(77+side*(.6+.23*i),.006,55.33,.118,.01,.37,yellow,0,.52)
    box(77+side*.48,.005,55.82,.045,.009,1.31,yellow)
    for(const z of [55.15,55.93]){
      box(77+side*.245,.036,z,.223,.04,.14,black)
      for(const offset of [.17,.30])tube(77+side*offset,.069,z,.056,.036,.056,steel)
    }
    for(const z of [51,52.6,54.2])tube(77+side*.16,.018,z,.022,.005,.022,black)
    // Mechanical plant on each side of the service entrance.
    for(const z of [58.7,61.4]){
      const u=77+side*5.1
      box(u,.71,z,1.75,1.42,2.15,0x737885)
      box(u,1.44,z,1.81,.08,2.2,0xa5a39c)
      for(let j=0;j<12;j++)box(u-side*.88,.28+j*.084,z,.065,.033,1.88,black)
      tube(u,1.5,z,1.38,.05,1.38,black)
      for(let j=0;j<13;j++)box(u-.6+.1*j,1.54,z,.02,.02,1.28,steel)
    }
  }
  box(77,1.78,64,8,3.56,3,0x6a6867)
  box(77,3.59,64,8.3,.12,3.3,black)
  box(77,1.19,62.47,1.42,2.38,.14,black)
  box(77,1.15,62.38,1.26,2.3,.06,0x465661)
  box(77,1,62.31,1.16,.074,.09,steel)
  box(75.69,1.34,54.985,.06,.63,.07,black)
  sign(root,75.7,.815,55.095,'CAUTION',['130 m DROP','USE STICK TO WALK'])
  sign(root,78.3,.815,55.095,'PHOTO SPOT',['AT THE TIP','TRIGGER TO SNAP'])
  finish()
}
