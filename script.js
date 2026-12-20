// Personalize here. All file paths are relative to index.html.
const config = {
  nickname: 'Catinko',
  date: '2026-12-21', 
  time: '18:00',
  title: 'A Christmas Buffet Date',
  venue: 'Circles Event Café Makati Shangri-La, Manila',
  address: 'Ayala Avenue corner Makati Avenue, Makati City, Philippines.',
  music: "audio/snowman-piano-instrumental.mp3",
  pets: ['', ''], // optional images/brown-bully.png and images/spotted-aspin.png
  captions: {}, // optional filename to caption mapping, e.g. {"IMG_1020.jpg":"..."}
  message:`My {name},

We may not be able to celebrate Christmas together the way we would have wanted this year, but that doesn't mean we can't make it special in our own little way. I wanted to prepare something for you that would remind you of how much I appreciate you, how grateful I am for you, and how happy I am to have you in my life. And, of course, I wouldn't leave for Bicol without having our own little Christmas dinner together.

I look forward to the day when we can finally spend Christmas and welcome the New Year together, whether here in Manila or in Bicol. I look forward to putting up our very own Christmas tree, decorating it together, preparing our Noche Buena and Media Noche, and simply enjoying the warmth of the holidays in each other's company. Most importantly, I look forward to thanking the Lord together for all the blessings He has given us and for another year of having each other.

These may seem like simple things, but they are the kind of moments I dream of sharing with you. There is something beautiful about the thought of creating our own little traditions, ones that we can look forward to year after year.

Looking back on our 2026, I realize how much joy you've brought into my life. From our little adventures and spontaneous trips to our endless conversations, silly laughs, and even the most ordinary days, you've made so many moments worth remembering. Not every day has to be extraordinary because, sometimes, simply having you beside me is more than enough.

So, instead of just wishing you a Merry Christmas, let me take you somewhere nice, enjoy good food with you, share stories, look back on the year we've had, and make another beautiful memory together.

Thank you for being such a beautiful part of my 2026. I hope that in the years to come, we'll have more photographs to look back on, more stories to tell, more places to discover, and more Christmases to call our own.

There is still so much of life I look forward to experiencing with you, my {name}. And I pray that the Lord continues to bless us, guide us, and give us many more opportunities to grow together.

Merry Christmas, my {name}. Here's to all that we've shared and all the beautiful things still waiting for us.

**With all my love,**
Your favorite person. ❤️`
}

const $ = selector=>document.querySelector(selector)
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const {nickname,date,time,title,venue,address}=config
document.title='A Christmas Date for My '+nickname+' ❤️'
document.querySelectorAll('span').forEach(el=>el.textContent=nickname)
config.message.split('**').forEach((part,index)=>{
  const text=part.replaceAll('{name}',nickname)
  if(index%2){
    const emphasis=document.createElement('b')
    emphasis.textContent=text
    $('#message').append(emphasis)
  }else $('#message').append(text)
})
for(const key of ['title','venue','address']) $('#'+key).textContent=config[key]

const start=new Date(date+'T'+time+':00+08:00')
if(date && time && !isNaN(start)){
  const format=options=>start.toLocaleString("en-US",{...options,timeZone:"Asia/Manila"})
  $("#when").textContent=format({dateStyle:"long"})+" · "+format({timeStyle:"short"})
  const stamp=d=>d.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
  const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Christmas Date//EN','BEGIN:VEVENT',
    'UID:'+stamp(start)+'@christmas.local','DTSTAMP:'+stamp(new Date()),'DTSTART:'+stamp(start),
    'SUMMARY:'+title,'LOCATION:'+venue.replaceAll(',', '\\,'),'END:VEVENT','END:VCALENDAR',''].join('\r\n')
  $('#calendar').href=URL.createObjectURL(new Blob([ics],{type:'text/calendar'}))
  $('#calendar').hidden=false
}

