import * as T from 'three'

export function cabin(root){
  const steel=0x676e72, dark=0x212429, trim=0x41484e, black=0x101215, silver=0xbfc2bd
  function paintMetal(color){
    const material=new T.MeshStandardMaterial({color,roughness:.6,metalness:.24})
    material.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec3 panelPos;\n'+shader.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        vec4 panel=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          panel=instanceMatrix*panel;
        #endif
        panelPos=(modelMatrix*panel).xyz;
      `)
      shader.fragmentShader='varying vec3 panelPos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        float fleck=fract(sin(dot(floor(panelPos*800.),vec3(5.53,25.42,93.2)))*732.137);
        float shade=1.-smoothstep(0.,1.22,distance(panelPos,vec3(-.35,1.75,.16)));
        diffuseColor.rgb*=(.49+.47*shade)*(.92+.16*fleck);
      `)
    }
    return material
  }
  const cube=new T.BoxGeometry(),round=new T.CylinderGeometry(1,1,1,16)
  const batch=new Map(),o=new T.Object3D()
  function add(geo,color,x,y,z,w,h,d,rot=0,tilt=0){
    const key=color+geo.uuid
    if(!batch.has(key))batch.set(key,{geo,color,matrices:[]})
    o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(tilt,0,rot,'ZXY')
    o.updateMatrix();batch.get(key).matrices.push(o.matrix.clone())
  }
  const box=(...a)=>add(cube,...a)
  const disk=(c,x,y,z,r,l,tilt=Math.PI/2)=>add(round,c,x,y,z,r,l,r,0,tilt)
  function bolt(x,y,z,r=.006){
    disk(black,x,y,z,r*1.2,.003);disk(steel,x,y,z+.002,r,.004)
    box(black,x,y,z+.0042,r*1.45,r*.24,.001,Math.sin(x*87+y*127)*2)
  }
  function decal(x,y,z,w,h,paint,res=1024,transparent=false){
    const c=document.createElement('canvas')
    c.width=res;c.height=Math.round(res*h/w)
    const g=c.getContext('2d')
    g.scale(res/w,res/w)
    g.textAlign='center';g.textBaseline='middle'
    function text(label,x,y,size=.009,color='#f4efdc'){
      g.fillStyle=color;g.font='bold '+(size*1000)+'px Arial'
      g.save();g.scale(.001,.001);g.fillText(label,x*1000,y*1000);g.restore()
    }
    paint(g,text)
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent,depthWrite:!transparent}))
    m.position.set(x,y,z);root.add(m)
    return {g,text,map}
  }
  function plate(x,y,z,w,h,title,rows){
    box(dark,x,y,z-.014,w+.006,h+.006,.023)
    box(steel,x,y,z-.006,w,h,.01)
    decal(x,y,z,w,h,(g,text)=>{
      const grad=g.createLinearGradient(0,0,w*.6,h)
      grad.addColorStop(0,'#555d63');grad.addColorStop(.18,'#40464b');grad.addColorStop(1,'#22272b')
      g.fillStyle=grad;g.fillRect(0,0,w,h)
      g.strokeStyle='#b4b7b4';g.lineWidth=.0011
      g.strokeRect(.012,.016,w-.024,h-.029)
      g.fillStyle='#343a40';g.fillRect(w/2-title.length*.0039,.006,title.length*.0078,.02)
      text(title,w/2,.016,.011)
      rows.forEach((row,j)=>{
        const step=(h-.04)/rows.length,Y=.027+step*(j+.5)
        row.forEach((label,i)=>{
          const X=.012+(w-.024)*(i+.5)/row.length
          text(label,X,Y-.026,.0082)
          text(j%2?'AUTO':'ON',X,Y-.014,.0067,'#e3dfcd')
          text(j%2?'MAN':'OFF',X,Y+.023,.0067,'#e3dfcd')
          const a=x+X-w/2,b=y+h/2-Y
          disk(black,a,b,z+.003,.011,.006)
          disk(silver,a,b,z+.006,.008,.004)
          disk(black,a,b,z+.009,.005,.004)
          const sign=(j*5+i)%3?-1:1
          disk(silver,a,b+sign*.005,z+.018,.003,.023,Math.PI/2-sign*.5)
          disk(steel,a,b+sign*.009,z+.028,.0038,.006)
          for(const side of [-1,1])box(trim,a+side*.016,b,z+.012,.0025,.038,.024)
        })
      })
    })
    for(const i of [-1,1])for(const j of [-1,1])bolt(x+i*(w/2-.007),y+j*(h/2-.007),z,.004)
  }
  // Rounded quadrilateral windows. The inset rings form a stepped metal reveal.
  for(const side of [-1,1]){
    function edge(points,r){
      const shape=new T.Shape()
      const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2]
      shape.moveTo(...mid(points.at(-1),points[0]))
      points.forEach((p,i)=>{
        const along=q=>{
          const f=r/Math.hypot(q[0]-p[0],q[1]-p[1])
          return [p[0]+f*(q[0]-p[0]),p[1]+f*(q[1]-p[1])]
        }
        shape.lineTo(...along(points[(i+3)%4]))
        shape.quadraticCurveTo(...p,...along(points[(i+1)%4]))
      })
      return shape
    }
    function rim(inset,z,depth,color){
      const shape=edge([[.008,.86],[1.19,.86],[1.19,2.1],[.008,2.1]],.005)
      shape.holes.push(edge([[.106+inset,1.035+inset],[.547-inset*.6,1.035+inset],
        [1.02-inset*1.6,1.945-inset],[.106+inset,1.945-inset]],.068))
      const geo=new T.ExtrudeGeometry(shape,{depth,bevelThickness:.003,bevelSize:.003,bevelSegments:2})
      const m=new T.Mesh(geo,paintMetal(color))
      m.position.z=z;m.scale.x=side;root.add(m)
    }
    rim(.015,-.07,.048,black);rim(.001,-.021,.013,trim);rim(-.006,-.007,.01,0x979895)
    rim(-.012,.004,.016,black);rim(-.033,.021,.008,steel);rim(-.041,.03,.009,dark)
    rim(-.068,.04,.014,0x596167)
    for(let j=0;j<12;j++){
      bolt(side*.052,1.044+j*.08,.058)
      bolt(side*(.607+j*.041),1.032+j*.08,.058)
      bolt(side*(.11+j*.084),2.003,.058)
    }
    // Canted side banks, lower console, hand controller
    box(trim,side*.61,.46,-.03,1.19,.92,.2)
    box(dark,side*1.128,1.02,.76,.13,2.14,1.64)
    box(steel,side*1.05,1.08,.82,.04,1.95,1.4)
    box(trim,side*.86,1.025,.06,.4,.25,.19)
    plate(side*.845,1.04,.17,.39,.253,'COMMUNICATIONS',[
      ['VHF A','VHF B','S BAND','AUDIO','VOX'],['RCVR','XMTR','RELAY','RANGE','ICS'],['SUIT','CABIN','TAPE','BUS','PWR']])
    plate(side*.86,1.276,.107,.262,.186,'LIGHTING',[['FLOOD','ANUN','NUM','INT'],['LAMP','PANEL','OVHD','LTG']])
    plate(side*.47,.88,.109,.31,.215,'ATTITUDE CONTROL',[['ROLL','PITCH','YAW','MODE'],['ACA','RATE','TTCA','DEADBAND']])
    plate(side*.801,.704,.14,.336,.363,'ELECTRICAL POWER',Array(4).fill(['ASC','DES','BAT 1','BAT 2','TIE']))
    box(black,side*.6,.666,.172,.127,.103,.207)
    disk(trim,side*.6,.766,.252,.033,.158,.12)
    for(let j=0;j<7;j++)disk(black,side*.6,.823+j*.013,.26,.029,.014,0)
    box(dark,side*.6,.935,.264,.082,.063,.065)
    disk(0xb53923,side*.6,.941,.303,.013,.019)
    // Side lockers and breaker arrays
    for(let j=0;j<5;j++){
      box(trim,side*1.012,.32+j*.35,.97,.066,.338,.96)
      for(let k=0;k<3;k++)for(let n=0;n<12;n++){
        const y=.23+j*.35+k*.093,z=.56+n*.073
        box(black,side*.968,y,z,.045,.039,.032)
        box(steel,side*.949,y,z,.012,.018,.025)
      }
    }
    for(let j=0;j<4;j++){
      box(steel,side*.609,.27+j*.5,1.54,.72,.48,.17)
      box(trim,side*.609,.27+j*.5,1.443,.63,.399,.05)
      box(silver,side*.609,.27+j*.5,1.41,.193,.024,.036)
    }
    for(let j=0;j<4;j++)disk(j===1?0xaa7028:black,side*(.9-.047*j),1.07,1.391,.022,1.87,0)
  }
  box(steel,0,1,.007,.082,2.1,.171)
  box(trim,0,.005,.733,2.18,.028,1.53)
  for(let i=-12;i<=12;i++)box(dark,i*.077,.026,.76,.03,.014,1.47)
  // Overhead docking window above the commander, tunnel behind.
  for(const [x,z,w,d] of [[-.86,.71,.62,1.62],[.445,.71,1.41,1.62],[-.405,.025,.29,.21],[-.405,1,.29,1.064]])
    box(trim,x,2.061,z,w,.085,d)
  for(const s of [-1,1]){
    box(dark,s*.82,1.97,.81,.39,.104,1.49)
    box(black,-.405+s*.161,2.012,.298,.038,.046,.39)
    box(silver,s*.893,1.87,.77,.028,.031,1.36)
  }
  box(dark,0,1,1.725,2.2,2.2,.22)
  disk(steel,0,1.13,1.561,.405,.106)
  disk(black,0,1.13,1.497,.355,.042)
  disk(trim,0,1.13,1.46,.326,.057)
  for(let i=0;i<12;i++)disk(silver,.294*Math.sin(i*.524),1.13+.294*Math.cos(i*.524),1.424,.015,.021)
  box(silver,0,1.13,1.404,.378,.05,.061,.3)
  // Landing point designator on the commander's pane.
  decal(-.365,1.476,-.012,.28,.84,(g,text)=>{
    g.shadowColor='#080706';g.shadowBlur=3;g.fillStyle='#f5eccaad'
    g.fillRect(.1395,.018,.001,.807)
    for(let i=-6;i<32;i++){
      const y=.211+i*.019
      const w=i%5===0?.045:i%2===0?.024:.012
      g.fillRect(.14-w/2,y,w,.0012)
      if(i%5===0)text(String(i*2),.176,y,.011,'#fff5d9cd')
    }
    g.fillRect(.02,.211,.24,.0012)
    for(let i=-5;i<=5;i++)g.fillRect(.14+i*.02,.205,.001,.012)
  },512,true)
  box(dark,0,1.108,.081,.212,.913,.104)
  plate(0,1.383,.141,.198,.297,'GUIDANCE CONT',[['PGNS','AGS','MODE'],['AUTO','HOLD','RATE'],['ENG','DES','ASC']])
  // Annunciators on the centre post.
  box(black,0,1.74,.099,.082,.356,.047)
  let contact
  for(let i=0;i<4;i++){
    const y=1.864-i*.082
    box(trim,0,y,.131,.075,.079,.021)
    box(black,0,y,.146,.064,.064,.011)
    const lamp=decal(0,y,.153,.053,.052,(g,text)=>{
      g.fillStyle=['#842d1b','#363a33','#213c4a','#242623'][i]
      g.fillRect(0,0,.053,.052)
      text(['MASTER','ENGINE','LUNAR','STAGE'][i],.0265,.020,.009)
      text(['ALARM','START','CONTACT','REL'][i],.0265,.033,.009)
    },256)
    if(i===2)contact=lamp
  }
  for(const s of [-1,1]){
    const X=s*.946
    box(dark,X,1.53,.071,.146,.204,.031)
    decal(X,1.53,.088,.131,.19,(g,text)=>{
      g.fillStyle='#24282a';g.fillRect(0,0,.131,.19)
      text('CABIN PRESS',.065,.023,.012)
      text('DUMP',.065,.052,.01)
      text('CLOSE',.065,.146,.01)
      g.fillStyle='#c1b699';g.fillRect(.016,.166,.099,.001)
      text('NORMAL',.065,.178,.009)
    },384)
    disk(black,X,1.53,.094,.035,.019)
    disk(steel,X,1.53,.11,.025,.024)
    box(0xaf4a27,X,1.53,.132,.062,.017,.024,.5)
    for(const j of [-1,1])for(const k of [-1,1])bolt(X+j*.064,1.53+k*.089,.09,.004)
  }
  // Flight director and analogue instruments
  function gauge(x,y,r,label,ball){
    disk(black,x,y,.158,r+.012,.047)
    disk(steel,x,y,.182,r+.005,.008)
    disk(black,x,y,.187,r,.006)
    decal(x,y,.191,2*r,2*r,(g,text)=>{
      g.translate(r,r)
      if(ball){
        g.beginPath();g.arc(0,0,r*.78,0,Math.PI*2);g.clip()
        g.fillStyle='#d7d6c6';g.rotate(.27);g.fillRect(-r,-r,2*r,r*.85)
        g.fillStyle='#25282a';g.fillRect(-r,-r*.15,2*r,r*1.2)
        for(let i=-4;i<5;i++){
          g.fillStyle=i<0?'#222':'#eee';g.fillRect(-r*.44,i*.015,r*.88,.0012)
          text(String(10*Math.abs(i)),0,i*.015+.005,.007,g.fillStyle)
        }
        g.rotate(-.27);g.fillStyle='#ffad37';g.fillRect(-r*.6,0,r*1.2,.003)
      }else{
        for(let i=-22;i<=22;i++){
          g.save();g.rotate(i*.103);g.fillStyle='#e6dec7'
          g.fillRect(-.0006,-r*.93,.0012,i%5?.004:.009)
          if(i%5===0)text(String(4+i/5),0,-r*.65,.008)
          g.restore()
        }
        text(label,0,r*.49,.006);g.rotate(.72);g.fillStyle='#f6e7c8';g.fillRect(-.0016,-r*.82,.0032,r)
      }
    },512,true)
  }
  gauge(0,1.117,.084,'',true)
  for(const side of [-1,1]){
    box(trim,side*.205,.876,.112,.192,.237,.071)
    gauge(side*.205,.909,.069,side===1?'FUEL':'ALT',false)
    gauge(side*.205,.757,.059,'PRESS',false)
  }
  // Display and keyboard assembly
  box(steel,0,.837,.163,.198,.323,.082)
  box(black,0,.896,.207,.173,.171,.011)
  const readout=decal(0,.896,.215,.168,.165,()=>{},512)
  const labels=['VERB','+','7','8','9','CLR','NOUN','−','4','5','6','PRO','ENTR','0','1','2','3','RSET']
  decal(0,.748,.225,.18,.096,(g,text)=>{
    labels.forEach((l,i)=>{
      const x=.002+i%6*.03,y=.002+Math.floor(i/6)*.032
      g.fillStyle='#181b1e';g.fillRect(x,y,.026,.028);text(l,x+.013,y+.014,.008)
    })
  })
  for(const {geo,color,matrices} of batch.values()){
    const mesh=new T.InstancedMesh(geo,paintMetal(color),matrices.length)
    matrices.forEach((m,i)=>mesh.setMatrixAt(i,m))
    root.add(mesh)
  }
  let last
  return f=>{
    if(last===Math.floor(f.t))return
    last=Math.floor(f.t)
    const lit=f.alt<=1.6
    if(lit!==contact.lit){
      contact.lit=lit
      contact.g.fillStyle=lit?'#008fec':'#213c4a'
      contact.g.fillRect(0,0,.053,.052)
      contact.text('LUNAR',.0265,.020,.009)
      contact.text('CONTACT',.0265,.033,.009)
      contact.map.needsUpdate=true
    }
    const {g,text,map}=readout
    g.fillStyle='#0e1914';g.fillRect(0,0,.17,.17)
    const green='#b0ff86'
    text('PROG',.13,.015,.009,green);text(['00','00','00','40','63','64','66','68'][f.phase],.13,.034,.022,green)
    text('VERB   16     NOUN   68',.084,.057,.012,green)
    ;[f.alt,f.speed,Math.abs(f.rate)].forEach((n,i)=>text((i===2?'−':'+')+String(Math.round(n)).padStart(5,'0'),.084,.082+i*.03,.024,green))
    map.needsUpdate=true
  }
}
