import {chapters,duration,chapterAt} from './route.js'
const icons={
  sub:'<path d="M7 16h10a5 5 0 0 0 0-10H7a5 5 0 0 0 0 10ZM7 6V3h6l2 3M1 8v6m4 5h14"/><circle cx="16.5" cy="11" r="2.3"/><path d="M6 11h3"/>',
  sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
  mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>',
  places:'<path d="m2 6 6-3 8 3 6-3v15l-6 3-8-3-6 3zm6-3v15m8-12v15"/>',
  vr:'<path d="M2 9q0-3 3-3h14q3 0 3 3v7q0 2-2 2h-4l-3-3h-2l-3 3H4q-2 0-2-2z"/><circle cx="7" cy="12" r="1.6"/><circle cx="17" cy="12" r="1.6"/>',
  full:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5"/>',
  exit:'<path d="M9 4v5H4m11-5v5h5M4 15h5v5m6 0v-5h5"/>',
  down:'<path d="m6 5 6 6 6-6M6 12l6 6 6-6" stroke-width="2"/>',
  play:'<path d="M6 4v16l13-8z" fill="currentColor"/>',
  pause:'<path d="M8 5v14m8 0V5" stroke-width="3.7"/>',
  light:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M19 5l-1.4 1.4M6.4 17.6 5 19"/>',
  dim:'<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 0 0 16z" fill="currentColor"/>',
  ahead:'<path d="m6 18 6-6 6 6M6 11l6-6 6 6" stroke-width="2"/>',
  up:'<path d="m5 15 7-7 7 7"/>',
  skip:'<path d="M5 5v14l11-7z" fill="currentColor"/><path d="M19 5v14"/>',
  focus:'<circle cx="12" cy="12" r="7"/><path d="M12 2v5m0 10v5M2 12h5m10 0h5"/>'
}
const svg=key=>`<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.65" fill="none">${icons[key]}</svg>`
const time=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')

// A low cabin fan, two motor harmonics and slow pressure creaks.
function ambience(){
  const context=new AudioContext(),gain=context.createGain()
  gain.gain.value=0;gain.connect(context.destination)
  const filter=context.createBiquadFilter()
  filter.frequency.value=430;filter.Q.value=.6;filter.connect(gain)
  const buffer=context.createBuffer(1,context.sampleRate*9,context.sampleRate)
  const samples=buffer.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*.57-.285
  const air=context.createBufferSource()
  air.buffer=buffer;air.loop=true;air.connect(filter);air.start()
  for(const f of [48,49.15,96.5,144.2]){
    const motor=context.createOscillator(),level=context.createGain()
    motor.frequency.value=f;level.gain.value=3.6/f
    motor.connect(level);level.connect(gain);motor.start()
  }
  setInterval(()=>{
    if(gain.gain.value<.01)return
    const start=context.currentTime
    for(const f of [107,210,315]){
      const osc=context.createOscillator(),level=context.createGain()
      osc.frequency.setValueAtTime(f,start)
      osc.frequency.exponentialRampToValueAtTime(.82*f,start+1.6)
      level.gain.setValueAtTime(.0001,start)
      level.gain.exponentialRampToValueAtTime(.017,start+.21)
      level.gain.exponentialRampToValueAtTime(.0001,start+2.5)
      osc.connect(level);level.connect(gain);osc.start(start);osc.stop(start+2.6)
    }
  },18000)
  return on=>{context.resume();gain.gain.setTargetAtTime(on?.53:0,context.currentTime,.22)}
}

