import {earls} from './earls/index.js'
import {apollo} from './apollo/index.js'
import {titanic} from './titanic/index.js'
import {eagle} from './eagle/index.js'
import {moon} from './moon/index.js'
import {plank} from './manhattan/plank.js'
import {manhattan} from './manhattan/index.js'
import {jumbo} from './jumbo/index.js'

// Each destination supplies its own spawn, navigation and scenery.
export const places=[
  {name:'Tranquility Base',location:'Apollo 11',hash:'#moon',create:moon},
  {name:'Apollo 11 Launch',location:'Kennedy Space Center',hash:'#apollo11',create:apollo},
  {name:'Lunar Landing',location:'Apollo 11',hash:'#eagle',create:eagle},
  {name:'RMS Titanic',location:'North Atlantic',hash:'#titanic',create:titanic},
  {name:'Jumbo Water Tower',location:'Colchester',hash:'#jumbo',create:jumbo},
  {name:'Earls Colne Flight',location:'Essex · EGSR',hash:'#egsr',create:earls},
  {name:'Manhattan at Sunset',location:'New York',hash:'#manhattan',create:manhattan},
  {name:'Walk the Plank',location:'Manhattan',hash:'#plank',create:plank}
]
