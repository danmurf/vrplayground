import {apollo} from './apollo/index.js'
import {jumbo} from './jumbo/index.js'

// Each destination supplies its own spawn, navigation and scenery.
export const places=[
  {name:'Apollo 11',location:'Kennedy Space Center',hash:'#apollo11',create:apollo},
  {name:'Jumbo Water Tower',location:'Colchester',hash:'#jumbo',create:jumbo}
]