const random=Math.random
document.querySelectorAll('.sky').forEach(sky=>{
  for(let n=0;n<155;n++){
    const dot=document.createElement('i')
    const x=random()*100, size=6+random()*20
    dot.className=n<40?'snow':(x<18||x>82)&&n%3===0?'light':''
    dot.textContent=dot.className==='light'?'':n%7?'·':n<40?'❄':'✦'
    dot.style.cssText=`top:${n<40?0:random()*100}%;left:${x}%;width:${size}px;height:${size}px;font-size:${size*.7}px;animation-delay:-${random()*15}s`
    sky.append(dot)
  }
})
for(let i=1;i<=5;i++) $('#tree').innerHTML+='<div style="width:'+(38+i*25)+'px">'+' • '.repeat(i)+'</div>'
function hearts(el,count){
  if(reduced)return
  const rect=el.getBoundingClientRect()
  for(let i=0;i<count;i++){
    const heart=document.createElement('i')
    heart.textContent=i%2?'♥':'✦'
    heart.setAttribute('aria-hidden','true')
    heart.style.cssText=`position:fixed;pointer-events:none;z-index:8;color:${i%2?'#F5D77A':'gold'};left:${rect.left+rect.width/2}px;top:${rect.top+rect.height/2}px;font-size:26px`
    document.body.append(heart)
    heart.animate([{},{transform:`translate(${random()*400-200}px,-${100+random()*350}px)`,opacity:0}],1000+random()*900).onfinish=()=>heart.remove()
  }
}

// Only play a supplied recording, beginning with the invitation gesture.
const audio=new Audio(), player=$('#player'), music=$('#music'), mute=$('#mute')
audio.loop=true
audio.volume=0
function fadeIn(){
  const progress=Math.min(1,audio.currentTime/3)
  audio.volume=.24*progress*progress*(3-2*progress)
  if(progress<1 && !audio.paused)requestAnimationFrame(fadeIn)
  if(progress===1)audio.removeEventListener("play",fadeIn)
}
audio.addEventListener("play",fadeIn)
function updatePlayer(){
  music.textContent=audio.paused?'▶':'Ⅱ'
  music.ariaLabel=audio.paused?'Play music':'Pause music'
  mute.textContent=audio.muted?'♩×':'♫'
  mute.ariaLabel=audio.muted?'Unmute music':'Mute music'
}
audio.onplay=audio.onpause=updatePlayer
audio.oncanplay=()=>player.hidden=false
audio.onerror=()=>player.hidden=true
music.onclick=()=>audio.paused?audio.play().catch(updatePlayer):audio.pause()
mute.onclick=()=>{audio.muted=!audio.muted;updatePlayer()}
$("#mail").onclick=$('#unwrap').onclick=()=>{
  if($("header").classList.contains("open"))return
  if(config.music){audio.src=config.music; music.click()}
  $('header').classList.add('open')
  if(!reduced)setTimeout(()=>hearts($("#mail"),44),1770)
  setTimeout(()=>{
    $('header').remove()
    $('main').hidden=false
    $('#photos').focus({preventScroll:true})
    window.scrollTo(0,0)
  },reduced?0:2900)
}
$('#yes').onclick=()=>{
  $('#yes').hidden=true
  const yay=$('#yay')
  yay.hidden=false
  $('#date article').hidden=true
  yay.focus({preventScroll:true})
  yay.scrollIntoView({behavior:'instant',block:'center'})
  hearts($('#yay .cameo'),34)
  if(reduced)return
  for(let n=0;n<90;n++){
    const piece=document.createElement('i')
    piece.className='confetti'
    piece.textContent=n%3?'▰':'✦'
    piece.style.left=random()*100+'%'
    piece.setAttribute('aria-hidden','true')
    yay.append(piece)
    piece.animate([{transform:'translateY(0)'},{transform:`translate(${random()*160-80}px,95vh) rotate(540deg)`}],
      {duration:2200+random()*2400,delay:random()*1500}).onfinish=()=>piece.remove()
  }
}
const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
  if(isIntersecting){target.classList.add('show');observer.unobserve(target)}
}))
document.querySelectorAll('article,.end,#photos').forEach(el=>observer.observe(el))

