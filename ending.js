;(() => {
  const main = $('main'), story = $('#story'), album = $('#album')
  const gallery = $('#photos')
  let chapter = 0

  function screen(active) {
    for (const panel of [story, gallery]) panel.hidden = panel !== active
    window.scrollTo({top:0, behavior:'instant'})
    active.querySelector('h2,button').focus({preventScroll:true})
  }

  function revealOpening(prose, reel) {
    const interval = 900
    const paragraphs = [...prose.children]
    paragraphs.forEach((p, i) => p.animate(
      [{opacity:0, translate:'0 6px'}, {opacity:1, translate:'none'}],
      {delay:350 + i * interval, duration:850, easing:'ease-out', fill:'backwards'}
    ))
    // The greeting precedes the first two paragraphs.
    reel.querySelector('.photo')?.animate(
      [{filter:'blur(4px)'}, {filter:'blur(0)'}],
      {delay:350 + 2 * interval, duration:1500, fill:'backwards'}
    )
  }

  let stopReel
  function rollPhotos(reel) {
    const tiles = [...reel.children]
    const centerTimes = []
    const gap = 8
    let animations = []
    reel.style.opacity = 0
    function layout() {
      const heights = tiles.map(tile => tile.offsetHeight)
      const height = reel.clientHeight
      if (!height || heights.some(h => !h)) return
      reel.style.opacity = 1
      const distance = heights.reduce((sum, h) => sum + h + gap, 0)
      // Resize without starting the journey over. Each tile wraps offscreen.
      const phase = animations[0]?.effect.getComputedTiming().progress
      animations.forEach(animation => animation.cancel())
      const speed = Math.min(42, height / 11)
      const duration = 1000 * distance / speed
      let advance = phase == null ? (height + heights[0]) / 2 : phase * distance
      animations = tiles.map((tile, i) => {
        const center = (height + heights[i]) / 2
        const frame = (travel, scale, opacity) => ({
          offset:travel / distance,
          transform:'translateY(' + (height - travel) + 'px) scale(' + scale + ')',
          opacity
        })
        const frames = [frame(0, .96, .55)]
        // Sample a cosine curve for depth while vertical travel stays constant.
        for (let step = 1; step <= 16; step++) {
          const emphasis = (1 - Math.cos(step * Math.PI / 8)) / 2
          frames.push(frame(2 * center * step / 16, .96 + .04 * emphasis, .55 + .45 * emphasis))
        }
        frames.push(frame(distance, .96, .55))
        const delay = -((advance + distance) % distance) / distance * duration
        centerTimes[i] = (delay + 1000 * center / speed + duration) % duration
        advance -= heights[i] + gap
        return tile.animate(frames, {duration, delay, iterations:Infinity})
      })
    }
    const observer = new ResizeObserver(layout)
    observer.observe(reel)
    tiles.forEach(tile => observer.observe(tile))
    // Keyboard readers can inspect each photo without chasing a moving target.
    reel.onfocusin = event => {
      if (!event.target.matches(':focus-visible')) return
      animations.forEach(animation => animation.pause())
      const time = centerTimes[tiles.indexOf(event.target)]
      if (time != null) animations.forEach(animation => animation.currentTime = time)
    }
    reel.onfocusout = () => animations.forEach(animation => animation.play())
    return () => {
      observer.disconnect()
      animations.forEach(animation => animation.cancel())
    }
  }

  function memoryRows(reel) {
    const photos = [...reel.children]
    reel.className = 'streams'
    const observers = []
    for (const lane of [0, 1]) {
      const row = document.createElement('div')
      const strip = document.createElement('div')
      row.className = 'stream'
      strip.className = 'strip'
      reel.append(row)
      row.append(strip)
      const originals = photos.filter((_, i) => i % 2 === lane)
      strip.append(...originals)
      if (reduced) continue

      // Repeat whole sets until the viewport stays filled at both loop endpoints.
      let motion
      const resize = new ResizeObserver(() => {
        const width = strip.getBoundingClientRect().width
        if (!width || originals.some(tile => !tile.firstChild.naturalWidth)) return
        const phase = motion?.effect.getComputedTiming().progress ?? (lane ? .37 : 0)
        motion?.cancel()
        while (row.lastChild !== strip) row.lastChild.remove()
        for (let n = 0; n < Math.ceil(row.clientWidth / width); n++) {
          const copy = strip.cloneNode(true)
          copy.setAttribute('aria-hidden', 'true')
          Array.from(copy.children).forEach((tile, i) => {
            tile.tabIndex = -1
            tile.onclick = originals[i].onclick
          })
          row.append(copy)
        }
        const duration = width * 1000 / (lane ? 25 : 31)
        motion = row.animate(
          [{transform:'translateX(0)'}, {transform:'translateX(-' + width + 'px)'}],
          {duration, direction:lane ? 'reverse' : 'normal', iterations:Infinity}
        )
        motion.currentTime = (lane ? 1 - phase : phase) * duration
      })
      resize.observe(row)
      resize.observe(strip)
      observers.push(resize)
    }
    return () => observers.forEach(observer => observer.disconnect())
  }

  function read(index) {
    stopReel?.()
    stopReel = null
    chapter = index
    const entry = chapters[index]
    const last = index === chapters.length - 1
    story.className = entry.theme
    $('#progress').textContent = '♥ '.repeat(index+1) + '♡ '.repeat(chapters.length-index-1)
    $('#progress').ariaLabel = 'Chapter '+(index+1)+' of '+chapters.length
    $('#page h2').textContent = entry.title
    const prose = $('#prose')
    prose.replaceChildren()
    for (const line of entry.letter.split('\n\n')) {
      const p = document.createElement('p')
      p.textContent = line.replaceAll('**','')
      if (line.startsWith('**')) p.className = 'signature'
      prose.append(p)
    }
    // The final greeting already serves as the scene heading.
    if (last) {
      $('#page h2').textContent = prose.firstChild.textContent
      prose.firstChild.remove()
    }
    album.replaceChildren()
    const reel = document.createElement('div')
    reel.className = 'reel'
    album.append(reel)
    for (const filename of entry.photos) {
      const id = files.indexOf(filename)
      if (id < 0) continue
      const tile = document.createElement('button')
      tile.append(photo(id))
      tile.onclick = () => { show(id); dialog.showModal() }
      reel.append(tile)
    }
    if (entry.aside) {
      const [name,line] = entry.aside
      const aside = document.createElement('aside')
      aside.innerHTML = pup(name==='Luna')+'<div><b></b></div>'
      aside.querySelector('b').textContent = name
      aside.querySelector('div').append(line)
      album.append(aside)
    }
    if (last) {
      reel.insertAdjacentHTML('beforeend',pup(false)+pup(true))
      // Only the decorative sparks may travel past the screen edge.
      let effects = story.querySelector('.fireworks')
      if (!effects) {
        effects = document.createElement('div')
        effects.className = 'fireworks'
        story.append(effects)
      }
      effects.replaceChildren()
      fireworks(effects)
    }
    guideButton($('#back'), index % 2 === 0, 'Back')
    guideButton($('#forward'), index % 2 === 1, 'Continue 🐾')
    if (entry.theme === 'montage') stopReel = memoryRows(reel)
    screen(story)
    $('#spread').scrollTop = 0
    if (!reduced) {
      $('#page').animate([{opacity:0,translate:'0 14px'},{opacity:1,translate:'0 0'}],850)
      album.animate([{opacity:0},{opacity:1}],650)
      if (index === 0) revealOpening(prose, reel)
      if (entry.theme === "journey") stopReel = rollPhotos(reel)
    }
  }

  function fireworks(panel) {
    if (reduced) return
    for (const [x,y,delay] of [[16,27,0],[84,21,480],[11,68,1200],[89,63,1750],[50,13,2400]]) {
      for(let i=0;i<32;i++) {
        const angle = i*Math.PI/16
        const r = i%2 ? 80 : 145
        const spark = document.createElement('i')
        spark.className='spark'
        spark.ariaHidden='true'
        spark.textContent=i%8===0?'♥':i%3?'•':'✦'
        spark.style.left=x+'%'
        spark.style.top=y+'%'
        panel.append(spark)
        const dx=Math.cos(angle)*r, dy=Math.sin(angle)*r
        spark.animate([
          {opacity:0,transform:'scale(.3)'},
          {opacity:1,offset:.12},
          {opacity:.95,transform:'translate('+dx+'px,'+dy+'px)',offset:.68},
          {opacity:0,transform:'translate('+dx*1.08+'px,'+(dy+35)+'px)'}
        ],{duration:1700,delay,fill:'both',easing:'ease-out'}).onfinish=()=>spark.remove()
      }
    }
  }

  const cover = $('header')
  $('#unwrap').onclick = () => {
    cover.hidden=true
    main.hidden=false
    main.prepend($('.sky'))
    read(0)
  }
  $('#back').onclick = () => {
    if (chapter) return read(chapter-1)
    cover.prepend($('.sky'))
    main.hidden=true
    cover.hidden=false
    window.scrollTo({top:0,behavior:'instant'})
    $('#unwrap').focus({preventScroll:true})
  }
  async function openGallery() {
    if (!reduced) {
      story.inert = true
      const fade = story.animate([{opacity:1},{opacity:0}], {
        duration:320, easing:'ease-in', fill:'forwards'
      })
      await fade.finished
      fade.cancel()
      story.inert = false
    }
    screen(gallery)
    renderGallery()
    if (!reduced) gallery.animate([{opacity:0},{opacity:1}], {
      duration:650, easing:'ease-out'
    })
  }

  $('#forward').onclick = event => {
    // Ignore a double click without delaying the first transition.
    if (event.detail > 1 || event.currentTarget.disabled) return
    const button = event.currentTarget
    button.disabled = true
    requestAnimationFrame(() => { button.disabled = false })
    if (chapter === chapters.length-1) openGallery()
    else read(chapter+1)
  }
  $('#return').onclick = () => {
    track.replaceChildren()
    read(chapters.length-1)
  }
  $('#replay').addEventListener('click', () => track.replaceChildren())
  guideButton($('#replay'), true, 'Replay')
})()
