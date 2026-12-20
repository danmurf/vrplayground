import * as T from 'three'
import {atmosphere} from './atmosphere.js'
import {city} from './city.js'
import {landscape} from './landscape.js'
import {terrace} from './terrace.js'

export function manhattan(){
  const root=new T.Group()
  const uniforms=atmosphere(root)
  const canWalk=terrace(root)
  const ready=Promise.all([city(root,uniforms),landscape(root,uniforms)])
  // Edges of the terrace offer different gaps between the foreground towers.
  const views=[
    {name:'Downtown',x:1,z:3.34,yaw:-Math.PI+.071,pitch:-.136},
    {name:'Central Park',x:28,z:-3.48,yaw:.119,pitch:-.108},
    {name:'East River',x:29.36,z:-2.04,yaw:-1.32,pitch:-.137},
    {name:'Hudson',x:-29.36,z:1.57,yaw:1.68,pitch:-.11}
  ]
  return {root,ready,canWalk,shadows:true,far:38000,near:.14,fov:51,fog:null,
    views,spawn:views[0],
    update(seconds){uniforms.time.value=seconds}}
}
