import {manhattan} from './manhattan/index.js'
import {jumbo} from './jumbo/index.js'

// Each destination supplies its own spawn, navigation and scenery.
export const places=[
  {name:'Jumbo Water Tower',location:'Colchester',hash:'#jumbo',create:jumbo},
  {name:'Manhattan at Sunset',location:'New York',hash:'#manhattan',create:manhattan}
]
