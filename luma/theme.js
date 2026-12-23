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
  // Inspect only added subtrees after the initial pass. Batch style reads
  // before writes so a long page doesn't force a layout per element.
  const photos = new ResizeObserver(entries => {
    for (const {target,contentRect} of entries)
      target.toggleAttribute('data-tm-photo', Math.max(contentRect.width,contentRect.height) > 64)
  })
  let inspectEdges = false, inspectPhotos = false
  const painted = color => color !== 'transparent' && !color.endsWith(', 0)')
  function inspect(nodes) {
    const updates = []
    for (const el of nodes) {
      if (!(el instanceof HTMLElement) || el === overlay) continue
      if (inspectPhotos && el instanceof HTMLImageElement) photos.observe(el)
      if (!inspectEdges) continue
      const css = getComputedStyle(el)
      const edges = []
      for (const side of ['top','right','bottom','left']) {
        if (parseFloat(css.getPropertyValue('border-'+side+'-width')) > 0 &&
            painted(css.getPropertyValue('border-'+side+'-color'))) edges.push(side)
      }
      const w = parseFloat(css.width), h = parseFloat(css.height)
      const thin = (w > 0 && w <= 3 && h >= 8) || (h > 0 && h <= 3 && w >= 8)
      if (thin && painted(css.backgroundColor) && css.backgroundImage === 'none' &&
          (el.matches('hr,[role="separator"]') || !el.firstElementChild)) edges.push('line')
      if (edges.length) updates.push([el,edges.join(' ')])
    }
    for (const [el,value] of updates) el.setAttribute('data-tm-edge',value)
  }
  const additions = new MutationObserver(records => {
    const nodes = new Set()
    for (const record of records) {
      for (const el of record.removedNodes) {
        if (!inspectPhotos || el.nodeType !== 1) continue
        photos.unobserve(el)
        el.querySelectorAll('img').forEach(img => photos.unobserve(img))
      }
      for (const el of record.addedNodes) {
        if (el.nodeType !== 1 || !el.isConnected) continue
        nodes.add(el)
        el.querySelectorAll(inspectEdges?'*':'img').forEach(child=>nodes.add(child))
      }
    }
    inspect(nodes)
  })
  function details(contrast,invert) {
    if (contrast === inspectEdges && invert === inspectPhotos) return
    additions.disconnect()
    photos.disconnect()
    document.querySelectorAll('[data-tm-edge]').forEach(el=>el.removeAttribute('data-tm-edge'))
    document.querySelectorAll('[data-tm-photo]').forEach(el=>el.removeAttribute('data-tm-photo'))
    inspectEdges = contrast
    inspectPhotos = invert
    if (!contrast && !invert) return
    inspect(document.querySelectorAll(contrast?'body *':'img'))
    additions.observe(document.documentElement,{childList:true,subtree:true})
  }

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
    if (s.warm) filters.push('sepia(.32)')
    if (s.brightness !== 100) filters.push('brightness('+s.brightness+'%)')
    root.toggleAttribute('data-tm-invert', invert)
    root.toggleAttribute('data-tm-contrast', s.contrast)
    details(s.contrast,invert)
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