// Local manifest generated by Refresh Gallery.command
const dialog=$('dialog'), track=$('#track'), rail=$('#rail')
const files=window.galleryFiles||[]
let current=0
function photo(index){
  const img=new Image()
  img.alt='Our photo '+(index+1)
  img.className='photo'
  img.onerror=()=>{
    const fallback=document.createElement('div')
    fallback.className='photo unavailable'
    fallback.textContent='Photo unavailable'
    img.replaceWith(fallback)
  }
  img.src='images/gallery/'+encodeURIComponent(files[index])
  return img
}
function show(index){
  current=(index+files.length)%files.length
  $('#large').replaceChildren(photo(current),config.captions[files[current]]||'')
  $('output').textContent=(current+1)+' / '+files.length
}
const [closePhoto,prev,next]=dialog.querySelectorAll('button')
closePhoto.onclick=()=>dialog.close()
prev.onclick=()=>show(current-1)
next.onclick=()=>show(current+1)
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
dialog.onkeydown=e=>{
  if(e.key==='ArrowLeft')prev.click()
  if(e.key==='ArrowRight')next.click()
}
// Stagger cards to fill tall screens. Swap files only while a card is offscreen.
function renderGallery(){
  if(!files.length){
    rail.textContent='A little space for our photos ❤️'
    $('#pause').hidden=true
    return
  }
  const lanes=Math.min(files.length,Math.max(2,Math.min(6,Math.floor(innerWidth/210))))
  const rows=innerHeight>innerWidth/lanes*3.2?3:2
  const count=reduced?files.length:Math.min(files.length,lanes*rows)
  track.replaceChildren()
  track.classList.toggle("static",reduced)
  track.style.setProperty('--lanes',lanes)
  let cursor=count
  for(let i=0;i<count;i++){
    const card=document.createElement('button'), lane=i%lanes
    const duration=22+(lane*7)%11
    card.style.cssText=`--lane:${lane};--tilt:${i%2?5:-5}deg;--depth:${i%3===0?.88:1};animation-duration:${duration}s;animation-delay:-${duration*(.19+(lane*.13)% .32+Math.floor(i/lanes)/rows)}s`
    const crop=document.createElement('div'), motion=document.createElement('div')
    crop.className='photo-crop'
    motion.className='photo-motion'
    motion.style.animationDelay=-(i%6)*6+'s'
    const caption=document.createTextNode('')
    crop.append(motion)
    card.append(crop,caption)
    function assign(index){
      motion.replaceChildren(photo(index))
      caption.data=config.captions[files[index]]||''
      card.onclick=()=>{show(index);dialog.showModal()}
    }
    assign(i)
    card.onanimationiteration=event=>{
      if(event.animationName==='drift')assign(cursor++%files.length)
    }
    track.append(card)
  }
}
renderGallery()
let resizeTimer
window.addEventListener('resize',()=>{
  clearTimeout(resizeTimer)
  resizeTimer=setTimeout(()=>{if(!dialog.open)renderGallery()},250)
})
$('#pause').onclick=e=>{
  e.currentTarget.textContent=track.classList.toggle('paused')?'Play gallery':'Pause gallery'
}
// Reusable storybook illustrations. Each instance has unique paint references.
let serial=0
function pup(luna){
  const id='p'+serial++, fur=luna?'#fffdf5':'#d78a50', edge=luna?'#d5c4b1':'#834120'
  const dark=luna?'#302d35':'#63311e', scarf=luna?'#C5A028':'#A6192E'
  const eye=x=>`<g transform="translate(${x} 78)">
    <ellipse rx="15" ry="17" fill="#fff5df"/>
    <circle cx="2" r="14" fill="#482316"/><circle cx="3" cy="-2" r="11" fill="#190f14"/>
    <circle cx="-2" cy="-7" r="4.6" fill="white"/><circle cx="9" cy="3" r="2" fill="white"/>
    <path d="M-10 -22 Q-3 -29 6 -25" stroke="#ffd7a9" stroke-width="4" fill="none"/></g>`
  return `<svg class="pup ${luna?'luna':'zhongli'}" viewBox="0 0 200 222" aria-hidden="true" fill="url(#${id})" stroke-linecap="round">
  <defs><radialGradient id="${id}" cx=".53" cy=".28" r=".74"><stop stop-color="${fur}"/><stop offset=".65" stop-color="${luna?'#fff9ec':'#bd6939'}"/><stop offset="1" stop-color="${edge}"/></radialGradient></defs>
  <ellipse cx="100" cy="208" rx="85" ry="10" fill="#23041438"/>
  <path class="tail" d="M57 183Q9 184 14 138" stroke="${luna?'#fffaf3':edge}" stroke-width="16" fill="none"/>
  <ellipse cx="100" cy="165" rx="${luna?50:65}" ry="45"/>
  <ellipse cx="101" cy="159" rx="30" ry="40" fill="#fff4dd"/>
  ${luna?'<circle cx="65" cy="168" r="16" fill="#28232b"/>':''}
  <g class="feet"><ellipse cx="65" cy="199" rx="26" ry="15"/><ellipse cx="135" cy="199" rx="26" ry="15"/></g>
  <path fill="${scarf}" stroke="#37091b44" stroke-width="3" d="M41 104H159Q166 144 133 139L150 176L125 181L111 144Q28 145 41 104"/>
  <path fill="none" stroke="#ffe4ac" stroke-width="3" d="M44 128Q98 149 155 128M126 173L143 169"/>
  <g class="head">
  ${luna?`<path fill="${dark}" d="M38 69Q9 -24 76 38M123 40Q196 -27 160 76"/><path fill="#bd847c" d="M40 51L34 18L61 41M142 40L170 15L157 55"/>`:
  `<path fill="${dark}" d="M53 79Q-8 48 28 29Q58 14 77 45M134 49Q174 4 191 47L154 85"/>`}
  <rect x="${luna?38:24}" y="26" width="${luna?124:152}" height="103" rx="51"/>
  ${luna?'<path fill="#302d35" d="M38 77Q40 24 91 26Q114 48 86 91Q56 119 38 77"/><circle cx="150" cy="91" r="9" fill="#302d35"/>':'<path fill="#f6c592" d="M91 27Q106 44 96 87H117Q104 54 113 27"/><path d="M49 48Q68 27 86 43M121 44Q142 29 159 48" stroke="#854323" stroke-width="3" fill="none"/>'}
  <g class="eyes">${eye(73)}${eye(135)}</g>
  <path class="smile" d="M72 99 Q105 118 138 99 Q105 171 72 99" fill="#371110"/>
  <ellipse cx="105" cy="109" rx="19" ry="17" fill="#401929"/><ellipse cx="105" cy="119" rx="11" ry="12" fill="#A6192E"/>
  <g fill="${luna?'#f2e3ce':'#ffdbac'}"><ellipse cx="90" cy="103" rx="20" ry="14"/><ellipse cx="120" cy="103" rx="20" ry="14"/></g>
  <path fill="#241920" d="M91 93Q105 85 119 93Q120 100 105 107Q90 101 91 93"/>
  <path stroke="#ffffff88" stroke-width="3" d="M98 94L106 93"/></g></svg>`
}
for(const parent of document.querySelectorAll(".scene,.cameo")){
  parent.insertAdjacentHTML('afterbegin',pup(false))
  parent.insertAdjacentHTML('beforeend',pup(true))
}
document.querySelectorAll('#pair div').forEach((pet,i)=>{
  pet.insertAdjacentHTML('afterbegin',pup(i))
  if(config.pets[i]){
    const image=new Image()
    image.onload=()=>pet.firstChild.replaceWith(image)
    image.alt='';image.src=config.pets[i]
  }
  pet.onclick=()=>hearts(pet,6)
})
setInterval(()=>{if($('#pair').getBoundingClientRect().bottom>0 && $('#pair').getBoundingClientRect().top<innerHeight)hearts($('#pair'),3)},4500)

