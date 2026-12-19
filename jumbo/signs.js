import * as T from 'three'

export function painted(b,w,h,draw,cutout=false){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  const g=canvas.getContext('2d')
  g.textAlign='center';g.textBaseline='middle'
  draw(g)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return b.surface(0,{map,alphaTest:cutout?.4:0})
}

// A single print sheet for the framed posters and taller workshop banners.
// These are original playbills, not listings for the current season.
export function playbills(b){
  const shows=[
    ['TEMPEST','#122842','#8ed3d8'],['TWELFTH NIGHT','#e3a838','#232e3d'],
    ['MACBETH','#251922','#e54c3a'],['THE DREAM','#324539','#e8d595'],
    ['KING LEAR','#2f1931','#ed925a'],['AS YOU LIKE IT','#ece0ce','#345887']
  ]
  const sheet=painted(b,1536,512,g=>{
    shows.forEach(([title,bg,ink],i)=>{
      g.save();g.translate(i*256+128,0)
      g.fillStyle=bg;g.fillRect(-128,0,256,512)
      g.fillStyle=ink;g.font='bold 13px Arial';g.fillText('M E R C U R Y',0,23)
      g.save();g.translate(0,172);g.rotate(i*.4)
      for(let j=0;j<36;j++){
        g.rotate(Math.PI/18);g.globalAlpha=.4+.6*Math.sin(j*.44)**2
        g.beginPath();g.ellipse(0,53,5+i,35+Math.sin(j*(i+2)*Math.PI/18)*19,.32,0,7);g.fill()
      }
      g.globalAlpha=1;g.beginPath();g.arc(0,0,32,0,7);g.fill()
      g.fillStyle=bg;g.beginPath();g.arc(11,-9,24,0,7);g.fill()
      g.restore()
      g.font='italic 16px Georgia';g.fillText('William Shakespeare',0,312)
      g.font='bold 42px Georgia';g.fillText(title,0,360,235)
      g.fillRect(-85,409,170,1)
      g.font='bold 14px Arial';g.fillText('C O L C H E S T E R',0,446)
      g.font='13px Arial';g.fillText('mercurytheatre.co.uk',0,480)
      g.restore()
    })
  })
  return (index,x,y,z,w,h)=>{
    const print=new T.PlaneGeometry()
    const uv=print.attributes.uv
    for(let j=0;j<4;j++)uv.setX(j,(index%6+.004+uv.getX(j)*.992)/6)
    b.box(b.mat.plain,0x323a40,x,y,z,w+.1,h+.1,.055)
    b.box(b.mat.plain,0xf0e9dc,x,y,z+.032,w+.057,h+.057,.018)
    b.add(print,sheet,0xffffff,x,y,z+.044,w,h)
  }
}
