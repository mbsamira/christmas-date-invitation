;(() => {
  const bank = window.memories
  const cover = $('header'), title = $('h1'), play = $('#play')
  const route = $('#route'), talk = $('#talk'), subtitle = $('.delivery-line')
  let index = 0, earned = 0

  function add(parent, tag, text) {
    const node = document.createElement(tag)
    node.textContent = text
    parent.append(node)
    return node
  }

  function button(label, action, secondary = false) {
    const node = add(play, 'button', label)
    node.onclick = action
    if (secondary) node.className = 'secondary'
    return node
  }

  function balloon(name, line) {
    const bubble = add(talk, 'div', '')
    bubble.className = name
    add(bubble, 'strong', name)
    add(bubble, 'span', line)
    return bubble
  }

  function say(zhongli, luna, mood = '') {
    talk.classList.remove('welcome')
    cover.dataset.mood = mood
    talk.replaceChildren()
    for (const [name, line] of [['Zhongli', zhongli], ['Luna', luna]]) {
      if (line) balloon(name, line)
    }
    if (mood === 'happy') hearts($('.scene'), 32)
  }

  function trail(total, done) {
    route.replaceChildren()
    for (let i = 0; i < total; i++) {
      const paw = add(route, 'i', '')
      paw.ariaHidden = 'true'
      paw.className = i < done ? 'gold' : ''
      paw.style.animationDelay = Math.min(i * 110, 800) + 'ms'
    }
  }

  function page(heading = "", line = "") {
    title.hidden = !heading
    subtitle.hidden = !heading
    title.textContent = heading
    subtitle.textContent = line
    play.replaceChildren()
    if (heading) title.focus({preventScroll:true})
    window.scrollTo(0, 0)
    if (!reduced) cover.animate([{opacity:.45},{opacity:1}], 450)
  }

  function map(done) {
    route.replaceChildren()
    route.className='map'
    route.setAttribute('aria-label','Memory map')
    const stops=['Invitation', ...bank.map(m=>m.category || 'Memory'), 'Mami’s surprise']
    stops.forEach((name,i)=>{
      const stop=add(route,'b', i<=done ? '✓' : i===stops.length-1 ? '♥' : i)
      stop.title=name
      stop.setAttribute('aria-label',name + (i<=done ? ' completed' : i===done+1 ? ' current' : ' locked'))
      stop.className=i<=done ? 'cleared' : i===done+1 ? 'current' : ''
    })
  }

  function progress(done) {
    map(done)
    subtitle.textContent = 'Checkpoint ' + (index + 1) + ' of ' + bank.length + '   ·   ♥ ' + earned
  }

  function checkpoint() {
    title.before(route)
    const memory = bank[index]
    if (!memory) {
      map(index)
      cover.classList.remove('playing')
      cover.classList.add('finale')
      page()
      say("Mommy, you've unlocked all your memories!", "But Mami has one last surprise for you. This one's extra cheesy. Hehe!", 'happy')
      play.className=''
      $('#unwrap').hidden = false
      return
    }
    cover.classList.add('playing')
    page(memory.category || 'Our 2026 Memories', '')
    progress(index)
    const luna = memory.guide ? memory.guide === 'Luna' : index % 2
    function ask() {
      play.className='quest'
      play.dataset.prompt='Choose a memory'
      say(luna ? '' : memory.question, luna ? memory.question : '')
      play.replaceChildren()
      for (const [number,choice] of memory.choices.entries()) {
        button(choice, () => choice === memory.answer ? reveal(true) : retry()).dataset.key=String.fromCharCode(65+number)
      }
      if (memory.hint) button('A little hint', hint, true)
    }
    function hint() {
      say(luna ? memory.hint : memory.question, luna ? memory.question : memory.hint)
    }
    function retry() {
      play.dataset.prompt='Another try, Mommy?'
      say("It's okay, Mommy. Just give us treats!", memory.tease || "Uh-oh! Mami might need to have a little talk with you later.", 'giggle')
      play.replaceChildren()
      button('Try again', ask)
      if (memory.hint) button('A little hint', hint, true)
      button('Reveal answer', () => reveal(false), true)
    }
    function reveal(correct) {
      play.dataset.prompt=correct ? '♥ Heart collected' : '✦ Memory unlocked'
      if (correct) {
        earned++
        say(memory.cheer || 'Wow, Mommy! You actually remembered!', 'Mami will be so proud of you!', 'happy')
      } else say('Let’s look back together, Mommy!', 'Ready for another cuddle?')
      progress(index + 1)
      play.replaceChildren()
      const card = add(play, 'figure', '')
      add(card, 'strong', memory.answer)
      if (memory.photo) {
        const photo = add(card, 'img', '')
        photo.alt = memory.alt || ''
        photo.onerror = () => photo.remove()
        photo.src = memory.photo
      }
      if (memory.caption) add(card, 'figcaption', memory.caption)
      const next = button('', () => {
        index++
        checkpoint()
      })
      guideButton(next, index % 2 === 1, 'Next ❤️')
    }
    ask()
  }

  function introduce() {
    cover.dataset.mood = ''
    talk.replaceChildren()
    talk.classList.add('welcome')
    play.classList.add('waiting')
    const lines = [
      ['Zhongli', 'Hi, Mommy! Luna and I have prepared something special for you!'],
      ['Luna', "Hehe! We're taking you on a little trip down memory lane!"],
      ['Zhongli', "Let's see how much you remember about your adventures with Mami. No cheating, Mommy!"],
      ['Luna', "Ready, Mommy? Let's go! 🐾"]
    ]
    let turn = 0, timer, speaker
    const controls = new AbortController()
    talk.tabIndex = 0
    talk.setAttribute('role', 'button')
    cover.classList.add('introducing')
    cover.addEventListener('click', advance, {signal:controls.signal})
    talk.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return
      event.preventDefault()
      if (!event.repeat) talk.click()
    }, {signal:controls.signal})

    function finish() {
      controls.abort()
      speaker.classList.remove('speaking')
      cover.classList.remove('introducing')
      talk.removeAttribute('role')
      talk.removeAttribute('tabindex')
      talk.removeAttribute('aria-label')
      play.classList.remove('waiting')
      if (document.activeElement === talk) play.querySelector('button').focus()
    }

    function advance() {
      clearTimeout(timer)
      if (turn === lines.length - 1) {
        talk.querySelector('span').textContent = lines[turn][1]
        finish()
        return
      }
      speaker.classList.remove('speaking')
      talk.firstElementChild.classList.add('leaving')
      timer = setTimeout(() => {
        turn++
        speak()
      }, reduced ? 0 : 200)
    }

    function speak() {
      const [name, line] = lines[turn]
      talk.replaceChildren()
      const bubble = balloon(name, line)
      const text = bubble.querySelector('span')
      // Announce the whole sentence once, independent of the visual typing.
      talk.setAttribute('aria-label', name + ': ' + line + ' Tap to continue.')
      text.setAttribute('aria-hidden', 'true')
      speaker = $('.scene .' + name.toLowerCase())
      speaker.classList.add('speaking')
      const letters = Array.from(line)
      let count = 0
      const rest = document.createElement('i')
      const typed = document.createTextNode('')
      text.replaceChildren(typed, rest)
      function type() {
        count = reduced ? letters.length : count + 1
        const char = letters[count - 1]
        typed.data = letters.slice(0, count).join('')
        rest.textContent = letters.slice(count).join('')
        if (count < letters.length) {
          timer = setTimeout(type, /[!?.]/.test(char) ? 145 : char === ',' ? 85 : 32)
        } else {
          rest.remove()
          speaker.classList.remove('speaking')
          const pause = Math.max(1800, line.length * (reduced ? 68 : 36))
          timer = setTimeout(turn === lines.length - 1 ? finish : advance, pause)
        }
      }
      type()
    }
    speak()
  }

  function start() {
    index = earned = 0
    cover.classList.remove('finale')
    route.className = ''
    $('#unwrap').hidden = true
    page()
    trail(5, 5)
    introduce()
    const yes = button("🐾 YES! Let's go on an adventure!", () => {
      play.replaceChildren()
      say('Yay! Adventure time, Mommy!', "We hope you've been paying attention to your dates with Mami!", 'happy')
      route.replaceChildren()
      play.append(route)
      trail(8, 8)
      setTimeout(checkpoint, reduced ? 3500 : 5100)
    })
    button("🙈 NO, I'm not ready!", () => {
      say('But Mommy... we prepared everything for you!', 'Is someone afraid she might forget a special date?', 'sad')
      yes.textContent = "Okay, okay! Let's go!"
    }, true)
  }
  $('#replay').onclick = () => {
    cover.prepend($('.sky'))
    $('main').hidden = true
    cover.hidden = false
    start()
  }
  start()
})()