export function controls(state,seek,toggle,center,changeWindow){
  const el=document.createElement('div')
  el.id='dive'
  document.body.append(el)
  const $=id=>el.querySelector('#'+id)
  el.innerHTML=`<div id="shade"></div><div id="hud">
    <div id="upper"><div id="identity">${svg('sub')}NEREID</div>
      <div id="telemetry"></div>
      <div id="toolbar"><button id="sound"></button><button id="map"></button><button id="vr"></button><button id="dive-full"></button></div>
    </div>
    <div id="intro"><small>NORTH ATLANTIC <i></i> 3,800 M</small>
      <h1>RMS Titanic</h1>
      <div id="buttons"><button class="primary" id="begin">${svg('down')}Begin descent</button>
        <button id="jump">${svg('play')}Skip to wreck</button></div>
    </div>
    <div id="panel" hidden>
      <div id="transport"><button id="dive-play" class="primary"></button>
        <button id="chapter" aria-controls="route"></button>
        <input id="scrub" type="range" min="0" max="${duration}" step=".1" aria-label="Dive position">
        <span id="clock"></span><button id="dive-rate" title="Tour speed"></button>
        <button id="light"></button><button id="center"></button>
      </div>
      <div id="route" hidden></div>
      <button id="skip">Skip descent ${svg('skip')}</button><button id="window-view" aria-keyshortcuts="V" title="Change window (V)"></button>
    </div>
    </div>`
  function icon(id,key,title){
    const b=$(id)
    if(b.title===title)return
    b.title=title;b.setAttribute('aria-label',title);b.innerHTML=svg(key)
  }
  icon('map','places','Places')
  icon('vr','vr','Enter VR')
  icon('center','focus','Recenter view')
  $('map').onclick=()=>document.querySelector('#places').click()
  $('vr').onclick=()=>document.querySelector('#enter').click()
  $('map').hidden=document.querySelector('#options').children.length<2
  let sound
  $('sound').onclick=()=>{
    sound??=ambience()
    state.audio=!state.audio
    sound(state.audio);refresh()
  }
  $('dive-full').hidden=!document.fullscreenEnabled
  $('dive-full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
  document.addEventListener('fullscreenchange',refresh)
  $('begin').onclick=()=>seek(0,true)
  $('jump').onclick=()=>seek(57,true)
  $('skip').onclick=()=>seek(45,true)
  $('dive-play').onclick=toggle
  $('center').onclick=center
  $('window-view').onclick=changeWindow
  $('scrub').oninput=e=>seek(+e.target.value,state.playing)
  $('dive-rate').onclick=()=>{
    const rates=[.5,1,1.5,2,4]
    state.rate=rates[(rates.indexOf(state.rate)+1)%rates.length];refresh()
  }
  $('light').onclick=()=>{
    state.light=state.light===1?.42:state.light===.42?1.55:1;refresh()
  }
  function route(open){
    $('route').hidden=!open
    $('chapter').setAttribute('aria-expanded',open)
    if(open)$('route').children[chapterAt(state.t)].scrollIntoView({block:'nearest'})
  }
  $('chapter').onclick=()=>route($('route').hidden)
  for(const [t,label] of chapters){
    const b=document.createElement('button')
    b.innerHTML=label+'<time>'+time(t)+'</time>'
    b.onclick=()=>{route(false);seek(t,state.playing)}
    $('route').append(b)
  }
  let timer,lastChapter
  function wake(){
    clearTimeout(timer)
    document.body.classList.remove('idle')
    if(!state.active||state.intro||!state.playing)return
    timer=setTimeout(()=>{
      if(state.playing&&$('route').hidden&&!el.querySelector('button:hover,input:hover,:focus-visible')&&state.t>44)
        document.body.classList.add('idle')
    },4500)
  }
  addEventListener('pointerdown',e=>{
    wake()
    if(!e.target.closest('#chapter,#route'))route(false)
  })
  addEventListener('pointermove',wake)
  addEventListener('keydown',e=>{wake();if(e.code==='Escape')route(false)})
  function refresh(){
    $('intro').hidden=$('identity').hidden=!state.intro
    $('panel').hidden=$('telemetry').hidden=state.intro
    icon('dive-play',state.playing?'pause':'play',state.playing?'Pause dive':'Play dive')
    icon('light',state.light<1?'dim':'light','Floodlights · '+(state.light<1?'Low':state.light>1?'High':'Normal'))
    $('dive-rate').textContent=state.rate+'×'
    icon('sound',state.audio?'sound':'mute',state.audio?'Mute sound':'Enable sound')
    icon('dive-full',document.fullscreenElement?'exit':'full',document.fullscreenElement?'Exit fullscreen':'Fullscreen')
    wake()
  }
  function update(depth,elevation,lookingDown){
    const i=chapterAt(state.t)
    if(i!==lastChapter){
      lastChapter=i
      $('chapter').innerHTML=chapters[i][1]+svg('up')
      ;[...$('route').children].forEach((b,j)=>b.setAttribute('aria-current',j===i))
      $('skip').hidden=i!==0;$('window-view').hidden=i===0;wake()
    }
    const set=(elem,text)=>{if(elem.textContent!==text)elem.textContent=text}
    if(state.intro)return
    const button=$('window-view')
    const label=lookingDown?'Look ahead':'Look down'
    if(button.textContent!==label)button.innerHTML=label+svg(lookingDown?'ahead':'down')
    // Cue the other window as a landmark passes below or comes back into view.
    const suggest=i>0&&(lookingDown?elevation>-.4:elevation<-.55)
    if(suggest&&!button.classList.contains('suggested'))wake()
    button.classList.toggle('suggested',suggest)
    set($('telemetry'),Math.round(depth).toLocaleString('en-US')+' m')
    set($('clock'),time(state.t)+' / '+time(duration))
    $('scrub').value=state.t
    $('scrub').style.setProperty('--fill',state.t/duration*100+'%')
  }
  refresh()
  return {refresh,update,leave(){route(false);if(state.audio)sound(false);state.audio=false;wake()}}
}