// Cover only: run once, then hand back to the original idle illustrations.
function deliverInvitation(){
  if(reduced || !Element.prototype.animate)return
  const cover=$('header'), scene=cover.querySelector('.scene')
  const svgGroup=()=>document.createElementNS('http://www.w3.org/2000/svg','g')
  const smooth=x=>x*x*(3-2*x)
  const clamp=x=>Math.max(0,Math.min(1,x))
  const runners=Array.from(scene.querySelectorAll('.pup'),(seated,index)=>{
    const pup=seated.cloneNode(true)
    seated.replaceWith(pup)
    pup.style.cssText='transform-origin:50% 94%;transition:none;overflow:visible'
    const shadow=pup.querySelector('ellipse'), head=pup.querySelector('.head')
    const tail=pup.querySelector('.tail'),feet=pup.querySelector('.feet')
    const torso=svgGroup()
    torso.append(...Array.from(pup.children).filter(node=>!node.matches('defs,.feet')&&node!==shadow))
    pup.insertBefore(torso,feet)
    head.style.animation=tail.style.animation='none'
    tail.style.transformOrigin="0 0"

    // Each ear has its own pivot, including the contrasting inner ear.
    const ears=[svgGroup(),svgGroup()]
    for(const path of head.querySelectorAll(':scope > path')){
      if(path.compareDocumentPosition(head.querySelector('rect')) & Node.DOCUMENT_POSITION_PRECEDING)break
      path.getAttribute('d').match(/M[^M]+/g).forEach((part,side)=>{
        const shape=path.cloneNode()
        shape.setAttribute('d',part)
        ears[side].append(shape)
      })
      path.remove()
    }
    head.prepend(...ears)
    const legs=Array.from(feet.children).map((foot,side)=>{
      const x=Number(foot.getAttribute('cx')), sign=side?1:-1
      const limb=svgGroup(),paw=svgGroup()
      const coat=index?'#fff9ec':'#bf703e'
      limb.innerHTML=`<path d="M${x-sign*6} 168 Q${x+sign*8} 174 ${x} 196" fill="none" stroke="${coat}" stroke-width="28"/>`
      feet.append(limb)
      limb.append(paw)
      paw.append(foot)
      const pads=svgGroup()
      pads.setAttribute('fill',index?'#674949':'#753827')
      pads.innerHTML=`<ellipse cx="${x}" cy="202" rx="9" ry="5"/>`+
        [-10,0,10].map(dx=>`<circle cx="${x+dx}" cy="${193+Math.abs(dx)*.23}" r="3.6"/>`).join('')
      paw.append(pads)
      const hind=foot.cloneNode()
      hind.setAttribute("fill",index?"#ddcbb9":"#894322")
      torso.before(hind)
      return {limb,paw,pads,hind,x,sign}
    })
    return {pup,seated,torso,head,shadow,tail,ears,legs,index}
  })

  function stride(dog,t){
    const {pup,torso,head,shadow,tail,ears,legs,index}=dog
    const progress=clamp((t-index*75)/2400)
    const approach=smooth(progress**1.22)
    const energy=1-smooth(clamp((progress-.76)/.24))
    const phase=2*Math.PI*(progress*5.4-.65*progress**4)+index*2
    const bounce=Math.sin(phase)**2*energy
    const scale=.29+.71*approach
    const spread=matchMedia('(max-width:620px)').matches?23:65
    // Luna's existing mirrored coordinate system also mirrors the approach.
    pup.style.transform=`translate(${spread*(1-approach)}%,${-39*(1-approach)}%) scale(${scale})`
    torso.setAttribute('transform',`translate(0 ${-15*bounce}) rotate(${2*Math.sin(phase)*energy} 100 155)`)
    shadow.setAttribute('rx',85-17*bounce)
    shadow.style.opacity=1-.45*bounce
    head.setAttribute('transform',`translate(0 ${4*Math.cos(phase*2-.6)*energy})`)
    tail.setAttribute('transform',`rotate(${12+24*Math.sin(phase*2)*energy} 56 157)`)
    ears.forEach((ear,i)=>{
      const angle=(i?1:-1)*(6+14*Math.sin(2*phase-.9))*energy
      ear.setAttribute('transform',`rotate(${angle} ${i?149:51} 47)`)
    })
    for(const {limb,paw,pads,hind,x,sign} of legs){
      const reach=sign*Math.sin(phase)*energy
      const lift=Math.max(0,reach)
      hind.setAttribute("transform",`translate(${sign*13*energy} ${-12*energy+9*reach})`)
      hind.style.opacity=energy
      limb.setAttribute('transform',`translate(${-5*sign*reach} ${-7*bounce-6*lift}) rotate(${sign*reach*13} ${x} 164)`)
      paw.setAttribute('transform',`translate(${x} 199) scale(${1+reach*.19} ${1+lift*.5}) translate(${-x} -199)`)
      pads.style.opacity=lift*.85
      limb.firstChild.style.opacity=energy
    }
  }

  function sparkle(pup){
    const rect=pup.getBoundingClientRect()
    const star=document.createElement('i')
    star.setAttribute('aria-hidden','true')
    star.textContent='✦'
    const x=rect.left+rect.width*(.12+.76*Math.random())
    star.style.cssText=`position:fixed;pointer-events:none;left:${x}px;top:${rect.top+rect.height*.91}px;color:#F5D77A;text-shadow:0 0 8px #D4AF37;font-size:${7+8*Math.random()}px`
    cover.insertBefore(star,scene)
    star.animate([{opacity:0,transform:'scale(.4)'},{opacity:.9,offset:.22},
      {opacity:0,transform:`translate(${Math.random()*45-22}px,-38px) scale(.2)`}],
      {duration:780,easing:'ease-out'}).onfinish=()=>star.remove()
  }

  const reveal=(el,delay,duration,frames)=>{
    el.animate(frames,{delay,duration,fill:'backwards',easing:'ease-in-out'})
  }
  const mail=$('#mail'),button=$('#unwrap')
  mail.inert=button.inert=true
  reveal(mail,2310,970,[
    {opacity:0,translate:'0 14%',filter:'drop-shadow(0 0 0 transparent)'},
    {opacity:1,translate:'0 0',filter:'drop-shadow(0 0 23px #F5D77Ab3)',offset:.65},
    {opacity:1,translate:'0 0',filter:'drop-shadow(0 0 0 transparent)'}
  ])
  reveal(cover.querySelector('.delivery-line'),2350,750,[{opacity:0,translate:'0 6px'},{opacity:1,translate:'0 0'}])
  for(const paw of scene.querySelectorAll('.paw')){
    const from=paw.classList.contains('white')?'75%':'-75%'
    reveal(paw,2580,490,[{opacity:0,translate:from+' 50%'},{opacity:1,translate:'0 0'}])
  }
  reveal(button,2800,550,[{opacity:0},{opacity:1}])
  let start,lastSpark=-120,settled=false
  function run(now){
    start??=now
    const t=now-start
    if(t<2475){
      for(const dog of runners)stride(dog,t)
      if(t-lastSpark>120 && t<2260){
        runners.forEach(dog=>sparkle(dog.pup))
        lastSpark=t
      }
    }else if(!settled){
      for(const dog of runners)dog.pup.replaceWith(dog.seated)
      settled=true
    }
    if(t<3000)requestAnimationFrame(run)
    else mail.inert=button.inert=false
  }
  runners.forEach(dog=>stride(dog,0))
  requestAnimationFrame(run)
}
deliverInvitation()
