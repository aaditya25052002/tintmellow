if (!globalThis.tintReady) {
  globalThis.tintReady = true
  const key = 'site:' + location.hostname
  const system = matchMedia('(prefers-color-scheme: dark)')
  const {read,active} = tintSettings
  let s = read(), timer, overlay, frame
  const dark = () => active(s,system.matches)
  chrome.runtime.onMessage.addListener((msg, sender, reply) => {
    if (msg === 'dark-state') reply(dark())
  })

  function background(el) {
    if (!el) return null
    const rgb = getComputedStyle(el).backgroundColor.match(/[\d.]+/g)?.map(Number)
    if (!rgb || rgb[3] < .65) return null
    return rgb[0]*.21 + rgb[1]*.72 + rgb[2]*.07
  }
  // Sample large surfaces only, ignoring text, icons and floating buttons.
  function alreadyDark(root) {
    const base = background(document.body) ?? background(root) ??
      (getComputedStyle(root).colorScheme === 'dark' ? 0 : 255)
    let votes = 0
    for (const x of [.2,.5,.8]) {
      let el = document.elementFromPoint(innerWidth*x,innerHeight*.45)
      let light
      while (el && el !== root) {
        if (el.clientWidth > innerWidth*.18 && el.clientHeight > innerHeight*.25) {
          light = background(el)
          if (light != null) break
        }
        el = el.parentElement
      }
      if ((light ?? base) < 115) votes++
    }
    return votes >= 2
  }

  const observer = new MutationObserver(queue)
  function queue() {
    if (!frame) frame = requestAnimationFrame(apply)
  }
  function apply() {
    frame = 0
    clearTimeout(timer)
    observer.disconnect()
    const root = document.documentElement
    if (!root) return
    root.removeAttribute('data-tm-paper')
    const night = dark()
    const invert = night && !alreadyDark(root)
    const filters = []
    if (invert) {
      if (background(root) == null && background(document.body) == null)
        root.setAttribute('data-tm-paper','')
      filters.push('invert(1) hue-rotate(180deg)')
      if (!s.contrast) filters.push('contrast(.84) brightness(.96)')
    }
    if (s.contrast) filters.push('contrast(1.55)')
    if (s.warm) filters.push('sepia(.32)')
    if (s.brightness !== 100) filters.push('brightness('+s.brightness+'%)')
    root.toggleAttribute('data-tm-invert', invert)
    root.toggleAttribute('data-tm-contrast', s.contrast)
    root.toggleAttribute('data-tm-filter', !!filters.length)
    if (filters.length) root.style.setProperty('--tm-filter',filters.join(' '))
    else root.style.removeProperty('--tm-filter')

    if (s.strength) {
      if (!overlay) {
        overlay = document.createElement('div')
        overlay.setAttribute('aria-hidden','true')
        overlay.style.cssText='all:initial!important;position:fixed!important;inset:0!important;pointer-events:none!important;z-index:2147483647!important'
      }
      overlay.style.setProperty('background',s.tint,'important')
      overlay.style.setProperty('opacity',s.strength/100,'important')
      overlay.style.setProperty('filter',invert?'invert(1) hue-rotate(180deg)':'none','important')
      if (!overlay.isConnected) root.append(overlay)
    } else overlay?.remove()

    if (night) {
      for (const el of [root,document.body,document.querySelector('#app, #root')]) {
        if (el) observer.observe(el,{attributes:true,attributeFilter:['class','style','data-theme','data-color-mode']})
      }
    }
    if (s.auto === 'schedule') timer = setTimeout(queue,60100-Date.now()%60000)
  }
  chrome.storage.local.onChanged.addListener(changes => {
    if (changes[key]) { s = read(changes[key].newValue); queue() }
  })
  chrome.storage.local.get(key).then(values => {
    if (values[key] != null) { s = read(values[key]); queue() }
  })
  system.onchange = queue
  document.addEventListener('visibilitychange',()=>{if (!document.hidden && (dark() || s.auto==='schedule')) queue()})
  addEventListener('DOMContentLoaded',()=>{if (dark()) queue()})
  addEventListener('load',()=>{if (dark()) { queue(); setTimeout(queue,1800) }})
}
