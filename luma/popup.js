const $ = id => document.getElementById(id)
const statusLine = document.querySelector('small')
const system = matchMedia('(prefers-color-scheme: dark)')
async function start() {
  const [tab] = await chrome.tabs.query({active:true,currentWindow:true})
  const {connect,active,read} = tintSettings
  const key = await connect(tab)
  $('site').textContent = key.slice(5)
  let s = read((await chrome.storage.local.get(key))[key])
  const commands = await chrome.commands.getAll()
  for (const {name,shortcut} of commands) if (shortcut && $(name)) $(name).title = shortcut
  function render() {
    for (const id of ['dark','contrast','warm'])
      $(id).setAttribute('aria-checked',id==='dark'?active(s,system.matches):s[id])
    for (const el of document.querySelectorAll('input,select')) {
      if (el.value !== String(s[el.id])) el.value = s[el.id]
      if (el.type==='range') el.nextElementSibling.value = el.value+'%'
    }
    document.querySelector('section').hidden = s.auto!=='schedule'
    statusLine.textContent = {manual:'Saved on this device',system:'Following system',schedule:s.start+' – '+s.end+' local time'}[s.auto]
  }
  async function save(reset=false) {
    render()
    try {
      if (reset) await chrome.storage.local.remove(key)
      else await chrome.storage.local.set({[key]:s})
    } catch { statusLine.textContent='Unable to save changes' }
  }
  $('dark').onclick = () => {
    s.dark = !active(s,system.matches)
    s.auto = 'manual'
    save()
  }
  for (const id of ['contrast','warm']) $(id).onclick = () => { s[id]=!s[id]; save() }
  for (const el of document.querySelectorAll('input,select')) {
    el.addEventListener(el.type==='range'?'input':'change',()=>{
      if (!el.value || (el.type==='time' && el.value===s[el.id==='start'?'end':'start'])) {
        render()
        statusLine.textContent='Choose two different times'
        return
      }
      s[el.id] = el.type==='range'?el.valueAsNumber:el.value
      if (el.id==='tint' && !s.strength) s.strength=12
      save()
    })
  }
  $('reset').onclick = () => { s=read(); save(true) }
  system.onchange = render
  chrome.storage.local.onChanged.addListener(changes=>{
    if (changes[key]) {s=read(changes[key].newValue); render()}
  })
  render()
  document.querySelector('fieldset').disabled=false
}
start().catch(()=>{ $('site').textContent='Open a regular website to use Tintmellow.' })
