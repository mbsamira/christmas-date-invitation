// Personalize here. All file paths are relative to index.html.
const config = {
  nickname: 'Catinko',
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
const {nickname}=config
document.title='A Christmas Surprise for My '+nickname+' ❤️'
document.querySelectorAll('span').forEach(el=>el.textContent=nickname)
config.message.split('**').forEach((part,index)=>{
  const text=part.replaceAll('{name}',nickname)
  if(index%2){
    const emphasis=document.createElement('b')
    emphasis.textContent=text
    $('#message').append(emphasis)
  }else $('#message').append(text)
})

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

// Only play a supplied recording, beginning with the surprise gesture.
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
$('#unwrap').onclick=()=>{
  if($("header").classList.contains("open"))return
  if(config.music){audio.src=config.music; music.click()}
  $('header').classList.add('open')
  if(!reduced)setTimeout(()=>hearts($(".scene"),44),1770)
  setTimeout(()=>{
    $('header').remove()
    $('main').hidden=false
    const letter=$('#letter')
    letter.focus({preventScroll:true})
    letter.scrollIntoView({behavior:'instant'})
  },reduced?0:2900)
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

// Dress only the cover illustrations, keeping the supper and footer unchanged.
document.querySelectorAll('.scene .pup').forEach(dog=>{
  const face=dog.querySelector('.head')
  const mouth=face.querySelector('.smile').nextElementSibling
  const voice=document.createElementNS(dog.namespaceURI,'g')
  voice.setAttribute('class','voice')
  mouth.before(voice)
  voice.append(mouth,mouth.nextElementSibling)
  face.insertAdjacentHTML('beforeend',`
    <g transform="rotate(-9 100 30)">
      <path fill="#a6192e" d="M55 34Q82 -44 153 4L163 16Q135 6 144 34Z"/>
      <path d="M55 34Q101 19 145 34" fill="none" stroke="#fff4dd" stroke-width="14"/>
      <circle cx="162" cy="16" r="10" fill="#fff4dd"/>
    </g>`)
  dog.insertAdjacentHTML('beforeend',`
    <g stroke-linejoin="round">
      <path fill="#fff4dd" d="M46 143Q76 135 100 149Q124 135 154 143V182H46Z"/>
      <path fill="#184039" stroke="#f5d77a" stroke-width="2" d="M42 145L100 154L158 145V185L100 194L42 185ZM100 154V194"/>
      <path fill="#f5d77a" d="M75 160v15a6 4 0 1 1 -3 -4v-12l10 4v4ZM128 157l3 9 8 2-8 3-3 9-3-9-8-3 8-2Z"/>
      <ellipse cx="44" cy="169" rx="12" ry="14"/>
      <ellipse cx="156" cy="169" rx="12" ry="14"/>
    </g>`)
})
