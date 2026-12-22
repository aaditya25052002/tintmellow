importScripts('settings.js')
async function toggle(command,tab) {
  try {
    const key = await tintSettings.connect(tab)
    const s = tintSettings.read((await chrome.storage.local.get(key))[key])
    if (command === 'dark') {
      const current = await chrome.tabs.sendMessage(tab.id, 'dark-state')
      s.dark = !current
      s.auto = 'manual'
    } else if (command === 'contrast') s.contrast = !s.contrast
    else return
    await chrome.storage.local.set({[key]:s})
  } catch { /* Chrome internal pages cannot be styled. */ }
}
chrome.commands.onCommand.addListener(toggle)
