const {chromium}=require('playwright-core')
const {PNG}=require('pngjs')
const assert=require('node:assert/strict')
const dir=process.cwd()+'/luma'
;(async()=>{
  const ctx=await chromium.launchPersistentContext('',{executablePath:process.env.CHROMIUM_PATH,channel:'chromium',headless:true,args:['--disable-extensions-except='+dir,'--load-extension='+dir]})
  try {
    const p=ctx.pages()[0]
    await p.goto('chrome://extensions')
    const id=await p.locator('extensions-item').filter({hasText:'Tintmellow'}).first().getAttribute('id')
    await ctx.route('https://edges.test/**',r=>r.fulfill({contentType:'text/html',body:`<!doctype html>
    <style>body{margin:0;background:white;color:#222;--line:#eee}
    body.dark{background:#111;color:white;--line:#222}
    div{height:19px;border-bottom:1px solid var(--line)}
    hr{background:var(--line);height:1px;border:none;margin:0}
    section{height:1px;background:var(--line)}
    img{display:block}
    </style><div></div><hr><section></section>
    <img width="24" height="24" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='12' cy='12' r='8'/%3E%3C/svg%3E">
    <span role="img"><svg width="24" height="24"><circle cx="12" cy="12" r="8" fill="currentColor"/></svg></span>`}))
    await p.goto('https://edges.test/')
    const popup=await ctx.newPage()
    await p.bringToFront()
    await popup.goto('chrome-extension://'+id+'/popup.html')
    await popup.waitForSelector('fieldset:enabled')
    const failures=[]
    for (const [dark,contrast,native] of [[true,false,false],[true,true,false],[false,true,false],[false,true,true],[false,false,false]]) {
      await p.evaluate(v=>document.body.classList.toggle('dark',v),native)
      await popup.evaluate(s=>chrome.storage.local.set({'site:edges.test':s}),{dark,contrast})
      await p.waitForTimeout(180)
      const {data,width}=PNG.sync.read(await p.screenshot())
      const pixel=y=>data[4*(width*y+12)]
      const delta=y=>Math.abs(pixel(y)-pixel(5))
      const checks=contrast?[19,20,21]:[]
      if(dark) checks.push(34,58)
      for(const y of checks) if(delta(y)<100) failures.push({dark,contrast,native,y,delta:delta(y)})
      if (contrast) {
        await p.evaluate(()=>{
          const el=document.createElement("div")
          el.id="new-row"
          el.style.borderTop="1px solid transparent"
          document.body.append(el)
        })
        await p.waitForSelector("#new-row[data-tm-edge]",{timeout:2000})
        assert.equal(await p.locator("#new-row").evaluate(el=>getComputedStyle(el).borderTopColor),"rgba(0, 0, 0, 0)")
        await p.locator("#new-row").evaluate(el=>el.remove())
      }
      if(!dark&&!contrast) assert.equal(delta(19),17)
    }
    assert.deepEqual(failures,[])
    console.log('Rendered edge and icon checks passed')
  } finally {await ctx.close()}
})()
