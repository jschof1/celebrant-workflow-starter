#!/bin/zsh
# Stepped scroll screenshots in Ego Browser (never Chrome). Scrolls 90% of a viewport at a time and waits
# for reveals to finish, so captures are not mid-animation. Prints scrollWidth and broken images per page.
# usage: ego-scroll-shots.sh <baseUrl> <absolute outDir> <paths, comma separated> [reduced|no] [desktop,phone] [task space name]
BASE="$1" OUT="$2" PATHS="$3" REDUCED="${4:-no}" VIEWS="${5:-desktop,phone}" SPACE="${6:-celebrant site QA}"
mkdir -p "$OUT"
ego-browser nodejs <<EOF
const task = await taskSpace('$SPACE')
const pages = await task.pages()
const page = pages[0] ?? await task.newPage()
const base = '$BASE', out = '$OUT', reduced = '$REDUCED' === 'reduced'
const paths = '$PATHS'.split(','), want = '$VIEWS'.split(',')
const views = [['desktop',1440,900,1,false],['phone',390,844,2,true]].filter(v => want.includes(v[0]))
await page.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }] })
for (const [vn,w,h,dpr,mobile] of views) {
  await page.cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr, mobile })
  for (const p of paths) {
    await page.goto(base + p + (base.includes('127.0.0.1') ? '?v=' + Date.now() : ''), { waitUntil: 'load', timeout: 45000 })
    await page.waitForTimeout(2600)
    const slug = (p.replace(/\//g,'') || 'home')
    const total = await page.evaluate('document.documentElement.scrollHeight')
    let i = 0
    for (let y = 0; y < total; y += Math.round(h*0.9)) {
      await page.evaluate('window.lenis && window.lenis.stop && 0; window.scrollTo(0,' + y + ')')
      await page.waitForTimeout(i === 0 ? 300 : 1300)
      await page.screenshot({ path: out + '/' + slug + '-' + vn + '-' + String(i).padStart(2,'0') + '.png' })
      i++
      if (i > 30) break
    }
    const info = await page.evaluate('({sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, h: document.documentElement.scrollHeight, broken: [...document.images].filter(im => im.complete && im.naturalWidth === 0).map(im => im.currentSrc || im.src)})')
    cliLog(vn + ' ' + p + ' shots=' + i + ' ' + JSON.stringify(info))
  }
}
await page.cdp('Emulation.clearDeviceMetricsOverride')
EOF
