globalThis.tintSettings = (() => {
  const defaults = {dark:false, contrast:false, auto:'manual', start:'19:00', end:'07:00',
    brightness:100, warm:false, tint:'#9074ff', strength:0}
  function read(value) {
    // Keep the original Luma bit flags when upgrading in place.
    if (typeof value === 'number') value = {dark:!!(value & 2), contrast:!!(value & 1)}
    return {...defaults, ...value}
  }
  function active(s, system, now = new Date()) {
    if (s.auto === 'system') return system
    if (s.auto !== 'schedule') return s.dark
    const t = now.toTimeString().slice(0,5)
    return s.start < s.end ? t >= s.start && t < s.end : t >= s.start || t < s.end
  }
  async function connect(tab) {
    const url = new URL(tab.url)
    if (!['https:', 'http:'].includes(url.protocol)) throw Error()
    const target = {tabId:tab.id}
    const [{result}] = await chrome.scripting.executeScript({target, func:() => Boolean(globalThis.tintReady)})
    if (!result) {
      await chrome.scripting.insertCSS({target, files:['theme.css']})
      await chrome.scripting.executeScript({target, files:['settings.js','theme.js']})
    }
    return 'site:' + url.hostname
  }
  return {read,active,connect}
})()
