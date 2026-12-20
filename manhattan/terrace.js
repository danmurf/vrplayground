import * as T from 'three'

// Upper open-air terrace. Share meshes for all of the repeated metalwork.
export function terrace(root){
  const light=new T.DirectionalLight(0xffb67a,3.2)
  light.position.set(-50,6.6,4.25)
  light.castShadow=true
  Object.assign(light.shadow.camera,{left:-7,right:7,bottom:-5,top:7,near:12,far:90})
  light.shadow.mapSize.set(1024,1024)
  light.shadow.normalBias=.012
  light.shadow.autoUpdate=false
  light.shadow.needsUpdate=true
  root.add(light,new T.HemisphereLight(0xfff1ff,0xb59393,1.69))
  const blocks=[],round=[],stands=[]
  function part(batch,x,y,z,w,h,d,color,rx=0,rz=0){
    const mat=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,0,rz))
    mat.scale(new T.Vector3(w,h,d)).setPosition(x,y,z)
    batch.push({mat,color})
  }
  const box=(...args)=>part(blocks,...args)
  const tube=(...args)=>part(round,...args)
  const bronze=0x58463c,brass=0xe2b070,iron=0x272734,stone=0xc4b7aa
  const half=Math.PI/2

  const tile=new T.TextureLoader().load(new URL('../jumbo/maps/concrete_pavers_02.webp',import.meta.url).href)
  tile.colorSpace=T.SRGBColorSpace
  tile.wrapS=tile.wrapT=T.RepeatWrapping
  tile.repeat.set(20,2.7);tile.anisotropy=8
  const floor=new T.Mesh(new T.PlaneGeometry(59.8,8),new T.MeshStandardMaterial({map:tile,color:0xe5c8b6}))
  floor.rotation.x=-half
  floor.receiveShadow=true
  root.add(floor)
  box(0,-.21,0,59.8,.40,8,stone)
  for(const sign of [-1,1]){
    for(const end of [true,false]){
      const length=end?8:59.8,edge=sign*(end?29.74:3.9),count=end?6:40
      function slab(t,h,offset,l,b,w,color){
        const x=end?edge+offset*sign:t,z=end?t:edge+offset*sign
        box(x,h,z,end?w:l,b,end?l:w,color)
      }
      slab(0,.38,0,length,.76,.22,0x73665f)
      slab(0,.09,-.03,length,.18,.25,0x80746f)
      slab(0,.79,-.02,length,.048,.3,bronze)
      slab(0,.838,-.02,length,.054,.33,0xc3afa1)
      slab(0,.866,-.157,length,.006,.014,brass)
      slab(0,.003,-.44,length,.005,.08,bronze)
      slab(0,.003,-.52,length,.005,.014,brass)
      for(let i=0;i<count;i++){
        const t=length*((i+.5)/count-.5)
        slab(t,.469,-.02,length/count-.012,.567,.254,i%2?stone:0xbfb1a5)
        slab(t,1,0,.041,.28,.04,bronze)
        slab(t,.875,0,.10,.027,.099,brass)
        slab(t,1.105,0,.085,.068,.065,bronze)
        if(i%3===1){
          slab(t,.315,-.157,.31,.107,.026,bronze)
          slab(t,.304,-.173,.247,.045,.009,0xffdf9b)
        }
      }
      tube(end?edge:0,1.13,end?0:edge,.068,length,.068,bronze,end?half:0,end?0:half)
    }
    // Coin-operated binoculars with fork mounts and knurled eyepieces.
    for(const x of [-22,-9,10,22]){
      const z=3.12*sign
      stands.push([x,z])
      for(const [h,r,b,col] of [[.044,.54,.088,iron],[.117,.39,.07,bronze],[.17,.21,.04,brass],
        [.655,.125,.94,bronze],[1.081,.21,.07,brass],[1.17,.178,.17,iron],[1.246,.26,.04,bronze]]){
        tube(x,h,z,r,b,r,col)
      }
      box(x,1.287,z,.418,.094,.103,bronze)
      box(x,1.49,z,.327,.237,.285,0x948782)
      box(x,1.55,z,.345,.047,.308,0xb9aea3)
      for(const s of [-1,1]){
        const arm=x+s*.202
        box(arm,1.392,z,.052,.252,.116,bronze)
        tube(arm,1.49,z,.114,.085,.114,brass,0,half)
        tube(x+s*.079,1.48,z+.179*sign,.136,.178,.136,bronze,half)
        tube(x+s*.079,1.48,z+.271*sign,.113,.016,.113,0x182e39,half)
        tube(x+s*.045,1.52,z-.174*sign,.077,.085,.077,iron,half)
        tube(x+s*.045,1.52,z-.219*sign,.067,.023,.067,0x152735,half)
      }
    }
  }
  for(const [batch,geo] of [[blocks,new T.BoxGeometry()],[round,new T.CylinderGeometry(.5,.5,1,20)]]){
    const mesh=new T.InstancedMesh(geo,new T.MeshStandardMaterial({roughness:.61,metalness:batch===round?.33:.06}),batch.length)
    batch.forEach(({mat,color},i)=>{
      mesh.setMatrixAt(i,mat)
      mesh.setColorAt(i,new T.Color(color))
    })
    mesh.castShadow=true
    mesh.receiveShadow=true
    root.add(mesh)
  }
  return (x,z)=>Math.abs(x)<29.5&&Math.abs(z)<3.64&&stands.every(([a,b])=>Math.hypot(x-a,z-b)>.435)
}
